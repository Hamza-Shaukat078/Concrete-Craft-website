"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { ReviewStars } from "@/components/ui/ReviewCards";

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

type Position = "front" | "middle" | "back";
const POSITIONS: Position[] = ["front", "middle", "back"];

function ReviewCard({
  review,
  position,
  onShuffle,
}: {
  review: Review;
  position: Position;
  onShuffle: () => void;
}) {
  const startX = useRef(0);
  const isFront = position === "front";

  return (
    <motion.div
      style={{ zIndex: position === "front" ? 2 : position === "middle" ? 1 : 0 }}
      animate={{
        rotate: position === "front" ? "-6deg" : position === "middle" ? "0deg" : "6deg",
        x: position === "front" ? "0%" : position === "middle" ? "33%" : "66%",
      }}
      drag={isFront}
      dragElastic={0.35}
      dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
      onDragStart={(_e, info: PanInfo) => { startX.current = info.point.x; }}
      onDragEnd={(_e, info: PanInfo) => {
        if (startX.current - info.point.x > 150) onShuffle();
        startX.current = 0;
      }}
      transition={{ duration: 0.35 }}
      className={`absolute left-0 top-0 flex h-112.5 w-87.5 select-none flex-col justify-between rounded-2xl border-2 border-slate-700 bg-slate-800/70 p-8 shadow-xl backdrop-blur-md ${
        isFront ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      <ReviewStars rating={review.rating} className="justify-center" />
      <p className="text-center text-base italic leading-relaxed text-slate-400">
        &ldquo;{review.comment}&rdquo;
      </p>
      <p className="text-center text-sm font-medium text-indigo-400">— {review.name}</p>
    </motion.div>
  );
}

export default function ReviewsSection({ initial }: { initial: Review[] }) {
  const [reviews, setReviews] = useState(initial);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ name: "", rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleShuffle = () =>
    setReviews((prev) => {
      const next = [...prev];
      next.push(next.shift()!);
      return next;
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setReviews((prev) => [data, ...prev]);
      setSubmitted(true);
      setFormOpen(false);
      setForm({ name: "", rating: 5, comment: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const visible = reviews.slice(0, 3);

  return (
    <section className="py-24 px-6 bg-[#0d1117]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <p className="text-sm text-[#c9796a] tracking-[0.3em] uppercase mb-4 font-medium">
            Customer Love
          </p>
          <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl font-light text-[#f5f0e8]">
            What They Say
          </h2>
          {reviews.length > 1 && (
            <p className="mt-4 text-sm text-slate-500">Drag the card left to see more</p>
          )}
        </div>

        {/* Draggable card stack */}
        {visible.length > 0 ? (
          <div className="flex justify-center mb-24">
            <div className="relative h-112.5 w-87.5">
              {visible.map((review, i) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  position={POSITIONS[i]}
                  onShuffle={handleShuffle}
                />
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center py-16 text-slate-500">No reviews yet — be the first!</p>
        )}

        {/* Leave a review */}
        <div className="max-w-xl mx-auto">
          <AnimatePresence>
            {submitted && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 px-4 py-3 rounded-xl bg-[#8a9e7e]/20 border border-[#8a9e7e]/30 text-[#8a9e7e] text-sm text-center"
              >
                Thank you for your review!
              </motion.div>
            )}
          </AnimatePresence>

          {!formOpen ? (
            <div className="text-center">
              <button
                onClick={() => { setFormOpen(true); setSubmitted(false); }}
                className="px-6 py-3 rounded-xl border border-[#c9796a]/40 text-[#c9796a] text-sm hover:bg-[#c9796a]/10 transition-all cursor-pointer"
              >
                + Leave a Review
              </button>
            </div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-700 bg-slate-800/70 p-6 backdrop-blur-md flex flex-col gap-4"
            >
              <h3 className="font-['Cormorant_Garamond'] text-xl text-[#f5f0e8] font-light">
                Share Your Experience
              </h3>

              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider mb-1.5 block">
                  Your Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Aiza Malik"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-[#f5f0e8] placeholder:text-slate-600 focus:outline-none focus:border-[#c9796a]/60"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider mb-2 block">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, rating: n }))}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      <svg
                        className={`size-7 ${n <= form.rating ? "text-[#c9a84c]" : "text-white/20"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider mb-1.5 block">
                  Your Review
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.comment}
                  onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Tell us about your experience..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-[#f5f0e8] placeholder:text-slate-600 focus:outline-none focus:border-[#c9796a]/60 resize-none"
                />
              </div>

              {error && <p className="text-red-400 text-xs">{error}</p>}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#c9796a] text-white text-sm font-medium hover:bg-[#b8685a] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Submitting…" : "Submit Review"}
                </button>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-5 py-3 rounded-xl border border-white/10 text-slate-500 text-sm hover:text-[#f5f0e8] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          )}
        </div>
      </div>
    </section>
  );
}
