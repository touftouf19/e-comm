import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return bad("Unauthorized", 401)
  const role = session.user.role as UserRole
  if (role !== "SUPER_ADMIN") return bad("Forbidden", 403)

  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, subdomain: true },
  })

  return NextResponse.json({ data: tenants })
}
