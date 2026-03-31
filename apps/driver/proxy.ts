import { auth } from "@clutch/auth";
import { NextResponse } from "next/server";

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const isAuthPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/verify") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  // Not authenticated — redirect to login
  if (!req.auth && !isAuthPage) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.href);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated but email not verified — redirect to /verify (except if already on verify page)
  if (req.auth && !req.auth.user.emailVerified && !pathname.startsWith("/verify")) {
    const verifyUrl = req.nextUrl.clone();
    verifyUrl.pathname = "/verify";
    verifyUrl.searchParams.set("email", req.auth.user.email);
    return NextResponse.redirect(verifyUrl);
  }

  // Authenticated + verified but on auth pages — redirect to home
  if (req.auth && req.auth.user.emailVerified && isAuthPage) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|icon|manifest|apple-icon|.*\\.webp$|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)",
  ],
};
