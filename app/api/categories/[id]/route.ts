import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { slugify } from "@/lib/slug"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)

  const role = session.user.role as UserRole
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)
  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const category = await prisma.category.findFirst({
    where: { id: params.id, store: { tenantId: session.user.tenantId } },
    select: { id: true, storeId: true },
  })
  if (!category) return bad("Category not found", 404)

  if (role === "TENANT_USER" && !allowedStoreIds.includes(category.storeId)) {
    return bad("Forbidden", 403)
  }

  const { name, slug, image, isActive } = body
  const nextSlug = slug ? slugify(String(slug)) : undefined

  try {
    const updated = await prisma.category.update({
      where: { id: params.id },
      data: {
        name: name ? String(name).trim() : undefined,
        slug: nextSlug || undefined,
        image: image === null ? null : image ? String(image) : undefined,
        isActive: typeof isActive === "boolean" ? isActive : undefined,
      },
    })
    return NextResponse.json({ data: updated })
  } catch (e: any) {
    if (String(e?.code) === "P2002") return bad("Slug already exists in this store", 409)
    return bad("Failed to update category", 500)
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)

  const role = session.user.role as UserRole
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)

  const category = await prisma.category.findFirst({
    where: { id: params.id, store: { tenantId: session.user.tenantId } },
    select: { id: true, storeId: true },
  })
  if (!category) return bad("Category not found", 404)

  if (role === "TENANT_USER" && !allowedStoreIds.includes(category.storeId)) {
    return bad("Forbidden", 403)
  }

  await prisma.category.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}

