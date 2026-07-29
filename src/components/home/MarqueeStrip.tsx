"use client";

const items = [
  "Handcrafted Gypsum",
  "Made in Pakistan",
  "Limited Edition",
  "Donut Vases",
  "Ribbed Planters",
  "Candle Jars",
  "Bag Charms",
  "Gift Sets",
  "One of a Kind",
];

export default function MarqueeStrip() {
  const repeated = [...items, ...items, ...items];

  return (
    <div className="relative py-5 overflow-hidden border-y border-[#1A1916]/8 bg-[#1A1916]">
      <div className="flex gap-12 animate-marquee whitespace-nowrap">
        {repeated.map((item, i) => (
          <span key={i} className="flex items-center gap-12 shrink-0">
            <span className="font-['Cormorant_Garamond'] text-base font-light text-[#F0EAD6]/55 tracking-[0.25em] uppercase hover:text-[#9B5D4E]/90 transition-colors duration-300 cursor-default">
              {item}
            </span>
            <span className="w-1 h-1 rounded-full bg-[#9B5D4E]/50 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
