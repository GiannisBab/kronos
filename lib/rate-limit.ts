export function getClientIp(headers: Headers): string {
  const realIp = headers.get("x-real-ip")
  if (realIp) return realIp.trim()

  const forwardedFor = headers.get("x-forwarded-for")
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim()
    if (first) return first
  }

  return "unknown"
}

const WINDOW_MS = 60 * 1000 // 1 minute
const MAX_ATTEMPTS = 5

const attempts = new Map<string, { count: number; resetAt: number }>()

// Clean up expired entries periodically to prevent memory leaks
let lastCleanup = Date.now()
const CLEANUP_INTERVAL = 5 * 60 * 1000 // 5 minutes

function cleanup() {
  const now = Date.now()
  if (now - lastCleanup < CLEANUP_INTERVAL) return
  lastCleanup = now
  for (const [key, entry] of attempts) {
    if (now >= entry.resetAt) {
      attempts.delete(key)
    }
  }
}

export function checkRateLimit(ip: string): {
  allowed: boolean
  retryAfterSeconds: number
} {
  cleanup()

  const now = Date.now()
  const entry = attempts.get(ip)

  if (!entry || now >= entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  entry.count++

  if (entry.count > MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000)
    return { allowed: false, retryAfterSeconds }
  }

  return { allowed: true, retryAfterSeconds: 0 }
}
