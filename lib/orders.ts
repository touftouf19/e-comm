import { prisma } from "@/lib/prisma"
import { generateOrderNumber } from "@/lib/utils"

type CreateOrderInput = {
  customerName: string
  customerEmail?: string | null
  customerPhone: string
  wilayaId: number
  communeId: number
  address: string
  items: { productId: string; quantity: number }[]
  customerNotes?: string | null
  paymentMethod?: "CASH_ON_DELIVERY" | "BANK_TRANSFER" | "CCP" | "CARD"
}

export async function createOrderForStore(storeId: string, input: CreateOrderInput) {
  const {
    customerName,
    customerEmail,
    customerPhone,
    wilayaId,
    communeId,
    address,
    items,
    customerNotes,
    paymentMethod,
  } = input

  // ✅ load products (price + name) and compute totals
  const productIds = items.map((i) => i.productId).filter(Boolean)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, storeId },
    select: { id: true, name: true, price: true, featuredImage: true, sku: true, quantity: true, trackInventory: true },
  })

  if (products.length === 0) throw new Error("Aucun produit valide")

  const orderItemsData = items
    .map((i) => {
      const p = products.find((x) => x.id === i.productId)
      if (!p) return null

      const qty = Math.max(1, Number(i.quantity || 1))

      // ✅ optional: stock check
      if (p.trackInventory && p.quantity < qty) {
        throw new Error(`Stock insuffisant: ${p.name}`)
      }

      return {
        productId: p.id,
        name: p.name,
        sku: p.sku ?? null,
        price: p.price,
        quantity: qty,
        subtotal: p.price * qty,
        image: p.featuredImage ?? null,
      }
    })
    .filter(Boolean) as any[]

  if (orderItemsData.length === 0) throw new Error("Items invalides")

  const subtotal = orderItemsData.reduce((a, it) => a + it.subtotal, 0)

  // simple for now
  const shippingCost = 0
  const tax = 0
  const discount = 0
  const total = subtotal + shippingCost + tax - discount

  const orderNumber = generateOrderNumber()

  // ✅ transaction: create order + items + history + decrement stock (optional)
  const created = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        storeId,
        orderNumber,

        customerName,
        customerEmail: customerEmail || null,
        customerPhone,

        wilayaId: Number(wilayaId),
        communeId: Number(communeId),
        address,

        subtotal,
        shippingCost,
        tax,
        discount,
        total,

        orderStatus: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: paymentMethod || "CASH_ON_DELIVERY",

        customerNotes: customerNotes || null,

        items: { create: orderItemsData },
        statusHistory: { create: { status: "PENDING" } },
      },
      include: { items: true, wilaya: true, commune: true },
    })

    // decrement stock if trackInventory
    for (const it of orderItemsData) {
      await tx.product.update({
        where: { id: it.productId },
        data: { quantity: { decrement: it.quantity } },
      })
    }

    return order
  })

  return created
}
