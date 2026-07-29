import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Category } from "@prisma/client";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, price, category, imageUrl, imagePosition, color, stock, featured, discountPercent } = body;

    if (category && !Object.values(Category).includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    if (discountPercent !== undefined) {
      const discount = Number(discountPercent);
      if (Number.isNaN(discount) || discount < 0 || discount > 100) {
        return NextResponse.json({ error: "Discount must be between 0 and 100" }, { status: 400 });
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(price !== undefined && { price: Number(price) }),
        ...(category && { category }),
        ...(imageUrl && { imageUrl }),
        ...(imagePosition && { imagePosition }),
        ...(color !== undefined && { color: color?.trim() || null }),
        ...(stock !== undefined && { stock: Number(stock) }),
        ...(featured !== undefined && { featured: !!featured }),
        ...(discountPercent !== undefined && { discountPercent: Number(discountPercent) }),
      },
    });
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}
