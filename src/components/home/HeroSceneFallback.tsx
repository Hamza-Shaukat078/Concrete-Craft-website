"use client";

import { motion } from "framer-motion";

export default function HeroSceneFallback() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Large blush donut — CSS version */}
      <motion.div
        className="absolute"
        style={{ right: "8%", top: "50%", translateY: "-50%" }}
        animate={{ y: [0, -18, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          style={{
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 30%, #F5D5D0, #E8BEB8 60%, #D4A8A2)",
            boxShadow: "0 30px 80px rgba(155,93,78,0.2), inset -10px -10px 30px rgba(100,50,40,0.08)",
            WebkitMask: "radial-gradient(circle at center, transparent 36%, black 36%)",
            mask: "radial-gradient(circle at center, transparent 36%, black 36%)",
          }}
        />
      </motion.div>

      {/* Smaller donut top-left */}
      <motion.div
        className="absolute"
        style={{ left: "30%", top: "12%" }}
        animate={{ y: [0, -12, 0], rotate: [0, -6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 30%, #F8E0DC, #F0CCC8)",
            boxShadow: "0 10px 30px rgba(155,93,78,0.12)",
            WebkitMask: "radial-gradient(circle at center, transparent 35%, black 35%)",
            mask: "radial-gradient(circle at center, transparent 35%, black 35%)",
          }}
        />
      </motion.div>

      {/* Terracotta sphere */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 28, height: 28, right: "38%", top: "22%",
          background: "radial-gradient(circle at 35% 30%, #D98070, #C9796A)",
          boxShadow: "0 6px 20px rgba(201,121,106,0.4)",
        }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      />

      {/* Cream sphere */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 20, height: 20, left: "28%", bottom: "28%",
          background: "radial-gradient(circle at 35% 30%, #F5EDE8, #EDD8D4)",
          boxShadow: "0 4px 12px rgba(155,93,78,0.12)",
        }}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />

      {/* Gold ring */}
      <motion.div
        className="absolute"
        style={{ right: "22%", bottom: "14%" }}
        animate={{ y: [0, -8, 0], rotate: [0, 360] }}
        transition={{ y: { duration: 3, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 6, repeat: Infinity, ease: "linear" } }}
      >
        <div
          style={{
            width: 60, height: 60, borderRadius: "50%",
            border: "6px solid #C9A84C",
            boxShadow: "0 4px 20px rgba(201,168,76,0.35)",
          }}
        />
      </motion.div>
    </div>
  );
}
