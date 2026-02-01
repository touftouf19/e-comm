// app/(auth)/(dashboard)/dashboard/orders/page.tsx
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import OrdersClient from "@/components/orders/OrdersClient"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ storeId?: string; q?: string; status?: string }>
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

  // 1) Stores for switcher + “current store”
  const role = session.user.role as UserRole
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)
  const stores = await prisma.store.findMany({
    where: {
      tenantId: session.user.tenantId,
      ...(role === "TENANT_USER" ? { id: { in: allowedStoreIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, subdomain: true, isActive: true },
  })

  if (stores.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Commandes</h1>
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
  // 2) Orders (load all allowed stores for client-side filtering)
  const orders = await prisma.order.findMany({
    where: {
      store: { tenantId: session.user.tenantId },
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    include: {
      wilaya: true,
      commune: true,
      statusHistory: { orderBy: { createdAt: "desc" }, take: 10 },
      items: {
        select: { id: true, productId: true, name: true, image: true, quantity: true, price: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  return (
    <OrdersClient
      user={{ name: session.user.name || "User" }}
      stores={stores}
      currentStoreId={currentStore.id}
      orders={orders as any}
      counts={{}}
    />
  )
}
