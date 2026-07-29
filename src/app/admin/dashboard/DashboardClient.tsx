"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" });
}

const statusVariants: Record<string, "default" | "success" | "warning" | "danger" | "info"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "info",
  SHIPPED: "success",
  DELIVERED: "success",
  CANCELLED: "danger",
};

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: { product: { name: string }; quantity: number }[];
}

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  products: number;
  revenue: number;
}

export default function DashboardClient({ stats, orders: initialOrders }: { stats: Stats; orders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = filter ? orders.filter((o) => o.status === filter) : orders;

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0EAD6]">
      <div className="border-b border-[#1A1916]/8 bg-white/60 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
        <h1 className="font-['Cormorant_Garamond'] text-2xl font-light text-[#1A1916]">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-colors">
            Products
          </Link>
          <Link href="/admin/reviews" className="text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-colors">
            Reviews
          </Link>
          <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/admin/login" })}>
            Sign Out
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Orders", value: stats.totalOrders },
            { label: "Pending", value: stats.pendingOrders },
            { label: "Revenue", value: formatPrice(stats.revenue) },
            { label: "Products", value: stats.products },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-white border border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5 rounded-2xl p-5"
            >
              <p className="text-xs text-[#6B6050] uppercase tracking-widest mb-2">{s.label}</p>
              <p className="font-['Cormorant_Garamond'] text-3xl font-light text-[#1A1916]">{s.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {["", ...ORDER_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                filter === s
                  ? "bg-[#9B5D4E] text-white"
                  : "bg-white border border-[#1A1916]/8 text-[#6B6050] hover:text-[#1A1916] hover:border-[#9B5D4E]/40"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>

        <div className="bg-white border border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1A1916]/8 bg-[#1A1916]/3">
                  {["Order", "Customer", "Items", "Total", "Status", "Date", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[#6B6050] uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1916]/6">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#1A1916]/3 transition-colors">
                    <td className="px-4 py-4 font-mono text-xs text-[#9B5D4E]">
                      #{order.id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm text-[#1A1916] font-medium">{order.customerName}</p>
                      <p className="text-xs text-[#6B6050]">{order.customerEmail}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#6B6050] max-w-45">
                      {order.items.map((i) => `${i.product.name} ×${i.quantity}`).join(", ").slice(0, 50)}
                      {order.items.join("").length > 50 ? "…" : ""}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-[#9B5D4E]">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={statusVariants[order.status]}>{order.status}</Badge>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#6B6050]">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-4">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="bg-white border border-[#1A1916]/12 rounded-lg px-2 py-1 text-xs text-[#1A1916] cursor-pointer focus:outline-none focus:border-[#9B5D4E]/50"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center text-[#6B6050] py-10">No orders found</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
