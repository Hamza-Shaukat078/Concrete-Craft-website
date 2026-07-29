"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCartStore } from "@/store/cartStore";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Footer from "@/components/layout/Footer";

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

interface FormData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  notes: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCartStore();
  const [form, setForm] = useState<FormData>({
    customerName: "", customerEmail: "", customerPhone: "",
    address: "", city: "", notes: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Partial<FormData> = {};
    if (!form.customerName.trim()) e.customerName = "Name is required";
    if (!form.customerEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.customerEmail = "Valid email required";
    if (!form.customerPhone.trim()) e.customerPhone = "Phone is required";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.city.trim()) e.city = "City is required";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity, priceAtTime: i.price })),
          totalAmount: total(),
        }),
      });

      if (!res.ok) throw new Error("Order failed");
      const data = await res.json();
      clearCart();
      router.push(`/order-confirmation?id=${data.orderId}`);
    } catch {
      setLoading(false);
      alert("Something went wrong. Please try again.");
    }
  };

  if (items.length === 0) {
    return (
      <main className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#9a9288] mb-4">Your cart is empty.</p>
          <Button onClick={() => router.push("/products")}>Browse Products</Button>
        </div>
      </main>
    );
  }

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  return (
    <main className="min-h-screen pt-24">
      <div className="max-w-6xl mx-auto px-6 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <p className="text-sm text-[#c9796a] tracking-[0.3em] uppercase mb-4">Final Step</p>
          <h1 className="font-['Cormorant_Garamond'] text-5xl font-light text-[#f5f0e8]">Checkout</h1>
        </motion.div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input label="Full Name" placeholder="Your full name" value={form.customerName}
                onChange={set("customerName")} error={errors.customerName} />
              <Input label="Email" type="email" placeholder="you@email.com" value={form.customerEmail}
                onChange={set("customerEmail")} error={errors.customerEmail} />
            </div>
            <Input label="Phone" placeholder="+92 300 0000000" value={form.customerPhone}
              onChange={set("customerPhone")} error={errors.customerPhone} />
            <Textarea label="Street Address" placeholder="House/flat, street, area" value={form.address}
              onChange={set("address")} error={errors.address} rows={3} />
            <Input label="City" placeholder="Lahore, Karachi, Islamabad..." value={form.city}
              onChange={set("city")} error={errors.city} />
            <Textarea label="Order Notes (Optional)" placeholder="Any special instructions?"
              value={form.notes} onChange={set("notes")} rows={3} />
          </div>

          <div className="lg:col-span-1">
            <div className="glass rounded-2xl p-6 space-y-4 sticky top-28">
              <h2 className="font-['Cormorant_Garamond'] text-2xl font-light text-[#f5f0e8]">Order Summary</h2>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 items-center">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#f5f0e8] truncate">{item.name}</p>
                      <p className="text-xs text-[#9a9288]">× {item.quantity}</p>
                    </div>
                    <span className="text-sm text-[#c9796a] font-medium flex-shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/8 pt-4 flex justify-between font-semibold text-[#f5f0e8]">
                <span>Total</span>
                <span className="text-[#c9796a] text-xl">{formatPrice(total())}</span>
              </div>
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Place Order
              </Button>
              <p className="text-xs text-[#6a6258] text-center">
                We'll confirm on WhatsApp within 24 hours
              </p>
            </div>
          </div>
        </form>
      </div>
      <Footer />
    </main>
  );
}
