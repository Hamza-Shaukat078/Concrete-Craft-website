"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md"
      >
        <h1 className="font-['Cormorant_Garamond'] text-[120px] font-light leading-none text-[#c9796a]/20">
          404
        </h1>
        <h2 className="font-['Cormorant_Garamond'] text-3xl font-light text-[#f5f0e8] mb-4">
          This page doesn't exist
        </h2>
        <p className="text-[#9a9288] mb-8">
          Maybe it was moved, or maybe it was never there. Let's get you back to something beautiful.
        </p>
        <Link href="/">
          <Button size="lg">Back to Home</Button>
        </Link>
      </motion.div>
    </main>
  );
}
