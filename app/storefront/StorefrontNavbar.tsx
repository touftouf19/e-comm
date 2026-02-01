"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import LanguageSwitcher from "@/components/language-switcher"
import { useLang } from "@/lib/lang-store"
import { t } from "@/lib/i18n"

type Props = {
  store: {
    id: string
    name: string
    subdomain: string
    logo: string | null
    currency: string
  }
}

function getCartCount(subdomain: string) {
  try {
    const cart = JSON.parse(localStorage.getItem(`cart:${subdomain}`) || "[]")
    return Array.isArray(cart) ? cart.reduce((a, i) => a + (i.quantity || 1), 0) : 0
  } catch {
    return 0
  }
}

export default function StorefrontNavbar({ store }: Props) {
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(0)
  const { lang } = useLang()

  useEffect(() => {
    const refresh = () => setCount(getCartCount(store.subdomain))
    refresh()
    window.addEventListener("storage", refresh)
    window.addEventListener("cart:update", refresh as any)
    return () => {
      window.removeEventListener("storage", refresh)
      window.removeEventListener("cart:update", refresh as any)
    }
  }, [store.subdomain])

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onEsc)
    return () => document.removeEventListener("keydown", onEsc)
  }, [])

  const basePath = useMemo(() => `/storefront/${store.subdomain}`, [store.subdomain])

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href={`${basePath}`} className="flex items-center gap-3 hover:opacity-80 transition">
          <div className="h-12 w-12 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 grid place-items-center overflow-hidden shadow-sm">
            {store.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={store.logo} alt={store.name} className="h-full w-full object-cover" />
            ) : (
              <span className="font-extrabold text-lg" style={{ color: "var(--store-primary)" }}>
                {store.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <div className="leading-tight">
            <p className="font-bold text-slate-900">{store.name}</p>
            <p className="text-xs text-slate-500">{t(lang, "onlineStore", "متجر اون لاين")}</p>
          </div>
        </Link>

        {/* Desktop */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <a href="#categories" className="text-slate-700 hover:text-slate-900 hover:underline transition">
            {t(lang, "categories", "الفئات")}
          </a>
          <a href="#products" className="text-slate-700 hover:text-slate-900 hover:underline transition">
            {t(lang, "products", "المنتجات")}
          </a>
          <Link href={`${basePath}/cart`} className="relative group">
            <span className="text-slate-700 hover:text-slate-900 transition">🛒 {t(lang, "cart", "السلة")}</span>
            {count > 0 && (
              <span
                className="absolute -top-3 -right-3 min-w-5 h-5 rounded-full text-xs px-1.5 grid place-items-center text-white font-bold shadow-md"
                style={{ backgroundColor: "var(--store-primary)" }}
              >
                {count}
              </span>
            )}
          </Link>
          <LanguageSwitcher />
        </nav>

        {/* Mobile */}
        <button
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50 transition"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          ☰
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-4 space-y-2">
            <a onClick={() => setOpen(false)} href="#categories" className="block rounded-lg p-3 font-semibold text-slate-900 hover:bg-slate-100 transition">
              {t(lang, "categories", "الفئات")}
            </a>
            <a onClick={() => setOpen(false)} href="#products" className="block rounded-lg p-3 font-semibold text-slate-900 hover:bg-slate-100 transition">
              {t(lang, "products", "المنتجات")}
            </a>
            <Link onClick={() => setOpen(false)} href={`${basePath}/cart`} className="block rounded-lg p-3 font-semibold text-slate-900 hover:bg-slate-100 transition">
              🛒 {t(lang, "cart", "السلة")} {count > 0 ? `(${count})` : ""}
            </Link>
            <div className="px-3">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
