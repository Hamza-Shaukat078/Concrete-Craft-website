"use client";

import { motion, type Transition } from "framer-motion";
import { useEffect, useState, type CSSProperties } from "react";

type Dir = "topLeft" | "top" | "topRight" | "bottomLeft" | "bottom" | "bottomRight";

const DIRS: Record<Dir, { x: number; y: number }> = {
  topLeft: { x: -0.72, y: -0.72 },
  top: { x: 0, y: -1 },
  topRight: { x: 0.72, y: -0.72 },
  bottomLeft: { x: -0.72, y: 0.72 },
  bottom: { x: 0, y: 1 },
  bottomRight: { x: 0.72, y: 0.72 },
};

interface TextLiftProps {
  text?: string;
  frontColor?: string;
  depthColor?: string;
  strokeColor?: string;
  stroke?: number;
  filled?: boolean;
  depth?: number;
  spread?: number;
  expand?: number;
  direction?: Dir;
  fade?: boolean;
  transition?: Transition;
  font?: CSSProperties;
  style?: CSSProperties;
  className?: string;
  /** Instead of waiting for hover, lift each letter in sequence on mount. */
  autoPlay?: boolean;
  /** Ms between each letter joining the lifted sequence. */
  autoPlayStagger?: number;
  /** Ms before the first letter lifts. */
  autoPlayStartDelay?: number;
}

function Letter(props: {
  char: string;
  depth: number;
  spread: number;
  expand: number;
  dir: { x: number; y: number };
  frontColor: string;
  depthColor: string;
  strokeColor: string;
  stroke: number;
  filled: boolean;
  fade: boolean;
  transition?: Transition;
  font?: CSSProperties;
  forceOn: boolean;
}) {
  const { char, depth, spread, expand, dir, frontColor, depthColor, strokeColor, stroke, filled, fade, transition, font, forceOn } = props;
  const [hover, setHover] = useState(false);
  const on = hover || forceOn;
  const space = char === " ";

  // Hovered letter always lifts to a high positive z — never negative, which
  // would force the browser to recompute paint order every frame as overlap
  // with neighbours changes.
  const activeZ = on ? 1000 : ("auto" as const);

  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        whiteSpace: "pre",
        cursor: "default",
        zIndex: activeZ,
      }}
    >
      <span
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        aria-hidden
        style={{ display: "inline-block", color: "transparent", ...font }}
      >
        {space ? " " : char}
      </span>
      {Array.from({ length: depth }).map((_, i) => {
        const isTop = i === depth - 1;
        const restS = i * spread;
        const hoverS = i * expand;
        const s = on ? hoverS : restS;
        const lc = isTop ? frontColor : depthColor;
        return (
          <motion.span
            key={i}
            aria-hidden={!isTop}
            animate={{ x: s * dir.x, y: s * dir.y }}
            transition={transition || { type: "spring", stiffness: 320, damping: 22 }}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              pointerEvents: "none",
              color: filled ? lc : "transparent",
              WebkitTextStrokeWidth: stroke > 0 ? `${stroke}px` : undefined,
              WebkitTextStrokeColor: stroke > 0 ? strokeColor : undefined,
              opacity: fade ? Math.max(0.2, 1 - ((depth - 1 - i) / depth) * 0.85) : 1,
              zIndex: i + 1,
              display: "inline-block",
              willChange: "transform",
              ...font,
            }}
          >
            {space ? " " : char}
          </motion.span>
        );
      })}
    </span>
  );
}

/**
 * Text Lift — each letter is a stack of itself pushed to one side for depth.
 * Hover a letter and its stack expands in that direction, lifting it off the
 * surface. With `autoPlay`, letters lift in sequence on mount instead of
 * waiting for the cursor.
 *
 * Ported from a Framer code component (Text Lift — Originkit) to run
 * standalone in plain React.
 */
export default function TextLift({
  text = "TEXT LIFT",
  frontColor = "#111111",
  depthColor = "#111111",
  strokeColor = "#111111",
  stroke = 0,
  filled = true,
  depth = 10,
  spread = 0,
  expand = 18,
  direction = "bottomRight",
  fade = true,
  transition = { type: "spring", stiffness: 320, damping: 22 },
  font,
  style,
  className,
  autoPlay = false,
  autoPlayStagger = 70,
  autoPlayStartDelay = 0,
}: TextLiftProps) {
  const dir = DIRS[direction] || DIRS.bottomRight;
  const chars = text.split("");
  const safeDepth = Math.max(1, Math.round(depth));

  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!autoPlay) return;
    setActiveIndex(-1);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < chars.length; i++) {
      timers.push(setTimeout(() => setActiveIndex(i), autoPlayStartDelay + i * autoPlayStagger));
    }
    // Drop the last letter back to rest once its turn is over.
    timers.push(setTimeout(() => setActiveIndex(-1), autoPlayStartDelay + chars.length * autoPlayStagger));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text, autoPlayStagger, autoPlayStartDelay]);

  return (
    <div className={className} style={{ display: "inline-flex", flexWrap: "wrap", width: "max-content", maxWidth: "100%", ...font, ...style }}>
      {chars.map((c, idx) => (
        <Letter
          key={idx}
          char={c}
          depth={safeDepth}
          spread={spread}
          expand={expand}
          dir={dir}
          frontColor={frontColor}
          depthColor={depthColor}
          strokeColor={strokeColor}
          stroke={stroke}
          filled={filled}
          fade={fade}
          transition={transition}
          font={font}
          forceOn={autoPlay && idx === activeIndex}
        />
      ))}
    </div>
  );
}
