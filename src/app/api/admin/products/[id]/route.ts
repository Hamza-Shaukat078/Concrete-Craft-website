import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Category } from "@prisma/client";
import { cleanImageUrl, cleanNum, cleanStr } from "@/lib/validate";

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
    const data: Record<string, unknown> = {};
    const bad = (m: string) => NextResponse.json({ error: m }, { status: 400 });

    if (body.name !== undefined) { const v = cleanStr(body.name, 1, 120); if (!v) return bad("Invalid name"); data.name = v; }
    if (body.description !== undefined) { const v = cleanStr(body.description, 1, 2000); if (!v) return bad("Invalid description"); data.description = v; }
    if (body.price !== undefined) { const v = cleanNum(body.price, 1, 10_000_000); if (v === null) return bad("Invalid price"); data.price = v; }
    if (body.category !== undefined) { if (!Object.values(Category).includes(body.category)) return bad("Invalid category"); data.category = body.category; }
    if (body.imageUrl !== undefined) { const v = cleanImageUrl(body.imageUrl); if (!v) return bad("Invalid image URL"); data.imageUrl = v; }
    if (body.imagePosition !== undefined) { const v = cleanStr(body.imagePosition, 1, 50); if (v) data.imagePosition = v; }
    if (body.color !== undefined) data.color = body.color ? cleanStr(body.color, 1, 50) : null;
    if (body.stock !== undefined) { const v = cleanNum(body.stock, 0, 100_000, true); if (v === null) return bad("Invalid stock"); data.stock = v; }
    if (body.featured !== undefined) data.featured = body.featured === true;
    if (body.discountPercent !== undefined) { const v = cleanNum(body.discountPercent, 0, 100, true); if (v === null) return bad("Discount must be 0–100"); data.discountPercent = v; }

    const product = await prisma.product.update({ where: { id }, data });
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}
