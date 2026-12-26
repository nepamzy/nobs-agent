import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { isPortalPath } from "@/lib/portal-path";
import { teamCookie } from "@/lib/team-device";

// Runs before a page is served, and only for the addresses at the bottom of
// this file. Every other page comes straight from the cache, which is much
// faster. It reads the signed session cookie and never the database, so the
// pages behind it check who is signed in once more themselves.
const { auth } = NextAuth(authConfig);

const REFERRAL_DAYS = 30;

export default auth((req) => {
  const { pathname, search, searchParams } = req.nextUrl;
  const role = req.auth?.user?.role;

  let response = NextResponse.next();
  if (isPortalPath(pathname)) {
    const mayOpen =
      pathname.startsWith("/dashboard") ||
      (pathname.startsWith("/admin") && (role === "ADMIN" || role === "STAFF")) ||
      (pathname.startsWith("/partner") && role === "REFERRER");
    if (!req.auth) {
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname + search);
      response = NextResponse.redirect(login);
    } else if (!mayOpen) {
      response = NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  // So our own visits to the website are not counted from here on.
  if (role === "ADMIN" || role === "STAFF") response.cookies.set(teamCookie);

  // Someone who opened a partner's link and signs up some days later still
  // counts for that partner. Read in src/app/signup/actions.ts.
  const code = searchParams.get("ref");
  if (code && /^[\w-]{1,60}$/.test(code)) {
    response.cookies.set("nobs_ref", code, {
      maxAge: REFERRAL_DAYS * 24 * 60 * 60,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  return response;
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/partner/:path*",
    { source: "/((?!api|_next).*)", has: [{ type: "query", key: "ref" }] },
  ],
};
