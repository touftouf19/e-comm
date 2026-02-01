"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

type Cat = { id: string; name: string; slug: string }
type Prod = {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  featuredImage: string | null
  images: string[]
  quantity: number
  categoryId: string | null
}

export default function ProductGrid({
  store,
  categories,
  initialProducts,
}: {
  store: { id: string; currency: string; subdomain: string }
  categories: Cat[]
  initialProducts: Prod[]
}) {
  const [q, setQ] = useState("")
  const [cat, setCat] = useState<string>("all")

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase()
    return initialProducts.filter((p) => {
      const okQ = !qq || p.name.toLowerCase().includes(qq)
      const okC = cat === "all" || p.categoryId === cat
      return okQ && okC
    })
  }, [q, cat, initialProducts])

  function addToCart(p: Prod) {
    const key = `cart:${store.subdomain}`
    const cart = JSON.parse(localStorage.getItem(key) || "[]")

    const existing = cart.find((x: any) => x.productId === p.id)
    if (existing) existing.quantity += 1
    else cart.push({ productId: p.id, name: p.name, price: p.price, quantity: 1 })

    localStorage.setItem(key, JSON.stringify(cart))
    window.dispatchEvent(new Event("cart:update"))
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="rounded-3xl bg-linear-to-r from-slate-50 to-slate-100 p-6 sm:p-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">منتجاتنا ❤️</h2>
        <p className="text-slate-600">اكتشف أفضل المنتجات بأفضل الأسعار🔥</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3 flex-col sm:flex-row sm:items-center w-full sm:w-auto">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن المنتجات..."
            className="flex-1 sm:w-80 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent transition"
          />

          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="w-full sm:w-56 rounded-2xl border border-slate-200 px-4 py-3 text-sm bg-white focus:ring-2 focus:ring-slate-300 focus:border-transparent transition"
          >
            <option value="all">جميع الفئات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <p className="text-sm font-semibold text-slate-700">{filtered.length} نتيجة</p>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          <p className="text-lg">لا توجد منتجات.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => {
            const img = p.featuredImage || p.images?.[0] || "/placeholder.png"
            const out = p.quantity <= 0
            return (
              <div 
                key={p.id} 
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-xl transition duration-300 flex flex-col h-full"
              >
                {/* Image Container */}
                <div className="relative aspect-square bg-slate-50 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={img} 
                    alt={p.name} 
                    className="h-full w-full object-cover group-hover:scale-110 transition duration-300" 
                  />
                  {out && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-red-600">
                        غير متوفر
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <Link
                    href={`/${p.slug}`}
                    className="font-semibold text-slate-900 hover:underline line-clamp-2 text-sm sm:text-base"
                  >
                    {p.name}
                  </Link>

                  <div className="flex-1"></div>

                  {/* Price */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div>
                      <p className="text-xl font-extrabold" style={{ color: "var(--store-primary)" }}>
                        {p.price.toLocaleString()} {store.currency}
                      </p>
                      {p.comparePrice ? (
                        <p className="text-xs text-slate-400 line-through">
                          {p.comparePrice.toLocaleString()}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Button */}
                  <button
                    disabled={out}
                    onClick={() => addToCart(p)}
                    className="w-full rounded-xl px-4 py-3 text-sm font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition duration-200 mt-2"
                    style={{ backgroundColor: "var(--store-primary)" }}
                  >
                    {out ? "غير متوفر" : "أطلب الآن"}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
