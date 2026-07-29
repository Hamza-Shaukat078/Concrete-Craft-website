"use client";

import { useRouter, useSearchParams } from "next/navigation";

const categories = [
  { label: "All", value: "" },
  { label: "Vases", value: "VASE" },
  { label: "Keychains", value: "KEYCHAIN" },
  { label: "Wall Hangings", value: "WALL_HANGING" },
  { label: "Candle Holders", value: "CANDLE_HOLDER" },
  { label: "Sets", value: "SET" },
  { label: "Other", value: "OTHER" },
];

export default function ProductFilter() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("category") ?? "";

  const setCategory = (value: string) => {
    const url = value ? `/products?category=${value}` : "/products";
    router.push(url, { scroll: false });
  };

  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => (
        <button
          key={cat.value}
          onClick={() => setCategory(cat.value)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
            current === cat.value
              ? "bg-[#c9796a] text-white"
              : "glass text-[#9a9288] hover:text-[#f5f0e8] hover:border-[#c9796a]/40"
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}
