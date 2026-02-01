import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const subdomain = req.nextUrl.searchParams.get("subdomain")

    if (!subdomain) {
      return NextResponse.json(
        { error: "يجب توفير المتجر" },
        { status: 400 }
      )
    }

    const store = await prisma.store.findFirst({
      where: {
        tenant: {
          subdomain,
        },
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        currency: true,
        logo: true,
        description: true,
        primaryColor: true,
      },
    })

    if (!store) {
      return NextResponse.json(
        { error: "المتجر غير موجود" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: store.id,
      name: store.name,
      currency: store.currency,
      logo: store.logo,
      description: store.description,
      primaryColor: store.primaryColor || "#000000",
      subdomain,
    })
  } catch (error: any) {
    console.error("Fetch store error:", error)
    return NextResponse.json(
      { error: "فشل جلب بيانات المتجر" },
      { status: 500 }
    )
  }
}
