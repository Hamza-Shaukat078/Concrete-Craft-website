/**
 * Sets the single admin login and removes every other admin (e.g. the old default account).
 * Usage:  ADMIN_LOGIN_EMAIL=... ADMIN_PASSWORD=... npm run set-admin
 * Runs against whatever DATABASE_URL points to (local or production).
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_LOGIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_LOGIN_EMAIL and ADMIN_PASSWORD (min 12 chars).");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.admin.upsert({ where: { email }, update: { passwordHash }, create: { email, passwordHash } });
  const removed = await prisma.admin.deleteMany({ where: { email: { not: email } } });
  console.log(`Admin set: ${email} (removed ${removed.count} other admin account(s))`);
}

main()
  .catch((e) => { console.error(e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
