import { NextRequest, NextResponse } from "next/server"
import {
  isAuthEnabled,
  verifyPassword,
  generateSessionToken,
  COOKIE_NAME,
} from "@/lib/auth"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

export async function POST(request: NextRequest) {
  if (!isAuthEnabled()) {
    return NextResponse.json(
      { error: "Authentication is not configured" },
      { status: 404 }
    )
  }

  const ip = getClientIp(request.headers)
  const { allowed, retryAfterSeconds } = checkRateLimit(ip)

  if (!allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${retryAfterSeconds}s.` },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSeconds) },
      }
    )
  }

  let body: { password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    )
  }

  const input = body.password ?? ""

  if (!(await verifyPassword(input))) {
    return NextResponse.json(
      { error: "Incorrect password" },
      { status: 401 }
    )
  }

  const token = await generateSessionToken()
  const response = NextResponse.json({ success: true })

  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })

  return response
}
