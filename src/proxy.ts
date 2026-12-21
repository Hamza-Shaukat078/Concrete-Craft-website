import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { rateLimit, getClientIp } from "./lib/rateLimit";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // IP-level throttle on credential login: 10 attempts / IP / 15 min.
  if (req.method === "POST" && pathname === "/api/auth/callback/credentials") {
    if (await rateLimit(`login-ip:${getClientIp(req.headers)}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many login attempts. Try again in 15 minutes." },
        { status: 429 }
      );
    }
    return NextResponse.next();
  }

  // Admin UI: valid JWT required, otherwise redirect to login.
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    const loginUrl = new URL("/admin/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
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
