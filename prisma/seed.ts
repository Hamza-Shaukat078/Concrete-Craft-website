import { PrismaClient, Category } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin credentials come from env — never hard-code a password.
  const adminEmail = process.env.ADMIN_LOGIN_EMAIL?.toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error("Set ADMIN_LOGIN_EMAIL and ADMIN_PASSWORD (min 12 chars) before seeding.");
  }
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: { email: adminEmail, passwordHash },
  });

  const products = [
    {
      name: "Classic Flower Vase",
      description:
        "A beautifully handcrafted gypsum flower vase with a smooth matte finish. Perfect for dried flowers and pampas grass arrangements.",
      price: 1800,
      category: Category.VASE,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/ecommerce/leather-bag-gray.jpg",
      stock: 5,
      featured: true,
    },
    {
      name: "Doughnut Vase",
      description:
        "A whimsical ring-shaped gypsum vase with a matte white finish. Unique conversation piece for any shelf or tabletop.",
      price: 2200,
      category: Category.VASE,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/ecommerce/analog-classic.jpg",
      stock: 3,
      featured: true,
    },
    {
      name: "Floral Keychain",
      description:
        "Delicate handmade gypsum keychain with floral detailing. Each piece is unique and painted by hand.",
      price: 350,
      category: Category.KEYCHAIN,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/ecommerce/accessories-bag.jpg",
      stock: 20,
      featured: false,
    },
    {
      name: "Heart Keychain Set",
      description:
        "A matching set of two heart-shaped gypsum keychains — perfect as a couple's gift or friendship keepsake.",
      price: 600,
      category: Category.KEYCHAIN,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/ecommerce/shoes.jpg",
      stock: 12,
      featured: true,
    },
    {
      name: "Boho Wall Hanging",
      description:
        "Handcrafted gypsum wall art with geometric patterns and earthy tones. Adds texture and warmth to any wall.",
      price: 2500,
      category: Category.WALL_HANGING,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/landscapes/architecture-signs.jpg",
      stock: 2,
      featured: true,
    },
    {
      name: "Sun & Moon Plaque",
      description:
        "A beautiful celestial-themed gypsum wall plaque. Hand-painted with gold accents on a matte white base.",
      price: 1500,
      category: Category.WALL_HANGING,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/landscapes/beach-boat.jpg",
      stock: 4,
      featured: false,
    },
    {
      name: "Pillar Candle Holder",
      description:
        "Elegant gypsum pillar candle holder with a smooth, polished finish. Creates a warm ambient glow.",
      price: 1200,
      category: Category.CANDLE_HOLDER,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/landscapes/girl-urban-view.jpg",
      stock: 8,
      featured: false,
    },
    {
      name: "Tealight Trio Set",
      description:
        "Set of three small gypsum tealight holders with decorative pressed flower patterns. Great as a gift set.",
      price: 950,
      category: Category.CANDLE_HOLDER,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/samples/people/jazz.jpg",
      stock: 6,
      featured: false,
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
