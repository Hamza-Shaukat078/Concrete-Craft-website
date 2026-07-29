import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DashboardClient from "./DashboardClient";

export const metadata = { title: "Admin Dashboard" };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  const [totalOrders, pendingOrders, products, revenueAgg] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { totalAmount: true },
    }),
  ]);

  const recentOrders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { items: { include: { product: { select: { name: true } } } } },
  });

  const stats = {
    totalOrders,
    pendingOrders,
    products,
    revenue: revenueAgg._sum.totalAmount ?? 0,
  };

  return <DashboardClient stats={stats} orders={recentOrders as any} />;
}
