import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { OrderStatus, UserRole } from "@prisma/client"
import { getAccessibleStoreIds } from "@/lib/store-access"

type Body = {
  orderStatus?: OrderStatus
  notes?: string | null
  customerName?: string
  customerPhone?: string
  customerEmail?: string | null
  address?: string
  wilaya?: string
  commune?: string
  wilayaId?: number
  communeId?: number
  items?: {
    productId: string
    name: string
    price: number
    quantity: number
    image?: string | null
  }[]
  paymentMethod?: string | null
  paymentStatus?: string | null
  shippingProvider?: string | null
  trackingNumber?: string | null
  customerNotes?: string | null
  internalNotes?: string | null
  shippingCost?: number
  tax?: number
  discount?: number
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = (await req.json()) as Body

    // ✅ security: fetch order + store + tenant
    const order = await prisma.order.findUnique({
      where: { id },
      include: { store: true },
    })

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // ✅ access control:
    // - SUPER_ADMIN can update any order
    // - TENANT_ADMIN / TENANT_USER can update only orders of their tenant
    // - CUSTOMER blocked
    const role = session.user.role as UserRole
    if (role === "CUSTOMER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    if (role !== "SUPER_ADMIN") {
      if (!session.user.tenantId || order.store.tenantId !== session.user.tenantId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
      if (role === "TENANT_USER") {
        const allowedStoreIds = await getAccessibleStoreIds(session.user as any)
        if (!allowedStoreIds.includes(order.storeId)) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }
      }
    }

    const updates: any = {}

    if (body.customerName) updates.customerName = body.customerName
    if (body.customerPhone) updates.customerPhone = body.customerPhone
    if (typeof body.customerEmail !== "undefined") updates.customerEmail = body.customerEmail
    if (body.address) updates.address = body.address

    if (typeof body.paymentMethod !== "undefined") updates.paymentMethod = body.paymentMethod
    if (typeof body.paymentStatus !== "undefined") updates.paymentStatus = body.paymentStatus
    if (typeof body.shippingProvider !== "undefined") updates.shippingProvider = body.shippingProvider
    if (typeof body.trackingNumber !== "undefined") updates.trackingNumber = body.trackingNumber
    if (typeof body.customerNotes !== "undefined") updates.customerNotes = body.customerNotes
    if (typeof body.internalNotes !== "undefined") updates.internalNotes = body.internalNotes

    const shippingCost = typeof body.shippingCost === "number" ? body.shippingCost : order.shippingCost
    const tax = typeof body.tax === "number" ? body.tax : order.tax
    const discount = typeof body.discount === "number" ? body.discount : order.discount
    updates.shippingCost = shippingCost
    updates.tax = tax
    updates.discount = discount

    let wilayaId = body.wilayaId
    let communeId = body.communeId

    if (!wilayaId && body.wilaya) {
      const w = await prisma.wilaya.findFirst({
        where: { OR: [{ name: body.wilaya }, { nameAr: body.wilaya }] },
        select: { id: true },
      })
      wilayaId = w?.id
    }
    if (!wilayaId && body.wilaya) {
      const fallback = await prisma.wilaya.findFirst({
        orderBy: { id: "asc" },
        select: { id: true },
      })
      wilayaId = fallback?.id
    }
    if (wilayaId) updates.wilayaId = wilayaId

    if (!communeId && body.commune && wilayaId) {
      const c = await prisma.commune.findFirst({
        where: {
          wilayaId,
          OR: [{ name: body.commune }, { nameAr: body.commune }],
        },
        select: { id: true },
      })
      communeId = c?.id
    }
    if (!communeId && wilayaId) {
      const fallback = await prisma.commune.findFirst({
        where: { wilayaId },
        orderBy: { id: "asc" },
        select: { id: true },
      })
      communeId = fallback?.id
    }
    if (communeId) updates.communeId = communeId

    let itemsData: any[] | null = null
    if (Array.isArray(body.items)) {
      if (body.items.length === 0) {
        return NextResponse.json({ error: "items required" }, { status: 400 })
      }
      itemsData = body.items.map((it) => ({
        productId: it.productId,
        name: it.name,
        price: Number(it.price || 0),
        quantity: Number(it.quantity || 0),
        subtotal: Number(it.price || 0) * Number(it.quantity || 0),
        image: it.image || null,
      }))
      if (itemsData.some((i) => !i.productId || !i.name || !Number.isFinite(i.price))) {
        return NextResponse.json({ error: "invalid items" }, { status: 400 })
      }
      const subtotal = itemsData.reduce((sum, i) => sum + i.subtotal, 0)
      updates.subtotal = subtotal
      updates.total = subtotal + shippingCost + tax - discount
    }

    if (body.orderStatus) {
      updates.orderStatus = body.orderStatus
      updates.shippedAt = body.orderStatus === "SHIPPED" ? new Date() : order.shippedAt
      updates.deliveredAt = body.orderStatus === "DELIVERED" ? new Date() : order.deliveredAt
    }

    if (Object.keys(updates).length === 0 && !itemsData) {
      return NextResponse.json({ error: "no updates" }, { status: 400 })
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (itemsData) {
        await tx.orderItem.deleteMany({ where: { orderId: id } })
      }
      const res = await tx.order.update({
        where: { id },
        data: {
          ...updates,
          ...(body.orderStatus
            ? {
                statusHistory: {
                  create: {
                    status: body.orderStatus,
                    notes: body.notes ?? null,
                  },
                },
              }
            : {}),
          ...(itemsData
            ? {
                items: {
                  createMany: {
                    data: itemsData,
                  },
                },
              }
            : {}),
        },
        include: {
          statusHistory: { orderBy: { createdAt: "desc" }, take: 10 },
        },
      })
      return res
    })

    return NextResponse.json(updated)
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Internal error" },
      { status: 500 }
    )
  }
}
