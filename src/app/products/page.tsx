import { Suspense } from "react";
import ProductsContent from "./ProductsContent";
import Footer from "@/components/layout/Footer";

export const metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <main className="min-h-screen pt-24">
      <div className="max-w-7xl mx-auto px-6 pb-12">
        <div className="mb-12">
          <p className="text-sm text-[#c9796a] tracking-[0.3em] uppercase mb-4">Collection</p>
          <h1 className="font-['Cormorant_Garamond'] text-5xl font-light text-[#1A1916]">
            All Products
          </h1>
        </div>
        <Suspense fallback={null}>
          <ProductsContent />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
