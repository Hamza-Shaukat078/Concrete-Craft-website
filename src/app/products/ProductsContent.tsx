"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductGrid from "@/components/products/ProductGrid";
import ProductFilter from "@/components/products/ProductFilter";
import ProductSkeleton from "@/components/products/ProductSkeleton";
import { ProductCardData } from "@/components/products/ProductCard";

export default function ProductsContent() {
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = category ? `/api/products?category=${category}` : "/api/products";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category]);

  return (
    <>
      <div className="mb-8">
        <ProductFilter />
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <p className="text-[#9a9288] text-center py-20">No products found in this category.</p>
      ) : (
        <ProductGrid products={products} />
      )}
    </>
  );
}
