import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

// --- Brute-force lockout ---
interface LockEntry { count: number; lockedUntil: number }
const loginAttempts = new Map<string, LockEntry>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function isLockedOut(email: string): boolean {
  const e = loginAttempts.get(email);
  if (!e) return false;
  if (e.lockedUntil && Date.now() < e.lockedUntil) return true;
  if (e.lockedUntil && Date.now() >= e.lockedUntil) loginAttempts.delete(email);
  return false;
}

function recordFailure(email: string): void {
  const e = loginAttempts.get(email) ?? { count: 0, lockedUntil: 0 };
  e.count++;
  if (e.count >= MAX_ATTEMPTS) {
    e.lockedUntil = Date.now() + LOCKOUT_MS;
    e.count = 0;
  }
  loginAttempts.set(email, e);
}

function clearAttempts(email: string): void {
  loginAttempts.delete(email);
}
// ---------------------------

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,

  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.toLowerCase().trim();

        if (isLockedOut(email)) return null; // silently block locked accounts

        const admin = await prisma.admin.findUnique({ where: { email } });

        if (!admin) {
          recordFailure(email);
          return null;
        }

        const isValid = await bcrypt.compare(credentials.password, admin.passwordHash);
        if (!isValid) {
          recordFailure(email);
          return null;
        }

        clearAttempts(email);
        return { id: admin.id, email: admin.email };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours
  },

  cookies: {
    sessionToken: {
      name: "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },

  pages: {
    signIn: "/admin/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
};
