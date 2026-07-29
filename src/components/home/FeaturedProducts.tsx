"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProductCardData } from "@/components/products/ProductCard";
import ProductSkeleton from "@/components/products/ProductSkeleton";
import MagneticCarousel from "@/components/ui/MagneticCarousel";
import { getDiscountedPrice } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

export default function FeaturedProducts() {
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?featured=true")
      .then((r) => r.json())
      .then((data) => { setProducts(data.slice(0, 8)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: headRef.current, start: "top 85%", toggleActions: "play none none none" },
        }
      );

      if (carouselRef.current && !loading) {
        gsap.fromTo(
          carouselRef.current,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
            scrollTrigger: { trigger: carouselRef.current, start: "top 82%", toggleActions: "play none none none" },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [loading]);

  return (
    <section ref={sectionRef} className="py-32 px-6 relative overflow-hidden bg-[#F0EAD6]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-[#9B5D4E]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        <div ref={headRef} className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 gap-4 opacity-0">
          <div>
            <p className="text-xs text-[#9B5D4E] tracking-[0.4em] uppercase mb-4">— Handpicked</p>
            <h2 className="font-['Cormorant_Garamond'] text-[clamp(2.5rem,5vw,4.5rem)] font-light text-[#1A1916] leading-tight">
              Featured<br />
              <span className="italic text-[#9B5D4E]">Pieces</span>
            </h2>
          </div>
          <Link
            href="/products"
            className="group flex items-center gap-3 text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-colors duration-300 tracking-widest uppercase"
          >
            View all
            <span className="w-8 h-px bg-current transition-all duration-300 group-hover:w-12" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        ) : (
          <div ref={carouselRef} className="opacity-0 flex justify-center overflow-x-auto py-6">
            <MagneticCarousel
              items={products.map((p) => {
                const hasDiscount = (p.discountPercent ?? 0) > 0;
                const finalPrice = hasDiscount ? getDiscountedPrice(p.price, p.discountPercent!) : p.price;
                return {
                  src: p.imageUrl,
                  title: p.name,
                  subtitle: formatPrice(finalPrice),
                  href: `/products/${p.id}`,
                };
              })}
              collapsedWidth={90}
              hoverWidth={170}
              collapsedHeight={340}
              hoverHeight={400}
              openSize={440}
              gap={14}
              influence={180}
            />
          </div>
        )}
      </div>
    </section>
  );
}
