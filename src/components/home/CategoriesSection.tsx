"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TiltCard from "@/components/ui/TiltCard";

gsap.registerPlugin(ScrollTrigger);

const categories = [
  {
    label: "Vases",
    value: "VASE",
    desc: "Donut & ribbed flower vases",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" stroke="currentColor" strokeWidth="1.2">
        <ellipse cx="20" cy="20" rx="10" ry="4" />
        <path d="M20 20 C20 20 20 10 20 10" strokeLinecap="round" />
        <ellipse cx="20" cy="10" rx="6" ry="2.5" />
        <path d="M14 20 C11 23 10 30 12 34 Q16 38 20 38 Q24 38 28 34 C30 30 29 23 26 20" />
      </svg>
    ),
    accent: "#9B5D4E",
    num: "01",
  },
  {
    label: "Keychains",
    value: "KEYCHAIN",
    desc: "Handpainted floral & heart designs",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" stroke="currentColor" strokeWidth="1.2">
        <circle cx="20" cy="14" r="7" />
        <path d="M20 21 L20 36" strokeLinecap="round" />
        <path d="M16 28 L24 28" strokeLinecap="round" />
        <path d="M17 33 L23 33" strokeLinecap="round" />
        <circle cx="20" cy="14" r="3" />
      </svg>
    ),
    accent: "#9A7228",
    num: "02",
  },
  {
    label: "Wall Hangings",
    value: "WALL_HANGING",
    desc: "Boho & celestial wall art",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" stroke="currentColor" strokeWidth="1.2">
        <path d="M8 8 L32 8" strokeLinecap="round" />
        <path d="M12 8 L12 18 Q12 26 20 30 Q28 26 28 18 L28 8" />
        <path d="M16 30 L16 38" strokeLinecap="round" />
        <path d="M24 30 L24 38" strokeLinecap="round" />
        <path d="M20 30 L20 38" strokeLinecap="round" />
      </svg>
    ),
    accent: "#5A7050",
    num: "03",
  },
  {
    label: "Candle Holders",
    value: "CANDLE_HOLDER",
    desc: "Pillar & tealight holders",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" stroke="currentColor" strokeWidth="1.2">
        <path d="M20 4 C20 4 17 8 17 11 C17 13.2 18.3 15 20 15 C21.7 15 23 13.2 23 11 C23 8 20 4 20 4Z" />
        <rect x="15" y="15" width="10" height="18" rx="2" />
        <ellipse cx="20" cy="33" rx="7" ry="2" />
        <path d="M17 19 L23 19" strokeLinecap="round" />
      </svg>
    ),
    accent: "#9B5D4E",
    num: "04",
  },
];

export default function CategoriesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: headRef.current, start: "top 85%" },
        }
      );

      const cards = cardsRef.current?.querySelectorAll(".cat-card");
      if (cards) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 70, clipPath: "inset(0 0 100% 0)" },
          {
            opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)",
            duration: 0.9, ease: "power4.out", stagger: 0.13,
            scrollTrigger: { trigger: cardsRef.current, start: "top 78%" },
          }
        );
      }

      gsap.fromTo(
        ".cat-line",
        { scaleX: 0 },
        {
          scaleX: 1, duration: 1.4, ease: "power3.inOut",
          scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-32 px-6 relative overflow-hidden bg-[#EDE8D4]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_100%,rgba(155,93,78,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <div ref={headRef} className="text-center mb-20 opacity-0">
          <p className="text-xs text-[#9B5D4E] tracking-[0.5em] uppercase mb-5">— Explore —</p>
          <h2 className="font-['Cormorant_Garamond'] text-[clamp(2.5rem,5vw,5rem)] font-light text-[#1A1916] leading-tight">
            Shop by Category
          </h2>
          <div className="cat-line mt-6 h-px w-24 bg-linear-to-r from-transparent via-[#9B5D4E]/50 to-transparent mx-auto origin-center" />
        </div>

        <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <TiltCard key={cat.value} className="cat-card opacity-0" intensity={8}>
              <Link
                href={`/products?category=${cat.value}`}
                className="group relative block rounded-2xl p-7 h-full overflow-hidden border border-[#1A1916]/8 bg-[#F5F0E3]/70 hover:bg-white/60 transition-all duration-500 hover:shadow-lg hover:shadow-[#9B5D4E]/8"
              >
                <span className="absolute top-5 right-5 font-['Cormorant_Garamond'] text-4xl font-light text-[#1A1916]/6 select-none">
                  {cat.num}
                </span>

                <div className="mb-6" style={{ color: cat.accent }}>
                  {cat.icon}
                </div>

                <h3 className="font-['Cormorant_Garamond'] text-2xl font-medium text-[#1A1916] mb-2 group-hover:text-[#9B5D4E] transition-colors duration-300">
                  {cat.label}
                </h3>
                <p className="text-xs text-[#6B6050] leading-relaxed">{cat.desc}</p>

                <div className="mt-6 flex items-center gap-2 text-xs tracking-widest uppercase" style={{ color: cat.accent }}>
                  <span>Explore</span>
                  <span className="w-5 h-px bg-current transition-all duration-300 group-hover:w-9" />
                </div>
              </Link>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
