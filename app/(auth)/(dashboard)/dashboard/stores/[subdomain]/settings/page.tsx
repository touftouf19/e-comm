import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import StoreSettingsClient from "@/components/stores/StoreSettingsClient"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

export default async function StoreSettingsPage({
  params,
}: {
  params: Promise<{ subdomain: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) {
    return <div className="p-6">Unauthorized</div>
  }
  if (session.user.role === "TENANT_USER") {
    return <div className="p-6">Forbidden</div>
  }

  const { subdomain } = await params

  const role = session.user.role as UserRole
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)

  const store = await prisma.store.findFirst({
    where: {
      subdomain,
      tenantId: session.user.tenantId,
      ...(role === "TENANT_USER" ? { id: { in: allowedStoreIds } } : {}),
    },
    select: {
      id: true,
      name: true,
      subdomain: true,
      description: true,
      logo: true,
      favicon: true,
      primaryColor: true,
      secondaryColor: true,
      accentColor: true,
      currency: true,
      taxRate: true,
      metaTitle: true,
      metaDescription: true,
      fontFamily: true,
      isActive: true,
    },
  })

  if (!store) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Parametres boutique</h1>
        <p className="mt-2 text-slate-500">{store.name}</p>
      </div>
      <StoreSettingsClient store={store} />
    </div>
  )
}
