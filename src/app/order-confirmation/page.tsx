"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import Footer from "@/components/layout/Footer";

function OrderConfirmationContent() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";

  return (
    <div className="text-center max-w-md mx-auto px-6 py-20">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
        className="w-24 h-24 rounded-full bg-[#8a9e7e]/20 border border-[#8a9e7e]/30 flex items-center justify-center mx-auto mb-8"
      >
        <motion.svg
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="w-12 h-12 text-[#8a9e7e]"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <motion.path
            strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </motion.svg>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h1 className="font-['Cormorant_Garamond'] text-4xl font-light text-[#f5f0e8] mb-4">
          Order Received!
        </h1>

        {id && (
          <div className="glass rounded-2xl p-4 mb-6 inline-block">
            <p className="text-xs text-[#9a9288] uppercase tracking-widest mb-1">Order ID</p>
            <p className="font-mono text-[#c9796a] font-medium">
              #{id.slice(-8).toUpperCase()}
            </p>
          </div>
        )}

        <p className="text-[#9a9288] leading-relaxed mb-8">
          Thank you for your order! We'll confirm your order on WhatsApp within 24 hours
          and let you know when it's ready.
        </p>

        <div className="glass rounded-2xl p-5 mb-8 text-left space-y-2">
          <p className="text-sm font-medium text-[#f5f0e8]">What happens next?</p>
          {[
            "We review your order and confirm stock",
            "You receive a WhatsApp confirmation within 24h",
            "We handcraft and package your pieces",
            "Your order ships and we send you tracking",
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-3 text-sm text-[#9a9288]">
              <span className="text-[#c9796a] font-['Cormorant_Garamond'] text-lg font-light w-5 shrink-0">
                {i + 1}.
              </span>
              {step}
            </div>
          ))}
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/products">
            <Button variant="secondary">Continue Shopping</Button>
          </Link>
          <a href="https://wa.me/923001234567" target="_blank" rel="noopener noreferrer">
            <Button>Chat on WhatsApp</Button>
          </a>
        </div>
      </motion.div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <main className="min-h-screen pt-24">
      <Suspense fallback={null}>
        <OrderConfirmationContent />
      </Suspense>
      <Footer />
    </main>
  );
}
