import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductsAdminClient from "./ProductsAdminClient";

export const metadata = { title: "Manage Products" };

export default async function AdminProductsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  return <ProductsAdminClient products={products as any} />;
}
