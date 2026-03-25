import { NextRequest, NextResponse } from "next/server"
import { isAuthEnabled, verifySessionToken, COOKIE_NAME } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  if (!isAuthEnabled()) {
    return NextResponse.next()
  }

  const { pathname } = request.nextUrl

  // Allow auth endpoints without a session
  if (pathname === "/login" || pathname.startsWith("/api/auth/")) {
    const sessionToken = request.cookies.get(COOKIE_NAME)?.value
    // If already authenticated and visiting /login, redirect to dashboard
    if (pathname === "/login" && sessionToken && (await verifySessionToken(sessionToken))) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    return NextResponse.next()
  }

  // Validate session cookie
  const sessionToken = request.cookies.get(COOKIE_NAME)?.value
  if (sessionToken && (await verifySessionToken(sessionToken))) {
    return NextResponse.next()
  }

  // No valid session — block access
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.redirect(new URL("/login", request.url))
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt).*)",
  ],
}
