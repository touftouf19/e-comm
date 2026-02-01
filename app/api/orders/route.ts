import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { createOrderForStore } from "@/lib/orders"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

const RESERVED_SUBDOMAINS = new Set(["www", "localhost", "app", "admin"])

function getSubdomainFromHost(host?: string | null) {
  if (!host) return null
  const noPort = host.split(":")[0]
  const parts = noPort.split(".")
  if (parts.length <= 1) return null
  const sub = parts[0]
  return RESERVED_SUBDOMAINS.has(sub) ? null : sub
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Public storefront order (no session)
    const publicSubdomain =
      body?.storeSubdomain || getSubdomainFromHost(req.headers.get("host"))

    if (publicSubdomain) {
      const {
        customerName,
        customerPhone,
        wilaya,
        commune,
        wilayaId,
        communeId,
        address,
        customerNotes,
        items,
        total,
      } = body

      const hasWilaya = Boolean(wilayaId || wilaya)
      const hasCommune = Boolean(communeId || commune)

      if (
        !customerName ||
        !customerPhone ||
        !hasWilaya ||
        !hasCommune ||
        !address ||
        !items ||
        !total
      ) {
        return NextResponse.json(
          { error: "جميع الحقول المطلوبة يجب ملؤها" },
          { status: 400 }
        )
      }

      const store = await prisma.store.findFirst({
        where: { subdomain: publicSubdomain, isActive: true },
        select: { id: true },
      })

      if (!store) {
        return NextResponse.json({ error: "المتجر غير موجود" }, { status: 404 })
      }

      const safeTotal = Number(total)
      if (!Number.isFinite(safeTotal) || safeTotal <= 0) {
        return NextResponse.json({ error: "المجموع غير صالح" }, { status: 400 })
      }

      if (!Array.isArray(items) || items.length === 0) {
        return NextResponse.json({ error: "يجب اختيار منتجات" }, { status: 400 })
      }

      const normalizedItems = items.map((item: any) => {
        const productId = item.productId || item.id
        const quantity = Number(item.quantity || 1)
        const price = Number(item.price || 0)
        return {
          productId,
          name: item.name || "",
          sku: item.sku || null,
          price,
          quantity,
          subtotal: price * quantity,
          image: item.image || null,
        }
      })

      if (normalizedItems.some((i) => !i.productId || !i.name || !Number.isFinite(i.price))) {
        return NextResponse.json({ error: "بيانات المنتجات غير صحيحة" }, { status: 400 })
      }

      let resolvedWilaya: { id: number } | null = null
      if (wilayaId) {
        const parsed = Number(wilayaId)
        if (Number.isFinite(parsed)) {
          resolvedWilaya = await prisma.wilaya.findUnique({
            where: { id: parsed },
            select: { id: true },
          })
        }
      }

      if (!resolvedWilaya && wilaya) {
        resolvedWilaya = await prisma.wilaya.findFirst({
          where: {
            OR: [{ name: wilaya }, { nameAr: wilaya }],
          },
          select: { id: true },
        })
      }
      if (!resolvedWilaya) {
        resolvedWilaya = await prisma.wilaya.findFirst({
          orderBy: { id: "asc" },
          select: { id: true },
        })
      }

      if (!resolvedWilaya) {
        resolvedWilaya = await prisma.wilaya.create({
          data: { code: "NA", name: "غير محدد", nameAr: "غير محدد" },
          select: { id: true },
        })
      }

      let resolvedCommune: { id: number } | null = null
      if (communeId) {
        const parsed = Number(communeId)
        if (Number.isFinite(parsed)) {
          resolvedCommune = await prisma.commune.findFirst({
            where: { id: parsed, wilayaId: resolvedWilaya.id },
            select: { id: true },
          })
        }
      }

      if (!resolvedCommune && commune) {
        resolvedCommune = await prisma.commune.findFirst({
          where: {
            wilayaId: resolvedWilaya.id,
            OR: [{ name: commune }, { nameAr: commune }],
          },
          select: { id: true },
        })
      }

      if (!resolvedCommune) {
        resolvedCommune = await prisma.commune.findFirst({
          where: { wilayaId: resolvedWilaya.id },
          orderBy: { id: "asc" },
          select: { id: true },
        })
      }

      if (!resolvedCommune) {
        resolvedCommune = await prisma.commune.create({
          data: {
            wilayaId: resolvedWilaya.id,
            code: "NA",
            name: "غير محدد",
            nameAr: "غير محدد",
          },
          select: { id: true },
        })
      }

      const order = await prisma.order.create({
        data: {
          storeId: store.id,
          customerName,
          customerPhone,
          wilayaId: resolvedWilaya.id,
          communeId: resolvedCommune.id,
          address,
          customerNotes: customerNotes || "",
          internalNotes: [
            `Customer wilaya: ${wilaya ?? ""}`,
            `Customer commune: ${commune ?? ""}`,
          ].join(" | "),
          orderNumber: `ORD-${Date.now()}`,
          orderStatus: "PENDING",
          total: safeTotal,
          subtotal: safeTotal,
          shippingCost: 0,
          tax: 0,
          discount: 0,
          items: {
            createMany: {
              data: normalizedItems,
            },
          },
        },
      })

      return NextResponse.json(
        { message: "تم إنشاء الطلب بنجاح", orderNumber: order.orderNumber },
        { status: 201 }
      )
    }

    // Dashboard create (requires session)
    const session = await getServerSession(authOptions)
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    }

    // block CUSTOMER from dashboard create
    const role = session.user.role as UserRole
    if (role === "CUSTOMER") {
      return NextResponse.json({ error: "Accès interdit" }, { status: 403 })
    }

    const { storeId, ...payload } = body || {}

    if (!storeId) return NextResponse.json({ error: "storeId requis" }, { status: 400 })

    const allowedStoreIds = await getAccessibleStoreIds(session.user as any)
    if (role === "TENANT_USER" && !allowedStoreIds.includes(storeId)) {
      return NextResponse.json({ error: "Store interdit" }, { status: 403 })
    }

    // ✅ IMPORTANT: verify store belongs to tenant
    const store = await prisma.store.findFirst({
      where: { id: storeId, tenantId: session.user.tenantId },
      select: { id: true },
    })

    if (!store) {
      return NextResponse.json({ error: "Store introuvable" }, { status: 404 })
    }

    // validations minimal
    if (!payload?.customerName?.trim()) return NextResponse.json({ error: "customerName requis" }, { status: 400 })
    if (!payload?.customerPhone?.trim()) return NextResponse.json({ error: "customerPhone requis" }, { status: 400 })
    if (!payload?.wilayaId) return NextResponse.json({ error: "wilayaId requis" }, { status: 400 })
    if (!payload?.communeId) return NextResponse.json({ error: "communeId requis" }, { status: 400 })
    if (!payload?.address?.trim()) return NextResponse.json({ error: "address requis" }, { status: 400 })
    if (!Array.isArray(payload?.items) || payload.items.length === 0) {
      return NextResponse.json({ error: "items requis" }, { status: 400 })
    }

    const created = await createOrderForStore(storeId, {
      ...payload,
      wilayaId: Number(payload.wilayaId),
      communeId: Number(payload.communeId),
    })

    return NextResponse.json({ data: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erreur serveur" }, { status: 500 })
  }
}
