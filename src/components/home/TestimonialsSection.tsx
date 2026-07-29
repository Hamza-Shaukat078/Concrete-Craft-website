"use client";

import { motion, PanInfo } from "framer-motion";
import { useRef, useState } from "react";

const testimonials = [
  {
    id: 1,
    name: "Aiza Malik — @aizaathome",
    text: "The doughnut vase is even more beautiful in person. I've gotten so many compliments since I put it on my shelf. Worth every rupee!",
  },
  {
    id: 5,
    name: "Zara Ahmed — @zara.decor",
    text: "I ordered two sets of keychains as gifts and they arrived perfectly packed. The quality is amazing for handmade pieces. Will definitely reorder.",
  },
  {
    id: 9,
    name: "Sana Rauf — @sana.interiors",
    text: "The boho wall hanging is my favourite purchase this year. The texture and the detail — I can't believe this is gypsum. Absolutely stunning.",
  },
];

type Position = "front" | "middle" | "back";

interface CardProps {
  handleShuffle: () => void;
  testimonial: string;
  author: string;
  id: number;
  position: Position;
}

function TestimonialCard({ handleShuffle, testimonial, author, id, position }: CardProps) {
  const startX = useRef(0);
  const isFront = position === "front";

  return (
    <motion.div
      style={{
        zIndex: position === "front" ? 2 : position === "middle" ? 1 : 0,
      }}
      animate={{
        rotate: position === "front" ? "-6deg" : position === "middle" ? "0deg" : "6deg",
        x: position === "front" ? "0%" : position === "middle" ? "33%" : "66%",
      }}
      drag={isFront}
      dragElastic={0.35}
      dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
      onDragStart={(_e, info: PanInfo) => {
        startX.current = info.point.x;
      }}
      onDragEnd={(_e, info: PanInfo) => {
        if (startX.current - info.point.x > 150) handleShuffle();
        startX.current = 0;
      }}
      transition={{ duration: 0.35 }}
      className={`absolute left-0 top-0 grid h-112.5 w-87.5 select-none place-content-center space-y-6 rounded-2xl border-2 border-slate-700 bg-slate-800/70 p-6 shadow-xl backdrop-blur-md ${
        isFront ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      <img
        src={`https://i.pravatar.cc/128?img=${id}`}
        alt={`Avatar of ${author}`}
        className="pointer-events-none mx-auto h-32 w-32 rounded-full border-2 border-slate-700 bg-slate-200 object-cover"
      />
      <span className="text-center text-lg italic text-slate-400">
        &ldquo;{testimonial}&rdquo;
      </span>
      <span className="text-center text-sm font-medium text-indigo-400">{author}</span>
    </motion.div>
  );
}

const POSITIONS: Position[] = ["front", "middle", "back"];

export default function TestimonialsSection() {
  const [cards, setCards] = useState(testimonials);

  const handleShuffle = () => {
    setCards((prev) => {
      const next = [...prev];
      next.push(next.shift()!);
      return next;
    });
  };

  return (
    <section className="py-24 px-6 bg-[#0d1117]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <p className="text-sm text-[#9B5D4E] tracking-[0.3em] uppercase mb-4 font-medium">
            Customer Love
          </p>
          <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl font-light text-[#f5f0e8]">
            What They Say
          </h2>
          <p className="mt-4 text-sm text-slate-500">Drag the card left to see more</p>
        </div>

        <div className="flex justify-center">
          <div className="relative h-112.5 w-87.5">
            {cards.map((card, index) => (
              <TestimonialCard
                key={card.id}
                handleShuffle={handleShuffle}
                testimonial={card.text}
                author={card.name}
                id={card.id}
                position={POSITIONS[index]}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
