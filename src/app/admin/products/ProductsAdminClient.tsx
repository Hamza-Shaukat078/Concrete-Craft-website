"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "next-auth/react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Input, Textarea } from "@/components/ui/Input";
import { getDiscountedPrice } from "@/lib/utils";

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

const CATEGORIES = ["VASE", "KEYCHAIN", "WALL_HANGING", "CANDLE_HOLDER", "SET", "OTHER"];

const CATEGORY_LABELS: Record<string, string> = {
  VASE: "Vase",
  KEYCHAIN: "Keychain",
  WALL_HANGING: "Wall Hanging",
  CANDLE_HOLDER: "Candle Holder",
  SET: "Set",
  OTHER: "Other",
};

// Placeholder images by category for quick local testing
const PLACEHOLDERS: Record<string, string> = {
  VASE: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&q=80",
  KEYCHAIN: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600&q=80",
  WALL_HANGING: "https://images.unsplash.com/photo-1581539250439-c96689b516dd?w=600&q=80",
  CANDLE_HOLDER: "https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=600&q=80",
  SET: "https://images.unsplash.com/photo-1602874801007-bd456d18ba39?w=600&q=80",
  OTHER: "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600&q=80",
};

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPercent: number;
  category: string;
  imageUrl: string;
  imagePosition: string;
  color: string | null;
  stock: number;
  featured: boolean;
}

type FormState = Omit<Product, "id"> & { id?: string };
type FormErrors = Partial<Record<keyof FormState, string>>;

const emptyForm: FormState = {
  name: "",
  description: "",
  price: 0,
  discountPercent: 0,
  category: "VASE",
  imageUrl: "",
  imagePosition: "center",
  color: "",
  stock: 0,
  featured: false,
};

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!form.name.trim()) errors.name = "Product name is required";
  if (!form.description.trim()) errors.description = "Description is required";
  if (!form.price || form.price <= 0) errors.price = "Enter a valid price";
  if (form.discountPercent < 0 || form.discountPercent > 100) errors.discountPercent = "Discount must be 0–100";
  if (form.stock < 0) errors.stock = "Stock cannot be negative";
  if (!form.imageUrl.trim()) errors.imageUrl = "Upload an image or paste a URL";
  return errors;
}

// Vercel rejects request bodies over ~4.5 MB, so large photos are shrunk in the browser.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

async function shrinkImage(file: File): Promise<File> {
  if (file.size <= MAX_UPLOAD_BYTES) return file;
  // Redrawing a GIF would drop its animation
  if (file.type === "image/gif") throw new Error("GIF is too large. Use one under 4 MB.");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  let blob = await toBlob("image/webp");
  // Browsers without WebP encoding return PNG instead
  if (blob?.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob || blob.size > MAX_UPLOAD_BYTES) throw new Error("Photo is too large. Use one under 4 MB.");

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type });
}

export default function ProductsAdminClient({ products: initial }: { products: Product[] }) {
  const [products, setProducts] = useState(initial);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addToast = (message: string, type: "success" | "error") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  };

  const openNew = () => {
    setForm(emptyForm);
    setErrors({});
    setPreviewUrl(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setForm({ ...product });
    setErrors({});
    setPreviewUrl(null);
    setModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Immediate local preview
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", await shrinkImage(file));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      // Platform errors (such as 413) are plain text, not JSON
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Upload failed (${res.status})`);
      setForm((f) => ({ ...f, imageUrl: data.url }));
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Upload failed", "error");
      setPreviewUrl(null);
    } finally {
      setUploading(false);
      // Reset input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const openDelete = (product: Product) => {
    setDeleteTarget(product);
    setDeleteModalOpen(true);
  };

  const handleSave = async () => {
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const isEdit = !!form.id;
      const url = isEdit ? `/api/admin/products/${form.id}` : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
          discountPercent: Number(form.discountPercent),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save");
      }

      const saved = await res.json();

      if (isEdit) {
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        addToast("Product updated successfully", "success");
      } else {
        setProducts((prev) => [saved, ...prev]);
        addToast("Product added successfully", "success");
      }
      setModalOpen(false);
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Something went wrong", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      addToast(`"${deleteTarget.name}" deleted`, "success");
      setDeleteModalOpen(false);
      setDeleteTarget(null);
    } catch {
      addToast("Failed to delete product", "error");
    } finally {
      setDeleting(false);
    }
  };

  const setField = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const val =
        e.target.type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : e.target.type === "number"
          ? Number(e.target.value)
          : e.target.value;
      setForm((f) => ({ ...f, [key]: val }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const usePlaceholder = () => {
    const url = PLACEHOLDERS[form.category] ?? PLACEHOLDERS.OTHER;
    setForm((f) => ({ ...f, imageUrl: url }));
    setErrors((prev) => ({ ...prev, imageUrl: undefined }));
  };

  const isValidImageUrl = /^(https?:\/\/[^\s/]+\.[^\s/]+|\/)\S*$/.test(form.imageUrl.trim());

  const parsePosition = (pos: string) => {
    if (!pos || pos === "center") return { x: 50, y: 50 };
    const [x, y] = pos.split(" ").map((p) => parseFloat(p));
    return { x: Number.isNaN(x) ? 50 : x, y: Number.isNaN(y) ? 50 : y };
  };
  const focalPoint = parsePosition(form.imagePosition);

  const handlePositionClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(100, Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    setForm((f) => ({ ...f, imagePosition: `${x}% ${y}%` }));
  };

  return (
    <main className="min-h-screen bg-[#F0EAD6]">
      {/* Toast notifications */}
      <div className="fixed top-20 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              className={`px-4 py-3 rounded-xl text-sm font-medium shadow-lg pointer-events-auto ${
                t.type === "success"
                  ? "bg-[#5A7050]/10 border border-[#5A7050]/25 text-[#5A7050]"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <div className="border-b border-[#1A1916]/8 bg-white/60 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
        <h1 className="font-['Cormorant_Garamond'] text-2xl font-light text-[#1A1916]">Products</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/admin/dashboard"
            className="text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-colors"
          >
            Dashboard
          </Link>
          <Button onClick={openNew} size="sm">
            + Add Product
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
          >
            Sign Out
          </Button>
        </div>
      </div>

      {/* Products table */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {products.length === 0 ? (
          <div className="bg-white border border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5 rounded-2xl p-16 text-center">
            <p className="text-[#6B6050] mb-6">No products yet.</p>
            <Button onClick={openNew}>+ Add Your First Product</Button>
          </div>
        ) : (
          <div className="bg-white border border-[#1A1916]/8 shadow-sm shadow-[#1A1916]/5 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#1A1916]/8 bg-[#1A1916]/3">
                    {["Image", "Name", "Category", "Price", "Discount", "Stock", "Featured", "Actions"].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-medium text-[#6B6050] uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A1916]/6">
                  {products.map((product) => (
                    <motion.tr
                      key={product.id}
                      layout
                      className="hover:bg-[#1A1916]/3 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#1A1916]/6 shrink-0">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                            style={{ objectPosition: product.imagePosition }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-[#1A1916] font-medium">
                          {product.name}
                          {product.color && (
                            <span className="ml-2 text-xs text-[#9B5D4E] font-normal">({product.color})</span>
                          )}
                        </p>
                        <p className="text-xs text-[#6B6050] mt-0.5 max-w-45 truncate">
                          {product.description}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge>{CATEGORY_LABELS[product.category] ?? product.category}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">
                        {product.discountPercent > 0 ? (
                          <div>
                            <p className="text-[#6B6050] text-xs line-through">{formatPrice(product.price)}</p>
                            <p className="text-[#9B5D4E]">
                              {formatPrice(getDiscountedPrice(product.price, product.discountPercent))}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[#9B5D4E]">{formatPrice(product.price)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {product.discountPercent > 0 ? (
                          <Badge variant="success">{product.discountPercent}% OFF</Badge>
                        ) : (
                          <span className="text-[#6B6050] text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            product.stock === 0
                              ? "danger"
                              : product.stock <= 5
                              ? "warning"
                              : "success"
                          }
                        >
                          {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {product.featured ? (
                          <Badge variant="info">Featured</Badge>
                        ) : (
                          <span className="text-[#6B6050] text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEdit(product)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => openDelete(product)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Product" : "Add New Product"}
        size="xl"
      >
        <div className="space-y-4">
          {/* Image upload */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-[#6B6050] font-medium">Product Image</label>
              <button
                type="button"
                onClick={usePlaceholder}
                className="text-xs text-[#9B5D4E] hover:underline cursor-pointer"
              >
                Use placeholder
              </button>
            </div>

            {/* Preview */}
            {(previewUrl || isValidImageUrl) && (
              <>
                <div
                  onClick={handlePositionClick}
                  className="relative w-full h-44 rounded-xl overflow-hidden bg-[#1A1916]/6 mb-1 cursor-crosshair"
                  title="Click to set the image focal point"
                >
                  <Image
                    src={previewUrl ?? form.imageUrl.trim()}
                    alt="Preview"
                    fill
                    className="object-cover"
                    style={{ objectPosition: form.imagePosition }}
                    unoptimized
                  />
                  <div
                    className="absolute w-4 h-4 rounded-full border-2 border-white bg-[#9B5D4E] shadow-md pointer-events-none -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${focalPoint.x}%`, top: `${focalPoint.y}%` }}
                  />
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 border-2 border-[#9B5D4E] border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs text-white">Uploading…</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs text-[#6B6050]">Click the image to set what stays in view (its focal point)</p>
                  {form.imagePosition !== "center" && (
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, imagePosition: "center" }))}
                      className="text-xs text-[#9B5D4E] hover:underline cursor-pointer"
                    >
                      Reset to center
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Upload from PC button */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#1A1916]/20 hover:border-[#9B5D4E]/60 hover:bg-[#9B5D4E]/6 text-sm text-[#6B6050] hover:text-[#9B5D4E] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                {uploading ? "Uploading…" : "Upload from PC"}
              </button>
            </div>

            {/* Manual URL fallback */}
            <Input
              placeholder="Or paste an image URL here"
              value={form.imageUrl}
              onChange={(e) => {
                setField("imageUrl")(e);
                setPreviewUrl(null);
              }}
              error={errors.imageUrl}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Product Name"
              placeholder="e.g. Classic Flower Vase"
              value={form.name}
              onChange={setField("name")}
              error={errors.name}
            />
            <Input
              label="Colour"
              placeholder="e.g. Black, Pink"
              value={form.color ?? ""}
              onChange={setField("color")}
            />
          </div>
          <p className="text-xs text-[#6B6050] -mt-3">
            Use the exact same product name for each colour (e.g. two products both named &quot;Pookie set&quot;) —
            they&apos;ll automatically link as colour options on the storefront.
          </p>

          <Textarea
            label="Description"
            placeholder="Describe this handmade piece — materials, size, what makes it special..."
            value={form.description}
            onChange={setField("description")}
            error={errors.description}
            rows={3}
          />

          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Price (Rs.)"
              type="number"
              min="0"
              placeholder="1200"
              value={form.price || ""}
              onChange={setField("price")}
              error={errors.price}
            />
            <Input
              label="Discount (%)"
              type="number"
              min="0"
              max="100"
              placeholder="0"
              value={form.discountPercent || ""}
              onChange={setField("discountPercent")}
              error={errors.discountPercent}
            />
            <Input
              label="Stock (units)"
              type="number"
              min="0"
              placeholder="10"
              value={form.stock || ""}
              onChange={setField("stock")}
              error={errors.stock}
            />
          </div>

          {form.discountPercent > 0 && form.price > 0 && (
            <p className="text-xs text-[#6B6050] -mt-2">
              Customers will pay{" "}
              <span className="text-[#9B5D4E] font-semibold">
                {formatPrice(getDiscountedPrice(Number(form.price), Number(form.discountPercent)))}
              </span>{" "}
              <span className="line-through">{formatPrice(Number(form.price))}</span>
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-[#6B6050] font-medium">Category</label>
            <select
              value={form.category}
              onChange={setField("category")}
              className="w-full bg-white border border-[#1A1916]/12 rounded-xl px-4 py-3 text-[#1A1916] text-sm focus:outline-none focus:border-[#9B5D4E]/60 cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-[#1A1916]/4 transition-colors">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={setField("featured")}
              className="w-4 h-4 rounded accent-[#9B5D4E]"
            />
            <div>
              <span className="text-sm text-[#1A1916] font-medium">Feature on homepage</span>
              <p className="text-xs text-[#6B6050]">Shows in the &quot;Featured Pieces&quot; section</p>
            </div>
          </label>

          <div className="flex gap-3 pt-2 border-t border-[#1A1916]/8">
            <Button onClick={handleSave} loading={saving} className="flex-1" size="lg">
              {form.id ? "Save Changes" : "Add Product"}
            </Button>
            <Button variant="secondary" onClick={() => setModalOpen(false)} size="lg">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Product"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-[#6B6050] text-sm leading-relaxed">
            Are you sure you want to delete{" "}
            <span className="text-[#1A1916] font-medium">&quot;{deleteTarget?.name}&quot;</span>?
            This cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button variant="danger" onClick={handleDelete} loading={deleting} className="flex-1">
              Yes, Delete
            </Button>
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)} className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
