import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import StaffsClient from "@/components/staffs/StaffsClient"

export const dynamic = "force-dynamic"

export default async function StaffsPage() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return <div className="p-6">Unauthorized</div>
  }
  if (!session.user.tenantId && session.user.role !== "SUPER_ADMIN") {
    return <div className="p-6">Unauthorized</div>
  }
  if (session.user.role === "TENANT_USER") {
    return <div className="p-6">Forbidden</div>
  }

  return (
    <StaffsClient
      role={session.user.role as string}
      tenantId={(session.user.tenantId as string) || ""}
    />
  )
}
