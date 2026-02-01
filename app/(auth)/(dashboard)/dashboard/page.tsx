import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"
import { ShoppingBag, Package, DollarSign, Store } from "lucide-react"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

type StoreData = { id: string; name: string; subdomain: string; isActive: boolean }
type OrderData = { id: string; orderNumber: string; customerName: string; wilaya?: { name: string } | null; createdAt: Date; total: number; orderStatus: string }

async function getDashboardStatsByStore(storeId: string) {
  const [products, orders, revenueAgg] = await Promise.all([
    prisma.product.count({ where: { storeId } }),
    prisma.order.count({ where: { storeId } }),
    prisma.order.aggregate({
      where: {
        storeId,
        orderStatus: { in: ["DELIVERED", "SHIPPED", "PROCESSING"] },
      },
      _sum: { total: true },
    }),
  ])

  return {
    products,
    orders,
    revenue: revenueAgg._sum.total || 0,
  }
}

async function getRecentOrdersByStore(storeId: string) {
  return prisma.order.findMany({
    where: { storeId },
    include: { wilaya: true, commune: true },
    orderBy: { createdAt: "desc" },
    take: 6,
  })
}

export default async function DashboardPage({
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

  // 1) load tenant stores for dropdown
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
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-2 text-slate-500">Aucun store. Crée ton premier store.</p>
        <Link className="mt-4 inline-block font-semibold underline" href="/dashboard/stores">
          Aller à Stores →
        </Link>
      </div>
    )
  }

  // 2) pick current store (staff can switch between allowed stores)
  const requestedStoreId = resolvedParams.storeId
  const forcedStoreId =
    role === "TENANT_USER"
      ? (requestedStoreId && allowedStoreIds.includes(requestedStoreId) ? requestedStoreId : allowedStoreIds[0])
      : requestedStoreId
  const currentStore =
    stores.find((s: StoreData) => s.id === forcedStoreId) ?? stores[0]

  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || "lvh.me:3000"
  const storeUrl =
    process.env.NODE_ENV === "development"
      ? `http://${currentStore.subdomain}.${mainDomain}`
      : `https://${currentStore.subdomain}.${mainDomain}`

  // 3) stats only for current store (like Flex screenshot)
  const stats = await getDashboardStatsByStore(currentStore.id)
  const recentOrders = await getRecentOrdersByStore(currentStore.id)

  return (
    <div className="space-y-6">
      {/* Top bar (store selector + active badge + view store) */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Bienvenue, {session.user.name} 👋
          </h1>
          <p className="mt-1 text-slate-500">Tableau de bord • {currentStore.name}</p>
        </div>

        {role !== "TENANT_USER" && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* store switcher via query param */}
            <form action="/dashboard" className="flex items-center gap-2">
              <select
                name="storeId"
                defaultValue={currentStore.id}
                className="rounded-xl border bg-white px-3 py-2 text-sm"
              >
                {stores.map((s: StoreData) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.subdomain})
                  </option>
                ))}
              </select>
              <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                Changer
              </button>
            </form>

            <a
              href={storeUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Voir la boutique →
            </a>
          </div>
        )}
      </div>

      {/* Red alert (like screenshot) */}
      <div className="rounded-2xl border border-red-200 bg-linear-to-r from-red-600 to-red-500 p-5 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-bold">Vous avez des commandes à traiter</p>
            <p className="text-sm opacity-90">Vérifiez vos commandes récentes.</p>
          </div>
          <Link
            href={`/dashboard/orders?storeId=${currentStore.id}`}
            className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-900"
          >
            Voir les commandes
          </Link>
        </div>
      </div>

      {role === "TENANT_USER" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-700">
          Accès staff: vous pouvez gérer uniquement les produits et commandes de vos stores autorisés.
        </div>
      )}

      {/* Overview cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card title="Produits" value={stats.products} Icon={Package} />
        <Card title="Commandes" value={stats.orders} Icon={ShoppingBag} />
        <Card title="Revenus" value={formatPrice(stats.revenue)} Icon={DollarSign} />
        <Card title="Store" value={currentStore.subdomain} Icon={Store} />
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Commandes récentes</h2>
          <Link
            href={`/dashboard/orders?storeId=${currentStore.id}`}
            className="text-sm font-semibold hover:underline"
          >
            Voir en détails →
          </Link>
        </div>

        <div className="p-5">
          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              <p>Aucune commande pour le moment</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((o: OrderData) => (
                <div
                  key={o.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 transition hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-slate-900">{o.orderNumber}</p>
                    <p className="text-sm text-slate-500">
                      {o.customerName} • {o.wilaya?.name ?? ""}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(o.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>

                  <div className="md:text-right space-y-1">
                    <p className="font-semibold text-slate-900">{formatPrice(o.total)}</p>
                    <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs bg-blue-50 text-blue-700 border-blue-200">
                      {String(o.orderStatus)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Card({
  title,
  value,
  Icon,
}: {
  title: string
  value: React.ReactNode
  Icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between p-5 pb-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <Icon className="h-5 w-5 text-slate-700" />
      </div>
      <div className="px-5 pb-5">
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <p className="mt-1 text-xs text-slate-500">—</p>
      </div>
    </div>
  )
}
