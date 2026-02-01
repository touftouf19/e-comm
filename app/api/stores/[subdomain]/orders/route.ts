import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createOrderForStore } from "@/lib/orders"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ subdomain: string }> }
) {
  try {
    const { subdomain } = await params

    const store = await prisma.store.findFirst({
      where: { subdomain, isActive: true },
      select: { id: true },
    })

    if (!store) {
      return NextResponse.json({ error: "Store introuvable" }, { status: 404 })
    }

    const body = await req.json()
    const payload = body || {}

    // validations minimal
    if (!payload?.customerName?.trim()) return NextResponse.json({ error: "customerName requis" }, { status: 400 })
    if (!payload?.customerPhone?.trim()) return NextResponse.json({ error: "customerPhone requis" }, { status: 400 })
    if (!payload?.wilayaId) return NextResponse.json({ error: "wilayaId requis" }, { status: 400 })
    if (!payload?.communeId) return NextResponse.json({ error: "communeId requis" }, { status: 400 })
    if (!payload?.address?.trim()) return NextResponse.json({ error: "address requis" }, { status: 400 })
    if (!Array.isArray(payload?.items) || payload.items.length === 0) {
      return NextResponse.json({ error: "items requis" }, { status: 400 })
    }

    const created = await createOrderForStore(store.id, {
      customerName: payload.customerName,
      customerEmail: payload.customerEmail || null,
      customerPhone: payload.customerPhone,
      wilayaId: Number(payload.wilayaId),
      communeId: Number(payload.communeId),
      address: payload.address,
      items: payload.items,
      customerNotes: payload.customerNotes || null,
      paymentMethod: payload.paymentMethod || "CASH_ON_DELIVERY",
    })

    return NextResponse.json({ data: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erreur serveur" }, { status: 500 })
  }
}
