import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { sanitizeText } from "@/lib/sanitize";

export async function GET() {
  const reviews = await prisma.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json(reviews);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";

  // 3 review submissions per IP per 10 minutes
  if (rateLimit(`review:${ip}`, 3, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });
  }

  const body = await req.json();
  const name = sanitizeText(body.name ?? "", 100);
  const comment = sanitizeText(body.comment ?? "", 500);
  const rating = Number(body.rating);

  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  if (!comment) return NextResponse.json({ error: "Review is required" }, { status: 400 });
  if (!rating || rating < 1 || rating > 5)
    return NextResponse.json({ error: "Rating must be 1–5" }, { status: 400 });

  const review = await prisma.review.create({
    data: { name, rating, comment },
  });
  return NextResponse.json(review, { status: 201 });
}
