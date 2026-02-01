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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  const role = session.user.role as UserRole
  if (role === "TENANT_USER" || role === "CUSTOMER") return bad("Forbidden", 403)
  if (!session?.user?.tenantId && role !== "SUPER_ADMIN") return bad("Unauthorized", 401)

  const { id } = await params
  const body = await req.json().catch(() => null)
  if (!body) return bad("Invalid JSON")

  const user = await prisma.user.findFirst({
    where: { id, ...(role === "SUPER_ADMIN" ? {} : { tenantId: session.user.tenantId }) },
    select: { id: true },
  })
  if (!user) return bad("User not found", 404)

  const updates: any = {}
  if (body.firstName) updates.firstName = String(body.firstName).trim()
  if (body.lastName) updates.lastName = String(body.lastName).trim()
  if (body.email) updates.email = String(body.email).trim().toLowerCase()
  if (body.phone) updates.phone = String(body.phone).trim()
  if (body.password) {
    const pw = String(body.password)
    const check = validateStrongPassword(pw)
    if (!check.ok) return bad(`Password faible: ${check.errors.join(", ")}`)
    updates.password = await bcrypt.hash(pw, 10)
  }

  const storeIds: string[] | null = Array.isArray(body.storeIds) ? body.storeIds : null

  const updated = await prisma.$transaction(async (tx) => {
    if (storeIds) {
      const delegate = (tx as any).userStoreAccess
      if (delegate?.deleteMany) {
        await delegate.deleteMany({ where: { userId: id } })
      } else {
        await tx.$executeRaw`DELETE FROM "UserStoreAccess" WHERE "userId" = ${id}`
      }
      if (storeIds.length > 0) {
        const stores = await tx.store.findMany({
          where: { tenantId: session.user.tenantId, id: { in: storeIds } },
          select: { id: true },
        })
        if (delegate?.createMany) {
          await delegate.createMany({
            data: stores.map((s) => ({ userId: id, storeId: s.id })),
          })
        } else {
          const values = stores.map((s) => Prisma.sql`(${id}, ${s.id})`)
          await tx.$executeRaw(
            Prisma.sql`INSERT INTO "UserStoreAccess" ("userId","storeId") VALUES ${Prisma.join(
              values
            )}`
          )
        }
      }
    }

    return tx.user.update({
      where: { id },
      data: updates,
      select: { id: true },
    })
  })

  return NextResponse.json({ data: updated })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  const role = session.user.role as UserRole
  if (role === "TENANT_USER" || role === "CUSTOMER") return bad("Forbidden", 403)
  if (!session?.user?.tenantId && role !== "SUPER_ADMIN") return bad("Unauthorized", 401)

  const { id } = await params
  if (session.user.id === id) return bad("Cannot delete yourself", 400)

  const user = await prisma.user.findFirst({
    where: { id, ...(role === "SUPER_ADMIN" ? {} : { tenantId: session.user.tenantId }) },
    select: { id: true },
  })
  if (!user) return bad("User not found", 404)

  await prisma.user.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
