import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ReviewsAdminClient from "./ReviewsAdminClient";

export const metadata = { title: "Manage Reviews" };

export default async function AdminReviewsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  const reviews = await prisma.review.findMany({ orderBy: { createdAt: "desc" } });
  return <ReviewsAdminClient reviews={reviews as any} />;
}
