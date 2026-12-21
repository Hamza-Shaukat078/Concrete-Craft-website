import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { cleanNum, cleanStr } from "@/lib/validate";

export async function GET() {
  const reviews = await prisma.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json(reviews);
}

export async function POST(req: NextRequest) {
  // 3 submissions / IP / 10 minutes
  if (await rateLimit(`review:${getClientIp(req.headers)}`, 3, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = cleanStr(body.name, 1, 100);
  const comment = cleanStr(body.comment, 1, 500);
  const rating = cleanNum(body.rating, 1, 5, true);

  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  if (!comment) return NextResponse.json({ error: "Review is required" }, { status: 400 });
  if (rating === null) return NextResponse.json({ error: "Rating must be 1–5" }, { status: 400 });

  try {
    // approved:false — new reviews appear only after admin approval (anti-spam)
    await prisma.review.create({ data: { name, rating, comment, approved: false } });
    return NextResponse.json({ ok: true, pending: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
