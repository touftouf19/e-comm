import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import NewProductClient from "@/components/products/NewProductClient"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

export const dynamic = "force-dynamic"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolved = await params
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

  const product = await prisma.product.findFirst({
    where: {
      id: resolved.id,
      store: {
        tenantId: session.user.tenantId,
      },
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    include: { store: true, variants: true, offers: true, colors: true },
  })

  if (!product) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
        Produit introuvable.
      </div>
    )
  }

  const stores = await prisma.store.findMany({
    where: {
      tenantId: session.user.tenantId,
      ...(role === "TENANT_USER" ? { id: { in: allowedStoreIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true },
  })

  const categories = await prisma.category.findMany({
    where: { storeId: product.storeId },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, storeId: true },
  })

  return (
    <NewProductClient
      stores={stores}
      categories={categories}
      initialProduct={{
        id: String(product.id),
        storeId: String(product.storeId),
        categoryId: product.categoryId,
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: Number(product.price),
        comparePrice: product.comparePrice,
        costPrice: product.costPrice,
        quantity: Number(product.quantity ?? 0),
        status: product.status,
        featuredImage: product.featuredImage,
        images: product.images ?? [],
        trackInventory: product.trackInventory,
        trackInventoryByVariants: product.trackInventoryByVariants,
        lowStockAlert: product.lowStockAlert,
        variants: product.variants?.map((v) => ({
          id: v.id,
          name: v.name,
          sku: v.sku ?? "",
          price: v.price ?? undefined,
          quantity: v.quantity ?? 0,
          image: v.image ?? "",
        })) ?? [],
        offers: product.offers?.map((o) => ({
          id: o.id,
          name: o.name,
          quantity: o.quantity,
          price: o.price,
          isBest: o.isBest,
          freeShipping: o.freeShipping,
        })) ?? [],
        colors: product.colors?.map((c) => ({
          id: c.id,
          name: c.name,
          hex: c.hex,
          imageUrl: c.imageUrl ?? "",
        })) ?? [],
      }}
    />
  )
}
