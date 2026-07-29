"use client";

import * as React from "react";
import { VariantProps, cva } from "class-variance-authority";
import {
  HTMLMotionProps,
  MotionValue,
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

const cardVariants = cva("absolute will-change-transform", {
  variants: {
    variant: {
      dark: "flex size-full flex-col items-center justify-center gap-6 rounded-2xl border border-white/10 bg-[#111]/80 p-6 backdrop-blur-md",
      light: "flex size-full flex-col items-center justify-center gap-6 rounded-2xl border bg-white/80 p-6 backdrop-blur-md",
    },
  },
  defaultVariants: {
    variant: "dark",
  },
});

interface CardStickyProps
  extends HTMLMotionProps<"div">,
    VariantProps<typeof cardVariants> {
  arrayLength: number;
  index: number;
  incrementY?: number;
  incrementZ?: number;
  incrementRotation?: number;
}

interface ContainerScrollContextValue {
  scrollYProgress: MotionValue<number>;
}

const ContainerScrollContext = React.createContext<
  ContainerScrollContextValue | undefined
>(undefined);

function useContainerScrollContext() {
  const context = React.useContext(ContainerScrollContext);
  if (!context)
    throw new Error("useContainerScrollContext must be used within ContainerScroll");
  return context;
}

export const ContainerScroll: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  style,
  className,
  ...props
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start center", "end end"],
  });

  return (
    <ContainerScrollContext.Provider value={{ scrollYProgress }}>
      <div
        ref={scrollRef}
        className={cn("relative min-h-svh w-full", className)}
        style={{ perspective: "1000px", ...style }}
        {...props}
      >
        {children}
      </div>
    </ContainerScrollContext.Provider>
  );
};
ContainerScroll.displayName = "ContainerScroll";

export const CardsContainer: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  style,
  ...props
}) => (
  <div
    className={cn("relative", className)}
    style={{ perspective: "1000px", ...style }}
    {...props}
  >
    {children}
  </div>
);
CardsContainer.displayName = "CardsContainer";

export const CardTransformed = React.forwardRef<HTMLDivElement, CardStickyProps>(
  (
    {
      arrayLength,
      index,
      incrementY = 10,
      incrementZ = 10,
      incrementRotation,
      className,
      variant,
      style,
      ...props
    },
    ref
  ) => {
    const resolvedRotation = incrementRotation ?? -index + 90;
    const { scrollYProgress } = useContainerScrollContext();

    const start = index / (arrayLength + 1);
    const end = (index + 1) / (arrayLength + 1);
    const range = React.useMemo(() => [start, end], [start, end]);
    const rotateRange = [range[0] - 1.5, range[1] / 1.5];

    const y = useTransform(scrollYProgress, range, ["0%", "-180%"]);
    const rotate = useTransform(scrollYProgress, rotateRange, [resolvedRotation, 0]);
    const transform = useMotionTemplate`translateZ(${
      index * incrementZ
    }px) translateY(${y}) rotate(${rotate}deg)`;

    const dx = useTransform(scrollYProgress, rotateRange, [4, 0]);
    const dy = useTransform(scrollYProgress, rotateRange, [4, 12]);
    const blur = useTransform(scrollYProgress, rotateRange, [2, 24]);
    const alpha = useTransform(scrollYProgress, rotateRange, [0.15, 0.2]);
    const shadowFilter = useMotionTemplate`drop-shadow(${dx}px ${dy}px ${blur}px rgba(0,0,0,${alpha}))`;
    const filter = variant === "light" ? shadowFilter : "none";

    return (
      <motion.div
        layout="position"
        ref={ref}
        style={{
          top: index * incrementY,
          transform,
          backfaceVisibility: "hidden",
          zIndex: (arrayLength - index) * incrementZ,
          filter,
          ...style,
        }}
        className={cn(cardVariants({ variant, className }))}
        {...props}
      />
    );
  }
);
CardTransformed.displayName = "CardTransformed";

export function ReviewStars({ rating, maxRating = 5, className }: { rating: number; maxRating?: number; className?: string }) {
  const filled = Math.floor(rating);
  const frac = rating - filled;
  const empty = maxRating - filled - (frac > 0 ? 1 : 0);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[...Array(filled)].map((_, i) => (
        <StarIcon key={`f-${i}`} fill="currentColor" className="text-[#c9a84c]" />
      ))}
      {frac > 0 && <StarIcon fill={`url(#frac-${rating})`} frac={frac} fracId={`frac-${rating}`} className="text-[#c9a84c]" />}
      {[...Array(empty)].map((_, i) => (
        <StarIcon key={`e-${i}`} fill="currentColor" className="text-white/20" />
      ))}
    </div>
  );
}

function StarIcon({ fill, className, frac, fracId }: { fill: string; className?: string; frac?: number; fracId?: string }) {
  return (
    <svg className={cn("size-4", className)} viewBox="0 0 20 20">
      {frac !== undefined && fracId && (
        <defs>
          <linearGradient id={fracId}>
            <stop offset={`${frac * 100}%`} stopColor="currentColor" />
            <stop offset={`${frac * 100}%`} stopColor="rgba(255,255,255,0.2)" />
          </linearGradient>
        </defs>
      )}
      <path
        fill={fill}
        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"
      />
    </svg>
  );
}
