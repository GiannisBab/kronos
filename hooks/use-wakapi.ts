"use client"

import useSWR, { type SWRConfiguration } from "swr"

const fetcher = async <T>(url: string): Promise<T> => {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function useWakapi<T>(
  endpoint: string | null,
  config?: SWRConfiguration<T>
) {
  const url = endpoint ? `/api/wakapi${endpoint}` : null

  return useSWR<T>(url, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
    ...config,
  })
}
