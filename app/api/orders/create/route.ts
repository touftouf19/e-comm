import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      storeSubdomain,
      customerName,
      customerPhone,
      wilaya,
      commune,
      address,
      customerNotes,
      items,
      total,
    } = body

    // Validation
    if (
      !storeSubdomain ||
      !customerName ||
      !customerPhone ||
      !wilaya ||
      !commune ||
      !address ||
      !items ||
      !total
    ) {
      return NextResponse.json(
        { error: "جميع الحقول المطلوبة يجب ملؤها" },
        { status: 400 }
      )
    }

    // Find the store by subdomain
    const store = await prisma.store.findFirst({
      where: {
        tenant: {
          subdomain: storeSubdomain,
        },
      },
      include: {
        tenant: true,
      },
    })

    if (!store) {
      return NextResponse.json(
        { error: "المتجر غير موجود" },
        { status: 404 }
      )
    }

    const safeTotal = Number(total)
    if (!Number.isFinite(safeTotal) || safeTotal <= 0) {
      return NextResponse.json(
        { error: "المجموع غير صالح" },
        { status: 400 }
      )
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "يجب اختيار منتجات" },
        { status: 400 }
      )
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
      return NextResponse.json(
        { error: "بيانات المنتجات غير صحيحة" },
        { status: 400 }
      )
    }

    // Create the order
    const order = await prisma.order.create({
      data: {
        storeId: store.id,
        customerName,
        customerPhone,
        wilayaId: 1, // Default wilaya ID
        communeId: 1, // Default commune ID
        address,
        customerNotes: customerNotes || "",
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
      include: {
        items: true,
      },
    })

    return NextResponse.json(
      {
        message: "تم إنشاء الطلب بنجاح",
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          total: order.total,
          status: order.orderStatus,
        },
        orderNumber: order.orderNumber,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Order creation error:", error)
    return NextResponse.json(
      { error: error.message || "فشل إنشاء الطلب" },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const subdomain = req.nextUrl.searchParams.get("subdomain")

    if (!subdomain) {
      return NextResponse.json(
        { error: "يجب توفير المتجر" },
        { status: 400 }
      )
    }

    const orders = await prisma.order.findMany({
      where: {
        store: {
          tenant: {
            subdomain,
          },
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(orders)
  } catch (error: any) {
    console.error("Fetch orders error:", error)
    return NextResponse.json(
      { error: "فشل جلب الطلبات" },
      { status: 500 }
    )
  }
}
