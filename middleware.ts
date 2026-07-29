import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { rateLimit } from "./lib/rateLimit";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // IP-level rate limit on credential login — fires before NextAuth processes the request.
  // 10 attempts per IP per 15 minutes covers both per-email and credential-stuffing attacks.
  if (req.method === "POST" && pathname === "/api/auth/callback/credentials") {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
      req.headers.get("x-real-ip") ??
      "unknown";

    if (rateLimit(`login-ip:${ip}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many login attempts from this IP. Try again in 15 minutes." },
        { status: 429 }
      );
    }

    return NextResponse.next();
  }

  // Protect all admin UI routes — redirect to login if no valid JWT.
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    const loginUrl = new URL("/admin/login", req.url);
    loginUrl.searchParams.set("callbackUrl", req.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/admin/orders/:path*",
    "/admin/products/:path*",
    "/admin/reviews/:path*",
    "/api/auth/callback/credentials",
  ],
};
