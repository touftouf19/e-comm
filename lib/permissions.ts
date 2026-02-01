import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth/login")
  return session
}

export async function requireSuperAdmin() {
  const session = await requireAuth()
  const role = (session.user as any).role
  if (role !== "SUPER_ADMIN") redirect("/auth/login")
  return session
}
