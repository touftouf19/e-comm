import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import {
  markPasswordResetUsed,
  validateStrongPassword,
  verifyPasswordResetToken,
} from "@/lib/auth-security"

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const token = String(body?.token || "")
  const password = String(body?.password || "")
  if (!token || !password) {
    return NextResponse.json({ error: "Token and password required" }, { status: 400 })
  }

  const check = validateStrongPassword(password)
  if (!check.ok) {
    return NextResponse.json({ error: `Password faible: ${check.errors.join(", ")}` }, { status: 400 })
  }

  const record = await verifyPasswordResetToken(token)
  if (!record) {
    return NextResponse.json({ error: "Token invalide ou expiré" }, { status: 400 })
  }

  const hash = await bcrypt.hash(password, 10)
  await prisma.user.update({
    where: { id: record.userId },
    data: { password: hash, passwordChangedAt: new Date() },
  })
  await markPasswordResetUsed(record.id)

  return NextResponse.json({ ok: true })
}

