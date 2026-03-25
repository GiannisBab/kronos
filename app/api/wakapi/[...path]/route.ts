import { NextRequest, NextResponse } from "next/server"
import { getUpstreamBaseUrl, getProviderLabel, getAuthHeader } from "@/lib/wakapi/client"

const ALLOWED_PATH_PREFIX = "/users/current"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  const endpoint = `/${path.join("/")}`

  if (!endpoint.startsWith(ALLOWED_PATH_PREFIX)) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    )
  }
  const searchParams = request.nextUrl.searchParams.toString()
  const url = `${getUpstreamBaseUrl()}${endpoint}${searchParams ? `?${searchParams}` : ""}`
  const provider = getProviderLabel()

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: getAuthHeader(),
        Accept: "application/json",
      },
      cache: "no-store",
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: `${provider} API error: ${res.status}` },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      { error: `Failed to fetch from ${provider}` },
      { status: 502 }
    )
  }
}
