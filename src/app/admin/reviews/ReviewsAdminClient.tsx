"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { signOut } from "next-auth/react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { ReviewStars } from "@/components/ui/ReviewCards";

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" });
}

export default function ReviewsAdminClient({ reviews: initial }: { reviews: Review[] }) {
  const [reviews, setReviews] = useState(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const addToast = (message: string, type: "success" | "error") => {
    const id = ++toastId.current;
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  };

  const toggleApprove = async (review: Review) => {
    const res = await fetch(`/api/admin/reviews/${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved: !review.approved }),
    });
    if (res.ok) {
      setReviews((p) => p.map((r) => r.id === review.id ? { ...r, approved: !r.approved } : r));
      addToast(review.approved ? "Review hidden" : "Review approved", "success");
    }
  };

  const handleDelete = async (review: Review) => {
    if (!confirm(`Delete review from "${review.name}"?`)) return;
    setDeletingId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setReviews((p) => p.filter((r) => r.id !== review.id));
      addToast("Review deleted", "success");
    } catch {
      addToast("Failed to delete", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0EAD6]">
      {/* Toasts */}
      <div className="fixed top-20 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              className={`px-4 py-3 rounded-xl text-sm font-medium shadow-lg pointer-events-auto ${
                t.type === "success"
                  ? "bg-[#5A7050]/10 border border-[#5A7050]/25 text-[#5A7050]"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <div className="border-b border-[#1A1916]/8 bg-white/60 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
        <h1 className="font-['Cormorant_Garamond'] text-2xl font-light text-[#1A1916]">Reviews</h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/dashboard" className="text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-colors">
            Dashboard
          </Link>
          <Link href="/admin/products" className="text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-colors">
            Products
          </Link>
          <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/admin/login" })}>
            Sign Out
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {reviews.length === 0 ? (
          <div className="bg-white border border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5 rounded-2xl p-16 text-center text-[#6B6050]">
            No reviews yet.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {reviews.map((review) => (
              <motion.div
                key={review.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5 rounded-2xl p-5 flex flex-col md:flex-row md:items-start gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-medium text-[#1A1916]">{review.name}</p>
                    <ReviewStars rating={review.rating} />
                    <span className="text-xs text-[#6B6050]">{formatDate(review.createdAt)}</span>
                  </div>
                  <p className="text-sm text-[#6B6050] leading-relaxed">{review.comment}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={review.approved ? "success" : "warning"}>
                    {review.approved ? "Visible" : "Hidden"}
                  </Badge>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toggleApprove(review)}
                  >
                    {review.approved ? "Hide" : "Show"}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(review)}
                    loading={deletingId === review.id}
                  >
                    Delete
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
