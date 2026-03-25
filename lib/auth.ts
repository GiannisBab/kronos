export const COOKIE_NAME = "kronos-session"

const SESSION_MAX_AGE_MS = 60 * 60 * 24 * 30 * 1000 // 30 days

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

let cachedKey: CryptoKey | null = null
let cachedKeyPassword: string | null = null

async function getSigningKey(): Promise<CryptoKey> {
  const password = process.env.AUTH_PASSWORD!
  if (cachedKey && cachedKeyPassword === password) return cachedKey
  cachedKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  )
  cachedKeyPassword = password
  return cachedKey
}

export function isAuthEnabled(): boolean {
  const password = process.env.AUTH_PASSWORD
  return typeof password === "string" && password.length > 0
}

export async function generateSessionToken(): Promise<string> {
  const nonce = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer)
  const expiresAt = Date.now() + SESSION_MAX_AGE_MS
  const payload = `${nonce}.${expiresAt}`
  const key = await getSigningKey()
  const sig = toHex(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)),
  )
  return `${payload}.${sig}`
}

export async function verifySessionToken(token: string): Promise<boolean> {
  const parts = token.split(".")
  if (parts.length !== 3) return false
  const [nonce, expiryStr, sig] = parts
  const expiry = Number(expiryStr)
  if (!expiry || Date.now() >= expiry) return false
  const payload = `${nonce}.${expiryStr}`
  const key = await getSigningKey()
  return crypto.subtle.verify(
    "HMAC",
    key,
    Uint8Array.from(fromHex(sig)),
    new TextEncoder().encode(payload),
  )
}

export async function verifyPassword(input: string): Promise<boolean> {
  const password = process.env.AUTH_PASSWORD!
  const encoder = new TextEncoder()
  const [inputHash, passwordHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
    crypto.subtle.digest("SHA-256", encoder.encode(password)),
  ])
  const a = new Uint8Array(inputHash)
  const b = new Uint8Array(passwordHash)
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a[i] ^ b[i]
  }
  return mismatch === 0
}
