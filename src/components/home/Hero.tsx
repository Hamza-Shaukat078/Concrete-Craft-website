"use client";

import { useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import WebGLErrorBoundary from "./WebGLErrorBoundary";
import HeroSceneFallback from "./HeroSceneFallback";

gsap.registerPlugin(ScrollTrigger);

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const words = ["Handcrafted", "with Gypsum,", "Made with Love"];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(taglineRef.current, { opacity: 0, y: 20, letterSpacing: "0.5em" }, { opacity: 1, y: 0, letterSpacing: "0.3em", duration: 1 })
        .fromTo(
          h1Ref.current?.querySelectorAll(".word-line") ?? [],
          { opacity: 0, y: 60, skewY: 4 },
          { opacity: 1, y: 0, skewY: 0, duration: 0.9, stagger: 0.12 },
          "-=0.5"
        )
        .fromTo(subRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8 }, "-=0.3")
        .fromTo(ctaRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.4");

      gsap.fromTo(scrollRef.current, { opacity: 0 }, { opacity: 1, duration: 1, delay: 2.2 });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self: ScrollTrigger) => {
          const p = self.progress;
          if (canvasWrapRef.current) {
            gsap.set(canvasWrapRef.current, { scale: 1 + p * 0.1, opacity: 1 - p * 1.6 });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center overflow-hidden">
      {/* Cream background */}
      <div className="absolute inset-0 bg-linear-to-br from-[#F5F0E3] via-[#EDE8D4] to-[#F0EAD6]" />

      {/* Soft pink glow where the donut floats */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_65%_at_78%_50%,rgba(201,121,106,0.12)_0%,transparent_65%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_30%_35%_at_15%_65%,rgba(201,168,76,0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* 3D canvas — Suspense handles loading, ErrorBoundary handles WebGL failures */}
      <div ref={canvasWrapRef} className="absolute inset-0 w-full h-full">
        <WebGLErrorBoundary>
          <Suspense fallback={<HeroSceneFallback />}>
            <HeroScene />
          </Suspense>
        </WebGLErrorBoundary>
      </div>

      {/* Subtle grain */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.018]"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px 200px" }}
      />

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-6 pt-28 pb-16 w-full">
        <div className="max-w-2xl">
          <p ref={taglineRef} className="text-xs text-[#9B5D4E] tracking-[0.3em] uppercase mb-8 opacity-0">
            Handmade in Pakistan · Est. 2023
          </p>

          <h1
            ref={h1Ref}
            className="font-['Cormorant_Garamond'] text-[clamp(3rem,8vw,7rem)] font-light leading-[1.05] text-[#1A1916] mb-8 overflow-hidden"
          >
            {words.map((word, i) => (
              <span
                key={i}
                className="word-line block opacity-0"
                style={{
                  fontStyle: i === 1 ? "italic" : "normal",
                  color: i === 1 ? "#9B5D4E" : "#1A1916",
                }}
              >
                {word}
              </span>
            ))}
          </h1>

          <p ref={subRef} className="text-[#6B6050] leading-relaxed text-lg mb-12 max-w-md opacity-0">
            Unique gypsum art for your home — donut vases, ribbed planters, candle jars & bag charms. Every piece shaped by hand.
          </p>

          <div ref={ctaRef} className="flex gap-5 flex-wrap opacity-0">
            <Link
              href="/products"
              className="group relative overflow-hidden px-8 py-4 bg-[#1A1916] text-[#F0EAD6] text-sm tracking-widest uppercase rounded-full transition-all duration-500 hover:shadow-[0_8px_30px_rgba(26,25,22,0.25)]"
            >
              <span className="relative z-10">Shop Now</span>
              <div className="absolute inset-0 bg-[#9B5D4E] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            </Link>
            <Link
              href="#about"
              className="px-8 py-4 border border-[#1A1916]/20 text-[#1A1916] text-sm tracking-widest uppercase rounded-full hover:border-[#9B5D4E]/60 hover:text-[#9B5D4E] transition-all duration-300"
            >
              Our Story
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div ref={scrollRef} className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-0">
        <div className="flex flex-col items-center gap-3">
          <span className="text-[10px] text-[#6B6050]/60 tracking-[0.4em] uppercase">Scroll</span>
          <div className="w-px h-12 bg-linear-to-b from-[#9B5D4E]/50 to-transparent animate-pulse" />
        </div>
      </div>

      {/* Bottom fade to cream */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-[#F0EAD6] to-transparent pointer-events-none" />
    </section>
  );
}
