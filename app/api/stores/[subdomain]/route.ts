import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

export async function GET(_req: Request, ctx: { params: Promise<{ subdomain: string }> }) {
  try {
    const { subdomain } = await ctx.params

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

export async function PATCH(req: Request, ctx: { params: Promise<{ subdomain: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)
  if (session.user.role === "TENANT_USER") return bad("Forbidden", 403)

  const { subdomain } = await ctx.params
  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const nextSubdomain = String(body.subdomain || subdomain).trim()
  if (!/^[a-z0-9-]+$/.test(nextSubdomain)) {
    return bad("subdomain invalid (a-z, 0-9, -)")
  }

  const store = await prisma.store.findFirst({
    where: { tenantId: session.user.tenantId, subdomain },
    select: { id: true },
  })
  if (!store) return bad("Not found", 404)

  try {
    const updated = await prisma.store.update({
      where: { id: store.id },
      data: {
        name: String(body.name || "").trim() || undefined,
        subdomain: nextSubdomain,
        description: body.description ?? undefined,
        logo: body.logo ?? undefined,
        favicon: body.favicon ?? undefined,
        primaryColor: body.primaryColor ?? undefined,
        secondaryColor: body.secondaryColor ?? undefined,
        accentColor: body.accentColor ?? undefined,
        currency: body.currency ?? undefined,
        taxRate: typeof body.taxRate === "number" ? body.taxRate : undefined,
        metaTitle: body.metaTitle ?? undefined,
        metaDescription: body.metaDescription ?? undefined,
        fontFamily: body.fontFamily ?? undefined,
        isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      },
      select: { id: true, name: true, subdomain: true },
    })
    return NextResponse.json({ data: updated })
  } catch (e: any) {
    if (String(e?.code) === "P2002") return bad("subdomain already used", 409)
    return bad("failed to update store", 500)
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ subdomain: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)
  if (session.user.role === "TENANT_USER") return bad("Forbidden", 403)

  const { subdomain } = await ctx.params

  // allow deleting by id or by subdomain for flexibility
  const store = await prisma.store.findFirst({
    where: {
      tenantId: session.user.tenantId,
      OR: [{ id: subdomain }, { subdomain: subdomain }],
    },
    select: { id: true },
  })

  if (!store) return bad("Not found", 404)

  await prisma.store.delete({ where: { id: store.id } })
  return NextResponse.json({ ok: true })
}
