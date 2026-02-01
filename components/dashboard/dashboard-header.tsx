"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { signOut } from "next-auth/react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import ThemeToggle from "@/components/theme-toggle"
import LanguageSwitcher from "@/components/language-switcher"
import DashboardNav from "@/components/dashboard/dashboard-nav"
import { LogOut, Settings, User, ChevronDown, Menu, X } from "lucide-react"
import { useLang } from "@/lib/lang-store"
import { t } from "@/lib/i18n"

type StoreItem = { id: string; name: string; subdomain: string; isActive: boolean }

export default function DashboardHeader({
  user,
  stores,
  currentStoreId,
  baseDomain,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null; role?: any }
  stores?: StoreItem[]
  currentStoreId?: string
  baseDomain?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { lang } = useLang()
  const [openProfile, setOpenProfile] = useState(false)
  const [openDrawer, setOpenDrawer] = useState(false)

  const profileRef = useRef<HTMLDivElement>(null)
  const safeStores = Array.isArray(stores) ? stores : []
  const storeIdFromQuery = searchParams.get("storeId") || currentStoreId
  const isTenantUser = String(user.role || "") === "TENANT_USER"
  const canSwitchStore = !isTenantUser || safeStores.length > 1

  const currentStore = useMemo(() => {
    if (!safeStores.length) return null
    return safeStores.find((s) => s.id === storeIdFromQuery) ?? safeStores[0]
  }, [safeStores, storeIdFromQuery])

  const initials =
    user.name?.split(" ").map((n) => n[0]).join("").toUpperCase() || "U"

  // Close on outside click (profile)
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setOpenProfile(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  // ESC closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenProfile(false)
        setOpenDrawer(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Lock body scroll when drawer open
  useEffect(() => {
    if (!openDrawer) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [openDrawer])

  const onChangeStore = (id: string) => {
    try {
      localStorage.setItem("dashboardStoreId", id)
      window.dispatchEvent(new CustomEvent("dashboard:store-change", { detail: { storeId: id } }))
    } catch {}

    const sp = new URLSearchParams(Array.from(searchParams.entries()))
    sp.set("storeId", id)
    const nextPath = pathname || "/dashboard"

    if (nextPath.startsWith("/dashboard/products") || nextPath.startsWith("/dashboard/orders")) {
      const nextUrl = `${nextPath}?${sp.toString()}`
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", nextUrl)
      }
      return
    }

    router.push(`${nextPath}?${sp.toString()}`)
    router.refresh()
  }

  const domain = baseDomain || (process.env.NODE_ENV === "development" ? "lvh.me:3000" : "flexdz.com")

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          {/* Left: hamburger + logo + store switch */}
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-50"
              onClick={() => setOpenDrawer(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={() => router.push("/dashboard")}
              className="text-xl font-extrabold text-rose-600"
            >
              FLEX
            </button>

            {/* Store selector (staff can switch only if multiple stores) */}
            {canSwitchStore && (
              <div className="hidden sm:block">
                <div className="relative">
                  <select
                    value={currentStore?.id ?? ""}
                    onChange={(e) => onChangeStore(e.target.value)}
                    className="appearance-none rounded-2xl border border-slate-200 bg-white pl-4 pr-10 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
                    disabled={!safeStores.length}
                  >
                    {!safeStores.length ? (
                      <option value="">{t(lang, "noStore", "Aucun store")}</option>
                    ) : (
                      safeStores.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.subdomain})
                        </option>
                      ))
                    )}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                </div>
              </div>
            )}
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setOpenProfile(!openProfile)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-100"
                aria-label="User menu"
              >
                {user.image ? (
                  <img src={user.image} alt="avatar" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <span className="text-sm font-semibold text-slate-700">{initials}</span>
                )}
              </button>

              {openProfile && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white shadow-lg">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>

                  <button
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-slate-50"
                    onClick={() => {
                      setOpenProfile(false)
                      router.push("/dashboard/profile")
                    }}
                  >
                    <User className="h-4 w-4" />
                    {t(lang, "profile", "Profil")}
                  </button>

                  <button
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-slate-50"
                    onClick={() => {
                      setOpenProfile(false)
                      router.push("/dashboard/settings")
                    }}
                  >
                    <Settings className="h-4 w-4" />
                    {t(lang, "settings", "Paramètres")}
                  </button>

                  <div className="border-t border-slate-100" />

                  <button
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                  >
                    <LogOut className="h-4 w-4" />
                    {t(lang, "logout", "Déconnexion")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {openDrawer && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          {/* overlay */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpenDrawer(false)}
          />

          {/* panel */}
          <div className="absolute left-0 top-0 h-full w-[86vw] max-w-sm bg-white shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <div className="min-w-0">
                <p className="font-extrabold text-rose-600">FLEX</p>
                <p className="text-xs text-slate-500 truncate">
                  {currentStore ? `${currentStore.name} • ${currentStore.subdomain}.${domain}` : "Aucun store"}
                </p>
              </div>
              <button
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-50"
                onClick={() => setOpenDrawer(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4">
              {/* Store selector on mobile */}
              {canSwitchStore && (
                <div className="mb-4 sm:hidden">
                  <label className="text-xs font-semibold text-slate-600">Store</label>
                  <select
                    value={currentStore?.id ?? ""}
                    onChange={(e) => {
                      onChangeStore(e.target.value)
                      setOpenDrawer(false)
                    }}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold"
                    disabled={!safeStores.length}
                  >
                    {!safeStores.length ? (
                      <option value="">{t(lang, "noStore", "Aucun store")}</option>
                    ) : (
                      safeStores.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.subdomain})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {/* Nav reused */}
              <DashboardNav
                user={{ role: String(user.role ?? "") }}
                stores={stores}
                currentStoreId={currentStore?.id}
                baseDomain={domain}
                onNavigate={() => setOpenDrawer(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
