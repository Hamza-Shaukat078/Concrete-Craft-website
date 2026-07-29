"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function useCountUp(target: number, duration = 1.5, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration,
      ease: "power2.out",
      onUpdate: () => setValue(Math.round(obj.val)),
    });
  }, [start, target, duration]);
  return value;
}

const steps = [
  { step: "01", title: "Mix & Pour", desc: "Gypsum hand-mixed and poured into molds we sculpt ourselves." },
  { step: "02", title: "Shape & Cure", desc: "Each piece cures 24–48 hours before being carefully de-molded." },
  { step: "03", title: "Finish & Paint", desc: "Smoothed, sanded, and painted with eco-friendly matte pigments." },
];

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(leftRef.current, { opacity: 0, x: -60 }, {
        opacity: 1, x: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: leftRef.current, start: "top 80%" },
      });

      gsap.fromTo(rightRef.current, { opacity: 0, x: 60 }, {
        opacity: 1, x: 0, duration: 1.1, ease: "power3.out", delay: 0.15,
        scrollTrigger: { trigger: rightRef.current, start: "top 80%" },
      });

      stepsRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(el, { opacity: 0, x: 30 }, {
          opacity: 1, x: 0, duration: 0.7, ease: "power3.out", delay: i * 0.15,
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      ScrollTrigger.create({
        trigger: statsRef.current,
        start: "top 85%",
        onEnter: () => setStatsVisible(true),
        once: true,
      });

      gsap.fromTo(".about-line", { scaleY: 0, transformOrigin: "top center" }, {
        scaleY: 1, duration: 1.4, ease: "power3.inOut",
        scrollTrigger: { trigger: rightRef.current, start: "top 80%" },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handmadeCount = useCountUp(100, 1.5, statsVisible);
  const limitedCount = useCountUp(50, 1.5, statsVisible);
  const piecesCount = useCountUp(300, 1.8, statsVisible);

  return (
    <section id="about" ref={sectionRef} className="py-32 px-6 relative overflow-hidden bg-[#F0EAD6]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_0%_50%,rgba(155,93,78,0.06)_0%,transparent_65%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-start">

        {/* Left */}
        <div ref={leftRef} className="opacity-0">
          <p className="text-xs text-[#9B5D4E] tracking-[0.5em] uppercase mb-5">— Our Story</p>
          <h2 className="font-['Cormorant_Garamond'] text-[clamp(2.5rem,5vw,5rem)] font-light text-[#1A1916] leading-tight mb-8">
            Made by Hand,<br />
            <span className="italic text-[#9B5D4E]">Sold with Heart</span>
          </h2>
          <p className="text-[#6B6050] leading-relaxed mb-5 text-[15px]">
            Concrete Craft was born from a love of texture, craft, and the quiet beauty of handmade things.
            Every piece starts as raw gypsum — mixed, poured, and shaped by hand.
          </p>
          <p className="text-[#6B6050] leading-relaxed mb-12 text-[15px]">
            We keep collections small and intentional. No mass production. Just limited, careful work
            we're proud to send to your home.
          </p>

          <div ref={statsRef} className="grid grid-cols-3 gap-4">
            {[
              { val: handmadeCount, suffix: "%", label: "Handmade" },
              { val: limitedCount, suffix: "+", label: "Designs" },
              { val: piecesCount, suffix: "+", label: "Pieces Sold" },
            ].map(({ val, suffix, label }) => (
              <div key={label} className="rounded-2xl p-5 text-center border border-[#1A1916]/10 bg-white/50 hover:border-[#9B5D4E]/30 hover:bg-white/70 transition-all duration-300">
                <p className="font-['Cormorant_Garamond'] text-3xl font-semibold text-[#9B5D4E]">
                  {val}{suffix}
                </p>
                <p className="text-xs text-[#6B6050] mt-1 tracking-wide">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: process */}
        <div ref={rightRef} className="opacity-0 relative">
          <div className="absolute left-4.75 top-6 bottom-6 w-px bg-linear-to-b from-[#9B5D4E]/40 via-[#9A7228]/25 to-transparent about-line" />

          <div className="space-y-0">
            {steps.map((item, i) => (
              <div
                key={item.step}
                ref={(el) => { stepsRef.current[i] = el; }}
                className="opacity-0 flex gap-6 items-start py-8 border-b border-[#1A1916]/8 last:border-0 group hover:pl-2 transition-all duration-300"
              >
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full border border-[#9B5D4E]/25 flex items-center justify-center group-hover:border-[#9B5D4E]/60 group-hover:bg-[#9B5D4E]/6 transition-all duration-300">
                    <span className="font-['Cormorant_Garamond'] text-sm text-[#9B5D4E]/50 group-hover:text-[#9B5D4E] transition-colors duration-300">
                      {i + 1}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1A1916] mb-2 group-hover:text-[#9B5D4E] transition-colors duration-300">
                    {item.title}
                  </p>
                  <p className="text-sm text-[#6B6050] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl p-6 border border-[#9B5D4E]/15 bg-white/40 hover:bg-white/60 transition-colors duration-300">
            <p className="font-['Cormorant_Garamond'] text-lg text-[#1A1916] italic mb-2">
              "Every piece is unique — no two are exactly alike."
            </p>
            <p className="text-xs text-[#9B5D4E] tracking-widest uppercase">— Concrete Craft</p>
          </div>
        </div>
      </div>
    </section>
  );
}
