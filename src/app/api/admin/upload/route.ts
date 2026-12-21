import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";

const MAX_MB = 4.5; // Vercel rejects larger request bodies anyway

// Detect the real type from file bytes — never trust client-supplied type or filename.
function sniffImage(b: Buffer): { mime: string; ext: string } | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: ".jpg" };
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { mime: "image/png", ext: ".png" };
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP")
    return { mime: "image/webp", ext: ".webp" };
  if (b.length > 6 && ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString())) return { mime: "image/gif", ext: ".gif" };
  return null;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let file: File | null;
  try {
    file = (await req.formData()).get("file") as File | null;
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }
  if (!file || typeof file === "string") return NextResponse.json({ error: "No file provided" }, { status: 400 });

  if (file.size > MAX_MB * 1024 * 1024)
    return NextResponse.json(
      { error: `File too large: ${(file.size / 1024 / 1024).toFixed(1)} MB (max ${MAX_MB} MB)` },
      { status: 400 }
    );

  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(buffer);
  if (!kind)
    return NextResponse.json(
      { error: "Only JPG, PNG, WEBP or GIF images allowed (HEIC/AVIF/SVG must be converted)" },
      { status: 400 }
    );

  try {
    // Cloudinary when configured (required on Vercel: its filesystem is read-only)
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
      const { v2: cloudinary } = await import("cloudinary");
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });

      const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "concrete-craft", resource_type: "image" }, (err, res) => {
            if (err || !res) reject(err ?? new Error("Upload failed"));
            else resolve(res as { secure_url: string });
          })
          .end(buffer);
      });
      return NextResponse.json({ url: result.secure_url });
    }

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Image storage is not configured" }, { status: 503 });
    }

    // Dev-only local fallback. Extension comes from the sniffed type, not the filename.
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const filename = `${crypto.randomUUID()}${kind.ext}`;
    await fs.writeFile(path.join(uploadsDir, filename), buffer);
    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (err) {
    console.error("Upload failed:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
