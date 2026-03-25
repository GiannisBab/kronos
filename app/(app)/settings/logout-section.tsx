import { LogoutButton } from "./logout-button"

export function LogoutSection() {
  const isAuthEnabled =
    typeof process.env.AUTH_PASSWORD === "string" &&
    process.env.AUTH_PASSWORD.length > 0

  if (!isAuthEnabled) return null

  return <LogoutButton />
}
