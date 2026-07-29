"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Ease = "linear" | "easeIn" | "easeOut" | "easeInOut" | [number, number, number, number];

interface MagneticCarouselTransition {
  type?: "tween" | "spring";
  duration?: number;
  ease?: Ease;
}

export interface MagneticCarouselItem {
  src: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

interface MagneticCarouselProps {
  items: MagneticCarouselItem[];
  collapsedWidth?: number;
  hoverWidth?: number;
  collapsedHeight?: number;
  hoverHeight?: number;
  openSize?: number;
  gap?: number;
  influence?: number;
  blur?: number;
  transition?: MagneticCarouselTransition;
  className?: string;
}

const EASE_PRESETS: Record<string, string> = {
  linear: "linear",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
};

function parseTransition(t?: MagneticCarouselTransition) {
  const dur = Math.max(0.05, t?.duration || 0.5);
  let ease = "cubic-bezier(0.44, 0, 0.56, 1)";
  if (Array.isArray(t?.ease) && t.ease.length === 4) {
    ease = `cubic-bezier(${t.ease.join(", ")})`;
  } else if (typeof t?.ease === "string" && EASE_PRESETS[t.ease]) {
    ease = EASE_PRESETS[t.ease];
  } else if (t?.type === "spring") {
    ease = "cubic-bezier(0.34, 1.56, 0.64, 1)"; // overshoot approximation
  }
  return { dur, ease };
}

/**
 * Magnetic Carousel — a row of thin image bars that magnify (width + height)
 * as the cursor nears, macOS-dock style. Click a bar to open it as a large
 * square with a title/subtitle overlay; the other bars blur. Click again (or
 * the backdrop) to collapse.
 *
 * Ported from a Framer code component (Magnetic Carousel — Originkit) to run
 * standalone in plain React.
 */
export default function MagneticCarousel({
  items,
  collapsedWidth = 100,
  hoverWidth = 200,
  collapsedHeight = 340,
  hoverHeight = 400,
  openSize = 480,
  gap = 16,
  influence = 200,
  blur = 2,
  transition = { type: "tween", duration: 0.3, ease: "easeInOut" },
  className,
}: MagneticCarouselProps) {
  const count = items.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const [factors, setFactors] = useState<number[]>(() => items.map(() => 0));
  const [open, setOpen] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);

  const targetRef = useRef<number[]>(items.map(() => 0));
  const curRef = useRef<number[]>(items.map(() => 0));
  const loopRef = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const { dur, ease } = parseTransition(transition);

  useEffect(() => {
    targetRef.current = items.map(() => 0);
    curRef.current = items.map(() => 0);
    setFactors(items.map(() => 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  useEffect(
    () => () => {
      cancelAnimationFrame(loopRef.current);
      clearTimeout(closeTimer.current);
    },
    []
  );

  const startLoop = () => {
    if (loopRef.current) return;
    const step = () => {
      const tgt = targetRef.current;
      const cur = curRef.current;
      let moving = false;
      for (let i = 0; i < cur.length; i++) {
        const d = (tgt[i] ?? 0) - cur[i];
        if (Math.abs(d) > 0.001) {
          cur[i] += d * 0.2; // lerp toward target
          moving = true;
        } else {
          cur[i] = tgt[i] ?? 0;
        }
      }
      setFactors([...cur]);
      loopRef.current = moving ? requestAnimationFrame(step) : 0;
    };
    loopRef.current = requestAnimationFrame(step);
  };

  const setTargetFromCursor = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = clientX - rect.left;
    const n = items.length;
    const totalBase = n * collapsedWidth + (n - 1) * gap;
    const startX = (rect.width - totalBase) / 2;
    targetRef.current = items.map((_, i) => {
      const center = startX + i * (collapsedWidth + gap) + collapsedWidth / 2;
      const dist = Math.abs(cx - center);
      const f = Math.max(0, 1 - dist / influence);
      return f * f * (3 - 2 * f); // smoothstep falloff
    });
    startLoop();
  };

  const onMove = (e: React.MouseEvent) => {
    if (open !== null) return;
    setTargetFromCursor(e.clientX);
  };

  const onLeave = () => {
    if (open !== null) return;
    targetRef.current = items.map(() => 0);
    startLoop();
  };

  const close = () => {
    targetRef.current = items.map(() => 0);
    curRef.current = items.map(() => 0);
    setFactors(items.map(() => 0));
    setClosing(true);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setClosing(false), dur * 1000);
    setOpen(null);
  };

  const sizeFor = (i: number) => {
    if (open !== null) {
      return i === open
        ? { width: openSize, height: openSize }
        : { width: collapsedWidth, height: collapsedHeight };
    }
    const f = factors[i] ?? 0;
    return {
      width: collapsedWidth + (hoverWidth - collapsedWidth) * f,
      height: collapsedHeight + (hoverHeight - collapsedHeight) * f,
    };
  };

  const openEase = `width ${dur}s ${ease}, height ${dur}s ${ease}, filter ${dur}s ${ease}, opacity ${dur}s ${ease}`;
  const barTransition = open !== null || closing ? openEase : "none";

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap,
        position: "relative",
        overflow: "visible",
      }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {/* Transparent backdrop — click to close when a bar is open. */}
      <div
        style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: open !== null ? "auto" : "none" }}
        onClick={close}
      />
      {items.map((item, i) => {
        const { width, height } = sizeFor(i);
        const blurred = open !== null && i !== open;
        const isOpen = open === i;
        return (
          <div
            key={item.src + i}
            onClick={(e) => {
              e.stopPropagation();
              if (open === i) close();
              else setOpen(i);
            }}
            style={{
              flex: "none",
              width,
              height,
              overflow: "hidden",
              cursor: "pointer",
              transition: barTransition,
              willChange: "width, height",
              position: "relative",
              zIndex: isOpen ? 3 : 2,
              filter: blurred ? `blur(${blur}px)` : "none",
              opacity: blurred ? 0.6 : 1,
              borderRadius: 12,
              backgroundColor: "#1A1916",
              backgroundImage: `url(${item.src})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            {isOpen && (item.title || item.subtitle) && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  padding: 20,
                  background: "linear-gradient(to top, rgba(26,25,22,0.75) 0%, rgba(26,25,22,0) 45%)",
                  opacity: dur <= 0 ? 1 : undefined,
                  transition: `opacity ${dur}s ${ease}`,
                }}
              >
                {item.title && (
                  <p style={{ color: "#F0EAD6", fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 400 }}>
                    {item.title}
                  </p>
                )}
                {item.subtitle && (
                  <p style={{ color: "#E3A08F", fontSize: 14, marginTop: 2 }}>{item.subtitle}</p>
                )}
                {item.href && (
                  <Link
                    href={item.href}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      marginTop: 10,
                      alignSelf: "flex-start",
                      fontSize: 12,
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      color: "#F0EAD6",
                      borderBottom: "1px solid rgba(240,234,214,0.5)",
                      paddingBottom: 2,
                    }}
                  >
                    View Product
                  </Link>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
