import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import NewCategoryClient from "@/components/categories/NewCategoryClient"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

export const dynamic = "force-dynamic"

export default async function CategoryAddPage({
  searchParams,
}: {
  searchParams: Promise<{ storeId?: string; categoryId?: string }>
}) {
  const resolvedParams = await searchParams
  const session = await getServerSession(authOptions)

  if (!session?.user?.tenantId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
        Erreur: Tenant non trouvé
      </div>
    )
  }

  const role = session.user.role as UserRole
  if (role === "TENANT_USER") {
    return <div className="p-6">Forbidden</div>
  }
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)

  const stores = await prisma.store.findMany({
    where: {
      tenantId: session.user.tenantId,
      ...(role === "TENANT_USER" ? { id: { in: allowedStoreIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true },
  })

  if (stores.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Catégories</h1>
        <p className="mt-2 text-slate-500">Aucun store. Crée ton premier store.</p>
      </div>
    )
  }

  const requestedStoreId = resolvedParams.storeId
  const forcedStoreId =
    role === "TENANT_USER"
      ? (requestedStoreId && allowedStoreIds.includes(requestedStoreId) ? requestedStoreId : allowedStoreIds[0])
      : requestedStoreId
  const currentStore = stores.find((s) => s.id === forcedStoreId) ?? stores[0]

  let initialCategory = null
  if (resolvedParams.categoryId) {
    const found = await prisma.category.findFirst({
      where: { id: resolvedParams.categoryId, store: { tenantId: session.user.tenantId } },
      select: { id: true, name: true, slug: true, image: true, isActive: true, storeId: true },
    })
    if (found) {
      if (role === "TENANT_USER" && !allowedStoreIds.includes(found.storeId)) {
        initialCategory = null
      } else {
        initialCategory = {
          id: String(found.id),
          name: found.name,
          slug: found.slug,
          image: found.image,
          isActive: Boolean(found.isActive),
          storeId: found.storeId,
        }
      }
    }
  }

  return (
    <NewCategoryClient
      stores={stores}
      currentStoreId={currentStore.id}
      initialCategory={initialCategory}
    />
  )
}
