import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Category } from "@prisma/client";
import { cleanImageUrl, cleanNum, cleanStr } from "@/lib/validate";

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

    const name = cleanStr(body.name, 1, 120);
    const description = cleanStr(body.description, 1, 2000);
    const price = cleanNum(body.price, 1, 10_000_000);
    const imageUrl = cleanImageUrl(body.imageUrl);
    const stock = cleanNum(body.stock ?? 0, 0, 100_000, true);
    const discount = cleanNum(body.discountPercent ?? 0, 0, 100, true);
    const color = body.color ? cleanStr(body.color, 1, 50) : null;
    const imagePosition = body.imagePosition ? cleanStr(body.imagePosition, 1, 50) : "center";

    if (!name || !description || price === null || !imageUrl)
      return NextResponse.json({ error: "Missing or invalid fields (name, description, price, image)" }, { status: 400 });
    if (!Object.values(Category).includes(body.category))
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    if (stock === null) return NextResponse.json({ error: "Invalid stock" }, { status: 400 });
    if (discount === null) return NextResponse.json({ error: "Discount must be 0–100" }, { status: 400 });

    // Same name as an existing product = another colour of the same item.
    const sibling = await prisma.product.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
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
        name, description, price, category: body.category, imageUrl,
        imagePosition: imagePosition || "center",
        color, variantGroup, stock,
        featured: body.featured === true,
        discountPercent: discount,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
