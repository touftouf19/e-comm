import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAccessibleStoreIds } from "@/lib/store-access"
import { UserRole } from "@prisma/client"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 30)
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return bad("Unauthorized", 401)
  const role = session.user.role as UserRole
  let tenantIdFallback = session?.user?.tenantId || null
  if (!tenantIdFallback && role !== "SUPER_ADMIN" && session?.user?.id) {
    const u = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { tenantId: true },
    })
    tenantIdFallback = u?.tenantId ?? null
  }
  if (!tenantIdFallback && role !== "SUPER_ADMIN") return bad("Unauthorized", 401)
  const { searchParams } = new URL(req.url)
  const tenantIdParam = searchParams.get("tenantId")
  const effectiveTenantId =
    role === "SUPER_ADMIN" && tenantIdParam ? tenantIdParam : tenantIdFallback
  const allowedStoreIds = await getAccessibleStoreIds({
    id: session.user.id,
    tenantId: effectiveTenantId,
    role: session.user.role as any,
  })

  const stores = await prisma.store.findMany({
    where: {
      tenantId: effectiveTenantId || undefined,
      ...(role === "TENANT_USER" ? { id: { in: allowedStoreIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      subdomain: true,
      isActive: true,
      createdAt: true,
    },
  })

  return NextResponse.json({ data: stores })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return bad("Unauthorized", 401)
  if (session.user.role === "TENANT_USER") return bad("Forbidden", 403)
  let tenantIdFallback = session?.user?.tenantId || null
  if (!tenantIdFallback && session?.user?.id) {
    const u = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { tenantId: true },
    })
    tenantIdFallback = u?.tenantId ?? null
  }
  if (!tenantIdFallback) return bad("Unauthorized", 401)

  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const name = String(body.name || "").trim()
  let subdomain = String(body.subdomain || "").trim()

  if (!name || name.length < 2) return bad("name required")
  if (!subdomain) subdomain = slugify(name)

  if (!/^[a-z0-9-]+$/.test(subdomain)) {
    return bad("subdomain invalid (a-z, 0-9, -)")
  }

  try {
    const store = await prisma.store.create({
      data: {
        tenantId: tenantIdFallback,
        name,
        subdomain,
        isActive: true,
      },
      select: { id: true, name: true, subdomain: true, isActive: true },
    })
    return NextResponse.json({ data: store }, { status: 201 })
  } catch (e: any) {
    // unique subdomain
    if (String(e?.code) === "P2002") return bad("subdomain already used", 409)
    return bad("failed to create store", 500)
  }
}
