import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const fromWilayaId = url.searchParams.get("fromWilayaId")
    const toWilayaId = url.searchParams.get("toWilayaId")
    if (!fromWilayaId || !toWilayaId) {
      return NextResponse.json({ error: "fromWilayaId and toWilayaId required" }, { status: 400 })
    }

    const apiId = process.env.GUEPEX_API_ID
    const apiToken = process.env.GUEPEX_API_TOKEN
    if (!apiId || !apiToken) {
      return NextResponse.json({ error: "Guepex credentials missing" }, { status: 500 })
    }

    const res = await fetch(
      `https://api.guepex.app/v1/fees/?from_wilaya_id=${encodeURIComponent(fromWilayaId)}&to_wilaya_id=${encodeURIComponent(
        toWilayaId
      )}`,
      {
        headers: {
          "X-API-ID": apiId,
          "X-API-TOKEN": apiToken,
        },
        cache: "no-store",
      }
    )

    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Guepex fees error" }, { status: 500 })
  }
}
