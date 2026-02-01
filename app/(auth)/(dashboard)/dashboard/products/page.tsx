import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import ProductsClient from "@/components/products/ProductsClient"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

export const dynamic = "force-dynamic"

export default async function ProductsPage({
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
        <h1 className="text-2xl font-bold">Produits</h1>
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

  const products = await prisma.product.findMany({
    where: {
      store: {
        tenantId: session.user.tenantId,
      },
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    include: { store: true, offers: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  return (
    <ProductsClient
      currentStoreId={currentStore.id}
      role={role}
      stores={stores}
      products={products.map((p: any) => ({
        id: String(p.id),
        name: p.name ?? p.title ?? "Produit",
        price: Number(p.price ?? 0),
        quantity: Number(p.quantity ?? 0),
        slug: p.slug,
        status: String(p.status ?? (p.isActive ? "PUBLISHED" : "DRAFT")),
        storeId: String(p.storeId ?? p.store?.id ?? ""),
        storeName: p.store?.name ?? "Boutique",
        storeSubdomain: p.store?.subdomain ?? null,
        createdAt: p.createdAt,
        featuredImage: p.featuredImage,
        imagesCount: p.images?.length ?? 0,
        offersCount: p.offers?.length ?? 0,
      }))}
    />
  )
}
