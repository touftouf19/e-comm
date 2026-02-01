import { NextResponse } from "next/server"

const GUEPEX_API_ID = process.env.GUEPEX_API_ID
const GUEPEX_API_TOKEN = process.env.GUEPEX_API_TOKEN

export async function POST(req: Request) {
  try {
    if (!GUEPEX_API_ID || !GUEPEX_API_TOKEN) {
      return NextResponse.json(
        { error: "Guepex credentials not configured" },
        { status: 500 }
      )
    }

    const body = await req.json()
    if (!Array.isArray(body) || body.length === 0) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
    }

    const res = await fetch("https://api.guepex.app/v1/parcels/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-ID": GUEPEX_API_ID,
        "X-API-TOKEN": GUEPEX_API_TOKEN,
      },
      body: JSON.stringify(body),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || data?.error || "Guepex error", details: data },
        { status: res.status }
      )
    }

    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request) {
  try {
    if (!GUEPEX_API_ID || !GUEPEX_API_TOKEN) {
      return NextResponse.json(
        { error: "Guepex credentials not configured" },
        { status: 500 }
      )
    }

    const { searchParams } = new URL(req.url)
    const tracking = searchParams.get("tracking")
    if (!tracking) {
      return NextResponse.json({ error: "tracking required" }, { status: 400 })
    }

    const url = `https://api.guepex.app/v1/parcels/?tracking=${encodeURIComponent(tracking)}`
    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "X-API-ID": GUEPEX_API_ID,
        "X-API-TOKEN": GUEPEX_API_TOKEN,
      },
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || data?.error || "Guepex error", details: data },
        { status: res.status }
      )
    }

    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Server error" },
      { status: 500 }
    )
  }
}
