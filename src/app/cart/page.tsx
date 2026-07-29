"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import Button from "@/components/ui/Button";
import Footer from "@/components/layout/Footer";

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCartStore();

  return (
    <main className="min-h-screen pt-24">
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <p className="text-sm text-[#c9796a] tracking-[0.3em] uppercase mb-4">Review</p>
          <h1 className="font-['Cormorant_Garamond'] text-5xl font-light text-[#f5f0e8]">Your Cart</h1>
        </motion.div>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 space-y-6"
          >
            <svg className="w-20 h-20 text-[#3a3a3a] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <p className="text-[#9a9288]">Your cart is empty</p>
            <Link href="/products">
              <Button>Browse Products</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    exit={{ opacity: 0, x: -20 }}
                    className="glass rounded-2xl p-4 flex gap-5 items-start"
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#f5f0e8]">{item.name}</p>
                      <p className="text-[#c9796a] font-semibold mt-1">{formatPrice(item.price)}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center gap-2 glass rounded-lg px-3 py-1.5">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="text-[#9a9288] hover:text-[#f5f0e8] cursor-pointer"
                          >−</button>
                          <span className="text-sm w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            className="text-[#9a9288] hover:text-[#f5f0e8] cursor-pointer disabled:opacity-40"
                          >+</button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-xs text-[#9a9288] hover:text-red-400 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="font-semibold text-[#f5f0e8] text-right flex-shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="lg:col-span-1">
              <div className="glass rounded-2xl p-6 space-y-4 sticky top-28">
                <h2 className="font-['Cormorant_Garamond'] text-2xl font-light text-[#f5f0e8]">
                  Order Summary
                </h2>
                <div className="space-y-2 text-sm">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-[#9a9288]">
                      <span>{item.name} × {item.quantity}</span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/8 pt-4 flex justify-between font-semibold text-[#f5f0e8]">
                  <span>Total</span>
                  <span className="text-[#c9796a] text-xl">{formatPrice(total())}</span>
                </div>
                <Link href="/checkout">
                  <Button size="lg" className="w-full">Proceed to Checkout</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
