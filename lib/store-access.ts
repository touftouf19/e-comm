import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

type SessionUser = {
  id?: string | null
  tenantId?: string | null
  role?: UserRole | string | null
}

export async function getAccessibleStoreIds(user: SessionUser) {
  if (!user?.tenantId) return []
  const role = user.role as UserRole | null
  if (role === "SUPER_ADMIN" || role === "TENANT_ADMIN") {
    const stores = await prisma.store.findMany({
      where: { tenantId: user.tenantId },
      select: { id: true },
    })
    return stores.map((s) => s.id)
  }

  if (role === "TENANT_USER" && user.id) {
    const access = await prisma.userStoreAccess.findMany({
      where: { userId: user.id },
      select: { storeId: true },
    })
    return access.map((a) => a.storeId)
  }

  return []
}
