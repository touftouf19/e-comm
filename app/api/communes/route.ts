import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const wilayaIdParam = searchParams.get("wilayaId")
    const wilayaCodeParam = searchParams.get("wilayaCode")

    let wilayaId: number | null = null
    if (wilayaIdParam) {
      const parsed = Number(wilayaIdParam)
      if (Number.isFinite(parsed)) wilayaId = parsed
    }

    if (!wilayaId && wilayaCodeParam) {
      const w = await prisma.wilaya.findFirst({
        where: { code: wilayaCodeParam },
        select: { id: true },
      })
      wilayaId = w?.id ?? null
    }

    if (!wilayaId) {
      return NextResponse.json({ error: "wilayaId required" }, { status: 400 })
    }

    const rows = await prisma.commune.findMany({
      where: { wilayaId },
      select: { id: true, code: true, name: true, nameAr: true, wilayaId: true },
      orderBy: { code: "asc" },
    })

    return NextResponse.json({ data: rows })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to fetch communes" }, { status: 500 })
  }
}
