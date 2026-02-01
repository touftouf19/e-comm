import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { Prisma, UserRole } from "@prisma/client"
import { validateStrongPassword } from "@/lib/auth-security"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return bad("Unauthorized", 401)
  const role = session.user.role as UserRole
  if (role === "TENANT_USER" || role === "CUSTOMER") return bad("Forbidden", 403)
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
  const tenantIdParam = role === "SUPER_ADMIN" ? searchParams.get("tenantId") : null

  const users = await prisma.user.findMany({
    where: {
      tenantId: role === "SUPER_ADMIN" ? tenantIdParam || undefined : tenantIdFallback,
      role: { in: ["TENANT_ADMIN", "TENANT_USER"] },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      storeAccesses: {
        select: {
          store: { select: { id: true, name: true } },
        },
      },
    },
  })

  return NextResponse.json({ data: users })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return bad("Unauthorized", 401)
  const role = session.user.role as UserRole
  if (role === "TENANT_USER" || role === "CUSTOMER") return bad("Forbidden", 403)
  let tenantIdFallback = session?.user?.tenantId || null
  if (!tenantIdFallback && role !== "SUPER_ADMIN" && session?.user?.id) {
    const u = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { tenantId: true },
    })
    tenantIdFallback = u?.tenantId ?? null
  }
  if (!tenantIdFallback && role !== "SUPER_ADMIN") return bad("Unauthorized", 401)

  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const firstName = String(body.firstName || "").trim()
  const lastName = String(body.lastName || "").trim()
  const email = String(body.email || "").trim().toLowerCase()
  const password = String(body.password || "")
  const phone = String(body.phone || "").trim()
  const storeIds: string[] = Array.isArray(body.storeIds) ? body.storeIds : []
  const tenantId =
    role === "SUPER_ADMIN" ? String(body.tenantId || "") : (tenantIdFallback as string)
  if (!tenantId) return bad("tenantId required")

  if (!firstName || !lastName) return bad("Name required")
  if (!email) return bad("Email required")
  if (!password) return bad("Password required")
  const pwCheck = validateStrongPassword(password)
  if (!pwCheck.ok) return bad(`Password faible: ${pwCheck.errors.join(", ")}`)
  if (!phone) return bad("Phone required")

  const stores = await prisma.store.findMany({
    where: { tenantId, id: { in: storeIds } },
    select: { id: true },
  })
  const validStoreIds = stores.map((s) => s.id)

  const hash = await bcrypt.hash(password, 10)

  try {
    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName,
          lastName,
          email,
          phone,
          password: hash,
          role: "TENANT_USER",
          tenant: { connect: { id: tenantId } },
        },
        select: { id: true, email: true },
      })
      if (validStoreIds.length > 0) {
        const delegate = (tx as any).userStoreAccess
        if (delegate?.createMany) {
          await delegate.createMany({
            data: validStoreIds.map((storeId) => ({ userId: user.id, storeId })),
          })
        } else {
          // Fallback in case Prisma client was generated without the model
          const values = validStoreIds.map((storeId) =>
            Prisma.sql`(${user.id}, ${storeId})`
          )
          await tx.$executeRaw(
            Prisma.sql`INSERT INTO "UserStoreAccess" ("userId","storeId") VALUES ${Prisma.join(
              values
            )}`
          )
        }
      }
      return user
    })

    return NextResponse.json({ data: created }, { status: 201 })
  } catch (e: any) {
    console.error("staffs:create", e)
    if (String(e?.code) === "P2002") return bad("Email already used", 409)
    return bad(e?.message || "Failed to create staff", 500)
  }
}
