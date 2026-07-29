"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useCartStore } from "@/store/cartStore";
import { getDiscountedPrice } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  price: number;
  discountPercent?: number;
  imageUrl: string;
  imagePosition?: string;
  stock: number;
  category: string;
  description?: string;
}

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem, openCart } = useCartStore();
  const outOfStock = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const hasDiscount = (product.discountPercent ?? 0) > 0;
  const finalPrice = hasDiscount ? getDiscountedPrice(product.price, product.discountPercent!) : product.price;

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: finalPrice,
      imageUrl: product.imageUrl,
      stock: product.stock,
    });
    openCart();
  };

  return (
    <motion.div
      whileHover={outOfStock ? {} : { y: -6, boxShadow: "0 20px 60px rgba(201,121,106,0.15)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`glass rounded-2xl overflow-hidden flex flex-col group ${outOfStock ? "opacity-60" : ""}`}
    >
      <Link href={`/products/${product.id}`} className="relative block overflow-hidden aspect-square bg-white/4">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          style={{ objectPosition: product.imagePosition || "center" }}
        />
        {outOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="danger" className="text-sm px-4 py-2">Sold Out</Badge>
          </div>
        )}
        {lowStock && !outOfStock && (
          <div className="absolute top-3 left-3">
            <Badge variant="warning">{product.stock} left</Badge>
          </div>
        )}
        {hasDiscount && !outOfStock && (
          <div className="absolute top-3 right-3">
            <Badge variant="danger">{product.discountPercent}% OFF</Badge>
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <Link href={`/products/${product.id}`}>
            <h3 className="font-medium text-[#1A1916] hover:text-[#c9796a] transition-colors truncate">
              {product.name}
            </h3>
          </Link>
          {hasDiscount ? (
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[#c9796a] font-semibold">{formatPrice(finalPrice)}</p>
              <p className="text-[#9a9288] text-sm line-through">{formatPrice(product.price)}</p>
            </div>
          ) : (
            <p className="text-[#c9796a] font-semibold mt-1">{formatPrice(product.price)}</p>
          )}
        </div>
        <Button
          onClick={handleAddToCart}
          disabled={outOfStock}
          size="sm"
          className="mt-auto"
          variant={outOfStock ? "ghost" : "primary"}
        >
          {outOfStock ? "Sold Out" : "Add to Cart"}
        </Button>
      </div>
    </motion.div>
  );
}
