import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendCustomerConfirmation, sendAdminNotification } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { cleanEmail, cleanNum, cleanPhone, cleanStr } from "@/lib/validate";
import { getDiscountedPrice } from "@/lib/utils";

class OrderError extends Error {}

export async function POST(req: NextRequest) {
  // 5 orders / IP / minute
  if (await rateLimit(`order:${getClientIp(req.headers)}`, 5, 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const customerName = cleanStr(body.customerName, 2, 100);
  const customerEmail = cleanEmail(body.customerEmail);
  const customerPhone = cleanPhone(body.customerPhone);
  const address = cleanStr(body.address, 5, 300);
  const city = cleanStr(body.city, 2, 100);
  const notes = body.notes ? cleanStr(body.notes, 0, 500) : null;

  if (!customerName || !customerEmail || !customerPhone || !address || !city) {
    return NextResponse.json({ error: "Please check your name, email, phone, address and city" }, { status: 400 });
  }

  // Items: validated, merged by productId. Client-sent prices/totals are IGNORED.
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
    return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  }
  const wanted = new Map<string, number>();
  for (const raw of body.items) {
    const productId = typeof raw?.productId === "string" ? raw.productId : null;
    const qty = cleanNum(raw?.quantity, 1, 20, true);
    if (!productId || productId.length > 50 || qty === null) {
      return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
    }
    wanted.set(productId, (wanted.get(productId) ?? 0) + qty);
  }

  try {
    const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      let total = 0;
      const lines: { productId: string; quantity: number; priceAtTime: number }[] = [];

      for (const [productId, quantity] of wanted) {
        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product) throw new OrderError("A product in your cart is no longer available");

        // Atomic: only decrements if enough stock remains (no oversell under concurrency)
        const res = await tx.product.updateMany({
          where: { id: productId, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (res.count === 0) throw new OrderError(`Not enough stock for "${product.name}"`);

        const price = getDiscountedPrice(product.price, product.discountPercent);
        total += price * quantity;
        lines.push({ productId, quantity, priceAtTime: price });
      }

      return tx.order.create({
        data: {
          customerName, customerEmail, customerPhone, address, city, notes,
          totalAmount: total,
          items: { create: lines },
        },
        include: { items: { include: { product: { select: { name: true } } } } },
      });
    });

    const emailPayload = {
      orderId: order.id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      address: order.address,
      city: order.city,
      totalAmount: order.totalAmount,
      notes: order.notes,
      items: order.items.map((i) => ({
        productName: i.product.name,
        quantity: i.quantity,
        priceAtTime: i.priceAtTime,
      })),
    };

    // Fire-and-forget (don't block the response)
    Promise.all([sendCustomerConfirmation(emailPayload), sendAdminNotification(emailPayload)]).catch(() => {});

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Order failed:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
