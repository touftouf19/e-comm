import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const rows = await prisma.wilaya.findMany({
      select: { id: true, code: true, name: true, nameAr: true },
      orderBy: { code: "asc" },
    })
    return NextResponse.json({ data: rows })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to fetch wilayas" }, { status: 500 })
  }
}
