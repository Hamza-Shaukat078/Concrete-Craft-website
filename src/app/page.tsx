import { prisma } from "@/lib/prisma";
import Hero from "@/components/home/Hero";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import CategoriesSection from "@/components/home/CategoriesSection";
import AboutSection from "@/components/home/AboutSection";
import MarqueeStrip from "@/components/home/MarqueeStrip";
import ReviewsSection from "@/components/home/ReviewsSection";
import Footer from "@/components/layout/Footer";

export default async function HomePage() {
  let reviews: Awaited<ReturnType<typeof prisma.review.findMany>> = [];
  try {
    reviews = await prisma.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    });
  } catch {
    // DB unavailable in local dev — page still renders
  }

  return (
    <main>
      <Hero />
      <MarqueeStrip />
      <FeaturedProducts />
      <CategoriesSection />
      <AboutSection />
      <ReviewsSection initial={reviews as any} />
      <Footer />
    </main>
  );
}
