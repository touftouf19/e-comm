import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const wilayaId = url.searchParams.get("wilayaId")
    if (!wilayaId) {
      return NextResponse.json({ error: "wilayaId required" }, { status: 400 })
    }

    const apiId = process.env.GUEPEX_API_ID
    const apiToken = process.env.GUEPEX_API_TOKEN
    if (!apiId || !apiToken) {
      return NextResponse.json({ error: "Guepex credentials missing" }, { status: 500 })
    }

    const res = await fetch(`https://api.guepex.app/v1/centers/?wilaya_id=${encodeURIComponent(wilayaId)}`, {
      headers: {
        "X-API-ID": apiId,
        "X-API-TOKEN": apiToken,
      },
      cache: "no-store",
    })

    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Guepex centers error" }, { status: 500 })
  }
}
