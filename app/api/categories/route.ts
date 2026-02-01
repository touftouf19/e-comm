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

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)

  const role = session.user.role as UserRole
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)
  const { searchParams } = new URL(req.url)
  const storeId = searchParams.get("storeId") || undefined

  const categories = await prisma.category.findMany({
    where: {
      store: { tenantId: session.user.tenantId },
      ...(storeId ? { storeId } : {}),
      ...(role === "TENANT_USER" ? { storeId: { in: allowedStoreIds } } : {}),
    },
    include: { store: true, _count: { select: { products: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  return NextResponse.json({ data: categories })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.tenantId) return bad("Unauthorized", 401)

  const role = session.user.role as UserRole
  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)

  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const { storeId, name, slug, image, isActive } = body
  if (!storeId) return bad("storeId required")
  if (!name || String(name).trim().length < 2) return bad("name required")

  if (role === "TENANT_USER" && !allowedStoreIds.includes(String(storeId))) {
    return bad("Forbidden", 403)
  }

  const store = await prisma.store.findFirst({
    where: { id: String(storeId), tenantId: session.user.tenantId },
    select: { id: true },
  })
  if (!store) return bad("Store not found", 404)

  const finalSlug = slugify(String(slug || name))
  if (!finalSlug) return bad("Invalid slug")

  try {
    const created = await prisma.category.create({
      data: {
        storeId: String(storeId),
        name: String(name).trim(),
        slug: finalSlug,
        image: image ? String(image) : null,
        isActive: isActive === false ? false : true,
      },
    })
    return NextResponse.json({ data: created }, { status: 201 })
  } catch (e: any) {
    if (String(e?.code) === "P2002") return bad("Slug already exists in this store", 409)
    return bad("Failed to create category", 500)
  }
}

