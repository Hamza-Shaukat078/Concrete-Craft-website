"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import TextLift from "@/components/ui/TextLift";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { count, toggleCart } = useCartStore();

  if (pathname.startsWith("/admin")) return null;
  const itemCount = count();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#F0EAD6]/85 backdrop-blur-xl border-b border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 shrink-0" aria-label="Concrete Craft — home">
          <TextLift
            text="Concrete"
            frontColor="#1A1916"
            depthColor="#9B5D4E"
            filled
            depth={6}
            spread={0}
            expand={3}
            direction="bottomRight"
            fade
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            font={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 300,
              fontSize: "24px",
              letterSpacing: "0.05em",
              lineHeight: "1em",
            }}
          />
          <TextLift
            text="Craft"
            frontColor="#9B5D4E"
            depthColor="#1A1916"
            filled
            depth={6}
            spread={0}
            expand={3}
            direction="bottomRight"
            fade
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            font={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 300,
              fontStyle: "italic",
              fontSize: "24px",
              letterSpacing: "0.05em",
              lineHeight: "1em",
            }}
          />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {[["Home", "/"], ["Products", "/products"]].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-sm text-[#6B6050] hover:text-[#1A1916] transition-colors duration-200"
            >
              {label}
            </Link>
          ))}
        </div>

        <button
          onClick={toggleCart}
          className="relative p-2 rounded-xl text-[#6B6050] hover:text-[#1A1916] hover:bg-[#1A1916]/5 transition-all duration-200 cursor-pointer"
          aria-label="Open cart"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          {itemCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-[#9B5D4E] text-white text-xs rounded-full flex items-center justify-center font-medium"
            >
              {itemCount}
            </motion.span>
          )}
        </button>
      </div>
    </motion.nav>
  );
}
