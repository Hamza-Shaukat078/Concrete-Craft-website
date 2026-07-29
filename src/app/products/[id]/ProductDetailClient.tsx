"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProductCard from "@/components/products/ProductCard";
import { getDiscountedPrice } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPercent: number;
  imageUrl: string;
  imagePosition: string;
  color: string | null;
  stock: number;
  category: string;
}

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

export default function ProductDetailClient({
  product,
  related,
  variants,
}: {
  product: Product;
  related: Product[];
  variants: Product[];
}) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem, openCart } = useCartStore();
  const outOfStock = product.stock === 0;
  const hasDiscount = product.discountPercent > 0;
  const finalPrice = hasDiscount ? getDiscountedPrice(product.price, product.discountPercent) : product.price;

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addItem({ id: product.id, name: product.name, price: finalPrice, imageUrl: product.imageUrl, stock: product.stock });
    }
    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative aspect-square rounded-3xl overflow-hidden glass"
        >
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            style={{ objectPosition: product.imagePosition || "center" }}
            priority
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-col justify-center"
        >
          <p className="text-sm text-[#c9796a] tracking-[0.2em] uppercase mb-3">
            {product.category.replace("_", " ")}
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl font-light text-[#1A1916] mb-4">
            {product.name}
          </h1>
          {hasDiscount ? (
            <div className="flex items-center gap-3 mb-6">
              <p className="text-3xl font-semibold text-[#c9796a]">{formatPrice(finalPrice)}</p>
              <p className="text-lg text-[#9a9288] line-through">{formatPrice(product.price)}</p>
              <Badge variant="danger">{product.discountPercent}% OFF</Badge>
            </div>
          ) : (
            <p className="text-3xl font-semibold text-[#c9796a] mb-6">{formatPrice(product.price)}</p>
          )}
          <p className="text-[#9a9288] leading-relaxed mb-8">{product.description}</p>

          <div className="mb-4">
            {outOfStock ? (
              <Badge variant="danger" className="text-sm">Out of Stock</Badge>
            ) : product.stock <= 5 ? (
              <Badge variant="warning">Only {product.stock} left</Badge>
            ) : (
              <Badge variant="success">In Stock</Badge>
            )}
          </div>

          {!outOfStock && (
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm text-[#9a9288]">Quantity</span>
              <div className="flex items-center gap-3 glass rounded-xl px-4 py-2">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="text-[#9a9288] hover:text-[#1A1916] transition-colors cursor-pointer text-lg"
                >
                  −
                </button>
                <span className="w-6 text-center font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="text-[#9a9288] hover:text-[#1A1916] transition-colors cursor-pointer text-lg"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <Button
            onClick={handleAdd}
            disabled={outOfStock}
            size="lg"
            className="w-full sm:w-auto"
          >
            {added ? "Added to Cart!" : outOfStock ? "Sold Out" : "Add to Cart"}
          </Button>

          {variants.length > 1 && (
            <div className="mt-6">
              <span className="text-sm text-[#9a9288] block mb-2">Colour</span>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <Link
                    key={v.id}
                    href={`/products/${v.id}`}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      v.id === product.id
                        ? "bg-[#c9796a] text-white"
                        : "glass text-[#9a9288] hover:text-[#1A1916] hover:border-[#c9796a]/40"
                    }`}
                  >
                    {v.color || v.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {related.length > 0 && (
        <div>
          <h2 className="font-['Cormorant_Garamond'] text-3xl font-light text-[#1A1916] mb-8">
            You might also like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
