import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createPasswordResetToken } from "@/lib/auth-security"
import { sendMail } from "@/lib/mailer"

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body?.email) {
    return NextResponse.json({ ok: true })
  }
  const email = String(body.email).trim().toLowerCase()
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  })
  if (!user) {
    return NextResponse.json({ ok: true })
  }

  const token = await createPasswordResetToken(user.id, 30)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const resetUrl = `${baseUrl}/reset-password?token=${token}`

  await sendMail({
    to: user.email,
    subject: "Réinitialisation du mot de passe",
    html: `<p>Pour réinitialiser votre mot de passe, cliquez sur ce lien :</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>Ce lien expire dans 30 minutes.</p>`,
  })

  return NextResponse.json({ ok: true })
}

