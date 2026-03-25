"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { isAuthEnabled, verifySessionToken, COOKIE_NAME } from "@/lib/auth"

export async function revalidateAll() {
  if (isAuthEnabled()) {
    const token = (await cookies()).get(COOKIE_NAME)?.value
    if (!token || !(await verifySessionToken(token))) {
      return
    }
  }

  revalidatePath("/", "layout")
}
