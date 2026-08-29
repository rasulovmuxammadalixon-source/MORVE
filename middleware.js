import { NextResponse } from "next/server";

export function middleware(request) {
  const cookie = request.cookies.get("admin_auth");
  const authorized = cookie && cookie.value === process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

  if (!authorized) {
    if (request.nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin-login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/api/admin/:path*"],
};