import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Category } from "@prisma/client";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { name, description, price, category, imageUrl, imagePosition, color, stock, featured, discountPercent } = body;

    if (!name || !description || !price || !category || !imageUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!Object.values(Category).includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const discount = discountPercent !== undefined ? Number(discountPercent) : 0;
    if (Number.isNaN(discount) || discount < 0 || discount > 100) {
      return NextResponse.json({ error: "Discount must be between 0 and 100" }, { status: 400 });
    }

    // Same name as an existing product = another colour of the same item.
    // Group them so the storefront can offer a colour switcher.
    const sibling = await prisma.product.findFirst({
      where: { name: { equals: name.trim(), mode: "insensitive" } },
    });

    let variantGroup: string | undefined;
    if (sibling) {
      variantGroup = sibling.variantGroup ?? sibling.id;
      if (!sibling.variantGroup) {
        await prisma.product.update({ where: { id: sibling.id }, data: { variantGroup } });
      }
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: Number(price),
        category,
        imageUrl,
        imagePosition: imagePosition || "center",
        color: color?.trim() || null,
        variantGroup,
        stock: Number(stock) ?? 0,
        featured: !!featured,
        discountPercent: discount,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
