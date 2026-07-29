"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import TextLift from "@/components/ui/TextLift";

const WORD_1 = "Concrete";
const WORD_2 = "Craft";
const STAGGER = 170;
const WAVE_GAP = 120;
const CRAFT_DELAY = WORD_1.length * STAGGER + WAVE_GAP;
const WAVE_END = CRAFT_DELAY + WORD_2.length * STAGGER;
const LIFT_TRANSITION = { type: "spring" as const, stiffness: 420, damping: 24 };

export default function SplashScreen() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const [visible, setVisible] = useState(!isAdmin);

  useEffect(() => {
    if (isAdmin) return;
    const hideTimer = setTimeout(() => setVisible(false), WAVE_END + 700);
    return () => clearTimeout(hideTimer);
  }, [isAdmin]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-9999 flex items-center justify-center bg-[#F0EAD6] pointer-events-none"
        >
          <div className="flex flex-col items-center gap-0">
            <TextLift
              text={WORD_1}
              autoPlay
              autoPlayStagger={STAGGER}
              transition={LIFT_TRANSITION}
              frontColor="#1A1916"
              depthColor="#B8ADA0"
              filled
              depth={10}
              expand={16}
              direction="bottomRight"
              fade
              font={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 300,
                fontSize: "clamp(3.5rem, 9vw, 7rem)",
                letterSpacing: "0.08em",
                lineHeight: "1em",
              }}
            />
            <TextLift
              text={WORD_2}
              autoPlay
              autoPlayStagger={STAGGER}
              autoPlayStartDelay={CRAFT_DELAY}
              transition={LIFT_TRANSITION}
              frontColor="#9B5D4E"
              depthColor="#D7B7AC"
              filled
              depth={10}
              expand={16}
              direction="bottomRight"
              fade
              style={{ marginTop: "-0.1em" }}
              font={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 300,
                fontStyle: "italic",
                fontSize: "clamp(3.5rem, 9vw, 7rem)",
                letterSpacing: "0.08em",
                lineHeight: "1em",
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
