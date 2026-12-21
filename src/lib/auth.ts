import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { rateLimit } from "./rateLimit";

// Compared against when the email is unknown, so response time doesn't reveal valid emails.
const DUMMY_HASH = "$2b$12$8e0SiVyN0NY5dKp8pLtF3ubROpO6xE/Tn2n.W68bi0E6hWExJ6Qk2";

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
        if (credentials.password.length > 200) return null; // bcrypt DoS guard

        const email = credentials.email.toLowerCase().trim();

        // Per-account throttle: 10 attempts / 15 min
        if (await rateLimit(`login-email:${email}`, 10, 15 * 60 * 1000)) return null;

        const admin = await prisma.admin.findUnique({ where: { email } });
        const valid = await bcrypt.compare(credentials.password, admin?.passwordHash ?? DUMMY_HASH);
        if (!admin || !valid) return null;

        return { id: admin.id, email: admin.email };
      },
    }),
  ],

  // Admin sessions expire after 8 hours (JWT + cookie). Cookie is httpOnly, SameSite=Lax,
  // and automatically Secure/__Secure- prefixed when NEXTAUTH_URL is https.
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  jwt: { maxAge: 8 * 60 * 60 },

  pages: { signIn: "/admin/login" },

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
