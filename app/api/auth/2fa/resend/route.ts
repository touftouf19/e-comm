import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createEmailOtp } from "@/lib/auth-security"
import { sendMail } from "@/lib/mailer"

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = String(body?.email || "").trim().toLowerCase()
  if (!email) return NextResponse.json({ ok: true })

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, twoFactorEnabled: true },
  })
  if (!user || !user.twoFactorEnabled) return NextResponse.json({ ok: true })

  const code = await createEmailOtp(user.id, 10)
  await sendMail({
    to: user.email,
    subject: "Code de vérification",
    html: `<p>Votre code de connexion est :</p><h2>${code}</h2><p>Ce code expire dans 10 minutes.</p>`,
  })

  return NextResponse.json({ ok: true })
}

