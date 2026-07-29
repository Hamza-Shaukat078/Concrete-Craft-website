"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import Button from "@/components/ui/Button";

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

export default function CartDrawer() {
  const pathname = usePathname();
  const { items, isOpen, closeCart, removeItem, updateQuantity, total } = useCartStore();

  if (pathname.startsWith("/admin")) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={closeCart}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-[#F5F0E3]/95 backdrop-blur-xl border-l border-[#1A1916]/8 flex flex-col shadow-xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-[#1A1916]/8">
              <h2 className="font-['Cormorant_Garamond'] text-2xl font-light text-[#1A1916]">
                Your Cart
              </h2>
              <button
                onClick={closeCart}
                className="p-2 rounded-xl text-[#6B6050] hover:text-[#1A1916] hover:bg-[#1A1916]/6 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-[#6B6050]">
                <svg className="w-16 h-16 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p className="text-sm">Your cart is empty</p>
                <Button variant="secondary" size="sm" onClick={closeCart}>
                  Continue Shopping
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex gap-4 p-3 rounded-xl bg-white/60 border border-[#1A1916]/8"
                    >
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#EDE8D4]">
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1A1916] truncate">{item.name}</p>
                        <p className="text-sm text-[#9B5D4E]">{formatPrice(item.price)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-6 h-6 rounded-lg bg-[#1A1916]/8 text-[#1A1916] flex items-center justify-center hover:bg-[#1A1916]/14 transition-colors cursor-pointer text-sm"
                          >
                            −
                          </button>
                          <span className="text-sm w-4 text-center text-[#1A1916]">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            className="w-6 h-6 rounded-lg bg-[#1A1916]/8 text-[#1A1916] flex items-center justify-center hover:bg-[#1A1916]/14 transition-colors cursor-pointer text-sm disabled:opacity-40"
                          >
                            +
                          </button>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="ml-auto p-1 text-[#6B6050] hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="p-6 border-t border-[#1A1916]/8 space-y-4">
                  <div className="flex justify-between text-[#1A1916]">
                    <span className="text-[#6B6050]">Subtotal</span>
                    <span className="font-semibold text-lg">{formatPrice(total())}</span>
                  </div>
                  <Link href="/checkout" onClick={closeCart}>
                    <Button className="w-full" size="lg">
                      Checkout
                    </Button>
                  </Link>
                  <Button variant="ghost" className="w-full" onClick={closeCart}>
                    Continue Shopping
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
