import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { slugify } from "@/lib/slug"
import { UserRole } from "@prisma/client"
import { getAccessibleStoreIds } from "@/lib/store-access"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)

  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const {
    storeId,
    categoryId,
    name,
    slug,
    description,
    price,
    comparePrice,
    costPrice,
    sku,
    barcode,
    trackInventory,
    trackInventoryByVariants,
    quantity,
    lowStockAlert,
    images,
    featuredImage,
    status,
    isFeatured,
    metaTitle,
    metaDescription,
    variants,
    offers,
    colors,
  } = body

  if (!storeId) return bad("storeId required")
  if (!name || String(name).trim().length < 2) return bad("name required")
  if (price === undefined || price === null || Number.isNaN(Number(price))) return bad("price required")

  const role = session.user.role as UserRole
  if (role === "TENANT_USER") return bad("Forbidden", 403)
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)

  const product = await prisma.product.findFirst({
    where: {
      id: params.id,
      store: { tenantId: session.user.tenantId },
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    select: { id: true },
  })
  if (!product) return bad("Product not found", 404)

  const store = await prisma.store.findFirst({
    where: {
      id: String(storeId),
      tenantId: session.user.tenantId,
      ...(role === "TENANT_USER" ? { id: { in: allowedStoreIds } } : {}),
    },
    select: { id: true },
  })
  if (!store) return bad("Store not found", 404)

  const finalSlug = slugify(String(slug || name))
  if (!finalSlug) return bad("Invalid slug")

  const imgs: string[] = Array.isArray(images) ? images.filter(Boolean).map(String) : []
  const variantData = Array.isArray(variants)
    ? variants
        .filter((v) => v && String(v.name || "").trim())
        .map((v) => ({
          name: String(v.name).trim(),
          sku: v.sku ? String(v.sku) : null,
          price: v.price != null && v.price !== "" ? Number(v.price) : null,
          quantity: v.quantity != null && v.quantity !== "" ? Number(v.quantity) : 0,
          image: v.image ? String(v.image) : null,
        }))
    : []
  const offerData = Array.isArray(offers)
    ? offers
        .filter((o) => o && String(o.name || "").trim())
        .map((o) => ({
          name: String(o.name).trim(),
          quantity: Number(o.quantity ?? 0),
          price: Number(o.price ?? 0),
          isBest: Boolean(o.isBest),
          freeShipping: Boolean(o.freeShipping),
        }))
    : []
  const colorData = Array.isArray(colors)
    ? colors
        .filter((c) => c && String(c.hex || "").trim())
        .map((c) => ({
          name: c.name ? String(c.name) : "",
          hex: String(c.hex).trim(),
          imageUrl: c.imageUrl ? String(c.imageUrl) : null,
        }))
    : []

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const base = await tx.product.update({
        where: { id: product.id },
        data: {
          storeId: String(storeId),
          categoryId: categoryId ? String(categoryId) : null,
          name: String(name).trim(),
          slug: finalSlug,
          description: description ? String(description) : null,
          price: Number(price),
          comparePrice: comparePrice != null ? Number(comparePrice) : null,
          costPrice: costPrice != null ? Number(costPrice) : null,
          sku: sku ? String(sku) : null,
          barcode: barcode ? String(barcode) : null,
          trackInventory: trackInventory === false ? false : true,
          trackInventoryByVariants: Boolean(trackInventoryByVariants),
          quantity: quantity != null ? Number(quantity) : 0,
          lowStockAlert: lowStockAlert != null ? Number(lowStockAlert) : null,
          images: imgs,
          featuredImage: featuredImage ? String(featuredImage) : null,
          status: status || "DRAFT",
          isFeatured: Boolean(isFeatured),
          metaTitle: metaTitle ? String(metaTitle) : null,
          metaDescription: metaDescription ? String(metaDescription) : null,
        },
      })

      await tx.productVariant.deleteMany({ where: { productId: product.id } })
      await tx.productOffer.deleteMany({ where: { productId: product.id } })
      await tx.productColor.deleteMany({ where: { productId: product.id } })

      if (variantData.length > 0) {
        await tx.productVariant.createMany({
          data: variantData.map((v) => ({ ...v, productId: product.id })),
        })
      }
      if (offerData.length > 0) {
        await tx.productOffer.createMany({
          data: offerData.map((o) => ({ ...o, productId: product.id })),
        })
      }
      if (colorData.length > 0) {
        await tx.productColor.createMany({
          data: colorData.map((c) => ({ ...c, productId: product.id })),
        })
      }

      return base
    })

    return NextResponse.json({ data: updated })
  } catch (e: any) {
    if (String(e?.code) === "P2002") return bad("Slug already exists in this store", 409)
    return bad("Failed to update product", 500)
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)

  const role = session.user.role as UserRole
  if (role === "TENANT_USER") return bad("Forbidden", 403)
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)

  const product = await prisma.product.findFirst({
    where: {
      id: params.id,
      store: { tenantId: session.user.tenantId },
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    select: { id: true },
  })
  if (!product) return bad("Product not found", 404)

  await prisma.product.delete({ where: { id: product.id } })
  return NextResponse.json({ ok: true })
}
