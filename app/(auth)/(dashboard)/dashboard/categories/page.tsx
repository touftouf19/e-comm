import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import CategoriesClient from "@/components/categories/CategoriesClient"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

export const dynamic = "force-dynamic"

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ storeId?: string }>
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

  const categories = await prisma.category.findMany({
    where: {
      store: { tenantId: session.user.tenantId },
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    include: { store: true, _count: { select: { products: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  return (
    <CategoriesClient
      currentStoreId={currentStore.id}
      role={role}
      stores={stores}
      categories={categories.map((c: any) => ({
        id: String(c.id),
        name: c.name,
        slug: c.slug,
        image: c.image,
        isActive: Boolean(c.isActive),
        productsCount: c._count?.products ?? 0,
        createdAt: c.createdAt,
        storeId: String(c.storeId ?? c.store?.id ?? ""),
        storeName: c.store?.name ?? "Boutique",
      }))}
    />
  )
}
