import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendCustomerConfirmation, sendAdminNotification } from "@/lib/email";

interface OrderItemInput {
  productId: string;
  quantity: number;
  priceAtTime: number;
}

// Simple in-memory rate limiter — upgrade to Upstash Redis for production scale
const rateLimitMap = new Map<string, { count: number; ts: number }>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.ts > WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, ts: now });
    return false;
  }
  if (entry.count >= MAX_REQUESTS) return true;
  entry.count++;
  return false;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { customerName, customerEmail, customerPhone, address, city, notes, items, totalAmount } = body;

    if (!customerName || !customerEmail || !customerPhone || !address || !city || !items?.length) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      for (const item of items as OrderItemInput[]) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ${item.productId}`);
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return tx.order.create({
        data: {
          customerName, customerEmail, customerPhone,
          address, city, totalAmount, notes,
          items: {
            create: (items as OrderItemInput[]).map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              priceAtTime: i.priceAtTime,
            })),
          },
        },
        include: { items: { include: { product: { select: { name: true } } } } },
      });
    });

    const emailItems = order.items.map((i) => ({
      productName: i.product.name,
      quantity: i.quantity,
      priceAtTime: i.priceAtTime,
    }));

    // Send emails fire-and-forget (don't block response)
    const emailPayload = {
      orderId: order.id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      address: order.address,
      city: order.city,
      totalAmount: order.totalAmount,
      notes: order.notes,
      items: emailItems,
    };

    Promise.all([
      sendCustomerConfirmation(emailPayload),
      sendAdminNotification(emailPayload),
    ]).catch(() => {});

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create order";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
