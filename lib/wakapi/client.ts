export type ProviderType = "wakapi" | "wakatime"

const API_KEY = process.env.WAKAPI_API_KEY ?? ""
const WAKAPI_BASE_URL = process.env.NEXT_PUBLIC_WAKAPI_URL ?? "https://wakapi.dev"
const WAKATIME_BASE_URL = "https://api.wakatime.com"

export function getProviderType(): ProviderType {
  const raw = (process.env.NEXT_PUBLIC_PROVIDER_TYPE ?? "wakapi").toLowerCase()
  return raw === "wakatime" ? "wakatime" : "wakapi"
}

export function getProviderLabel(): string {
  return getProviderType() === "wakatime" ? "WakaTime" : "Wakapi"
}

export function getUpstreamBaseUrl(): string {
  if (getProviderType() === "wakatime") {
    return `${WAKATIME_BASE_URL}/api/v1`
  }
  return `${WAKAPI_BASE_URL}/api/compat/wakatime/v1`
}

export function getDisplayUrl(): string {
  return getProviderType() === "wakatime" ? "https://wakatime.com" : WAKAPI_BASE_URL
}

export function getAuthHeader(): string {
  return `Basic ${Buffer.from(API_KEY).toString("base64")}`
}

const DATA_REVALIDATE_SECONDS = 60

export async function wakapiFetch<T>(endpoint: string): Promise<T> {
  if (!API_KEY) {
    throw new Error("WAKAPI_API_KEY is not configured")
  }

  const url = `${getUpstreamBaseUrl()}${endpoint}`

  const res = await fetch(url, {
    headers: {
      Authorization: getAuthHeader(),
      Accept: "application/json",
    },
    next: { revalidate: DATA_REVALIDATE_SECONDS },
  })

  if (!res.ok) {
    throw new Error(`${getProviderLabel()} API error: ${res.status} ${res.statusText}`)
  }

  return res.json() as Promise<T>
}
