import { NextResponse } from "next/server"
import crypto from "crypto"

export const runtime = "nodejs"

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

export async function POST(req: Request) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    return bad("Cloudinary env missing", 500)
  }

  const formData = await req.formData()
  const file = formData.get("file")
  if (!(file instanceof File)) return bad("File required")

  const folder = String(formData.get("folder") || "products")
  const timestamp = Math.round(Date.now() / 1000)
  const signature = crypto
    .createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex")

  const uploadData = new FormData()
  uploadData.append("file", file)
  uploadData.append("api_key", apiKey)
  uploadData.append("timestamp", String(timestamp))
  uploadData.append("signature", signature)
  uploadData.append("folder", folder)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: uploadData,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    return bad(json?.error?.message || "Upload failed", 500)
  }

  return NextResponse.json({
    url: json.secure_url,
    public_id: json.public_id,
  })
}
