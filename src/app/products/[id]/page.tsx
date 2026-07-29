import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetailClient from "./ProductDetailClient";
import Footer from "@/components/layout/Footer";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return { title: "Product Not Found" };
  return { title: product.name, description: product.description };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { category: product.category, id: { not: product.id } },
    take: 3,
  });

  const variants = product.variantGroup
    ? await prisma.product.findMany({
        where: { variantGroup: product.variantGroup },
        orderBy: { createdAt: "asc" },
      })
    : [product];

  return (
    <main className="min-h-screen pt-24">
      <ProductDetailClient product={product} related={related} variants={variants} />
      <Footer />
    </main>
  );
}
