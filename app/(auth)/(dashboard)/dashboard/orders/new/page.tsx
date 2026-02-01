import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import NewOrderClient from "@/components/orders/NewOrderClient"
import Link from "next/link"

export default async function NewOrderPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.tenantId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
        Erreur: Tenant non trouvé
      </div>
    )
  }

  // ✅ stores du tenant
  const stores = await prisma.store.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, subdomain: true, isActive: true },
  })

  if (stores.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Nouvelle commande</h1>
        <p className="mt-2 text-slate-500">Aucun store. Crée ton premier store.</p>
        <Link className="mt-4 inline-block font-semibold underline" href="/dashboard/stores">
          Aller à Stores →
        </Link>
      </div>
    )
  }

  // ✅ produits du tenant (tous stores), le client filtrera par storeId
  const products = await prisma.product.findMany({
    where: { store: { tenantId: session.user.tenantId } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      price: true,
      storeId: true,
      status: true,
      quantity: true,
    },
  })

  // ✅ locations
  const wilayas = await prisma.wilaya.findMany({
    orderBy: { code: "asc" },
    select: { id: true, code: true, name: true, nameAr: true },
  })

  const communes = await prisma.commune.findMany({
    orderBy: [{ wilayaId: "asc" }, { name: "asc" }],
    select: { id: true, wilayaId: true, code: true, name: true, nameAr: true, postalCode: true },
  })

  return (
    <NewOrderClient
      stores={stores}
      products={products}
      wilayas={wilayas}
      communes={communes}
    />
  )
}
