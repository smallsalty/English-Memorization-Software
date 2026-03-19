import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_PREFIX = ["/learn", "/spelling", "/completed", "/notebook"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const needAuth = PROTECTED_PREFIX.some((prefix) => pathname.startsWith(prefix));
  if (!needAuth) {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (token) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/learn/:path*", "/spelling/:path*", "/completed/:path*", "/notebook/:path*"],
};
