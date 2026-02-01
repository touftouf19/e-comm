"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Store as StoreIcon,
  Package,
  ShoppingCart,
  Settings,
  Palette,
  BarChart3,
  ExternalLink,
  Users,
  ChevronDown,
  Home,
  Info,
  HelpCircle,
  ShoppingBag,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useLang } from "@/lib/lang-store"
import { t } from "@/lib/i18n"

type StoreItem = {
  id: string
  name: string
  subdomain: string
  isActive: boolean
}

interface DashboardNavProps {
  user: { role: string }
  stores?: StoreItem[]
  currentStoreId?: string
  baseDomain?: string
  onNavigate?: () => void // ✅ close drawer on mobile
}

export default function DashboardNav({
  user,
  stores,
  currentStoreId,
  baseDomain,
  onNavigate,
}: DashboardNavProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const safeStores = Array.isArray(stores) ? stores : []
  const { lang } = useLang()
  const storeIdFromQuery = searchParams.get("storeId") || currentStoreId
  const ordersStatus = searchParams.get("status")

  const currentStore = useMemo(() => {
    if (!safeStores.length) return null
    return safeStores.find((s) => s.id === storeIdFromQuery) ?? safeStores[0]
  }, [safeStores, storeIdFromQuery])

  const domain = baseDomain || (process.env.NODE_ENV === "development" ? "lvh.me:3000" : "flexdz.com")
  const storeUrl = currentStore ? `http://${currentStore.subdomain}.${domain}` : null

  const navItems = [
    { title: t(lang, "home", "Accueil"), href: "/dashboard", icon: LayoutDashboard },
    { title: t(lang, "products", "Produits"), href: "/dashboard/products", icon: Package },
    { title: t(lang, "staffs", "Administrateurs"), href: "/dashboard/staffs", icon: Users },
    { title: t(lang, "customize", "Personnalisation"), href: "/dashboard/customize", icon: Palette },
    { title: t(lang, "analytics", "Analytiques"), href: "/dashboard/analytics", icon: BarChart3 },
    { title: t(lang, "settings", "Paramètres"), href: "/dashboard/settings", icon: Settings },
  ]
  const isTenantUser = user.role === "TENANT_USER"
  const filteredNavItems = isTenantUser
    ? navItems.filter((item) => ["/dashboard", "/dashboard/products", "/dashboard/orders"].includes(item.href))
    : navItems

  const storeSettingsBase = currentStore ? `/dashboard/stores/${currentStore.subdomain}/settings` : "/dashboard/stores"
  const storeChildren = [
    { title: "Logo", href: `${storeSettingsBase}#logo`, icon: StoreIcon },
    { title: "Thème", href: `${storeSettingsBase}#theme`, icon: Palette },
    { title: "Page d'accueil", href: `${storeSettingsBase}#home`, icon: Home },
    { title: "Informations de contact", href: `${storeSettingsBase}#contact`, icon: Info },
    { title: "FAQs", href: `${storeSettingsBase}#faqs`, icon: HelpCircle },
    { title: "À propos", href: `${storeSettingsBase}#about`, icon: Info },
    { title: "Paramètres du formulaire et du panier d'achat", href: `${storeSettingsBase}#form`, icon: ShoppingBag },
    { title: "Paramètres de la boutique", href: `${storeSettingsBase}#store`, icon: StoreIcon },
  ]
  const [openStore, setOpenStore] = useState(
    pathname?.startsWith("/dashboard/stores") || pathname?.startsWith("/dashboard/stores/")
  )
  const [openOrders, setOpenOrders] = useState(pathname?.startsWith("/dashboard/orders"))
  const [openProducts, setOpenProducts] = useState(pathname?.startsWith("/dashboard/products") || true)
  const [openCategories, setOpenCategories] = useState(pathname?.startsWith("/dashboard/categories"))

  return (
    <aside className="w-72 lg:w-72 text-[15px]">
      {/* Store box (Flex-like) */}
      <div className="rounded-2xl border border-slate-200 px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-slate-900 truncate">
              {currentStore?.name ?? t(lang, "noStore", "Aucun store")}
            </p>
            <p className="text-[12px] text-slate-500 truncate">
              {currentStore ? `${currentStore.subdomain}.${domain}` : "Crée un store pour commencer"}
            </p>
          </div>

          {currentStore?.isActive ? (
            <span className="shrink-0 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[12px] font-semibold">
              {t(lang, "active", "active")}
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 text-[12px] font-semibold">
              {t(lang, "inactive", "inactive")}
            </span>
          )}
        </div>

        {!isTenantUser && storeUrl && (
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-[14px] font-semibold text-slate-900 hover:bg-slate-50"
          >
            {t(lang, "viewStore", "Voir la boutique")}
            <ExternalLink className="h-4 w-4 text-slate-500" />
          </a>
        )}
      </div>

      {/* Nav */}
      <div className="mt-4 space-y-2">
        {/* Accueil first */}
        {filteredNavItems
          .filter((item) => item.href === "/dashboard")
          .map((item) => {
            const isActive = pathname === item.href
            const storeId = currentStore?.id
            const href = storeId ? `${item.href}?storeId=${storeId}` : item.href
            return (
              <Link
                key={item.href}
                href={href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors",
                  isActive
                    ? "bg-rose-500 text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("h-[18px] w-[18px]", isActive ? "text-white" : "text-slate-500")} />
                {item.title}
              </Link>
            )
          })}

        {/* Boutique group */}
        {!isTenantUser && (
          <div>
            <button
              type="button"
              onClick={() => setOpenStore((v) => !v)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors",
                pathname?.startsWith("/dashboard/stores")
                  ? "bg-rose-500 text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span className="flex items-center gap-3">
                <StoreIcon className={cn("h-[18px] w-[18px]", pathname?.startsWith("/dashboard/stores") ? "text-white" : "text-slate-500")} />
                Boutique
              </span>
              <ChevronDown className={cn("h-4 w-4 transition-transform", openStore ? "rotate-180" : "")} />
            </button>

            {openStore && (
              <div className="mt-2 space-y-1 pl-7">
                {storeChildren.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={onNavigate}
                    className="block rounded-lg px-3 py-2 text-[14px] text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  >
                    {child.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Commandes group */}
        <div>
          <button
            type="button"
            onClick={() => setOpenOrders((v) => !v)}
            className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors",
                pathname?.startsWith("/dashboard/orders")
                  ? "bg-rose-500 text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span className="flex items-center gap-3">
                <ShoppingCart className={cn("h-[18px] w-[18px]", pathname?.startsWith("/dashboard/orders") ? "text-white" : "text-slate-500")} />
                Commandes
              </span>
              <ChevronDown className={cn("h-4 w-4 transition-transform", openOrders ? "rotate-180" : "")} />
            </button>

          {openOrders && (
            <div className="mt-2 space-y-1 pl-7">
              {[
                { title: "Tous", href: "/dashboard/orders", status: null },
              ].map((child) => {
                const isActiveChild =
                  pathname?.startsWith("/dashboard/orders") &&
                  ((child.status === null && !ordersStatus) || child.status === ordersStatus)
                return (
                  <Link
                    key={child.title}
                    href={currentStore?.id ? `${child.href}${child.href.includes("?") ? "&" : "?"}storeId=${currentStore.id}` : child.href}
                    onClick={onNavigate}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-[14px] transition-colors",
                      isActiveChild
                        ? "bg-rose-50 text-rose-600 font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    {child.title}
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Produits group */}
        <div>
          <button
            type="button"
            onClick={() => setOpenProducts((v) => !v)}
            className={cn(
              "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors",
              pathname?.startsWith("/dashboard/products")
                ? "bg-rose-500 text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <span className="flex items-center gap-3">
              <Package className={cn("h-[18px] w-[18px]", pathname?.startsWith("/dashboard/products") ? "text-white" : "text-slate-500")} />
              Produits
            </span>
            <ChevronDown className={cn("h-4 w-4 transition-transform", openProducts ? "rotate-180" : "")} />
          </button>

          {openProducts && (
            <div className="mt-2 space-y-1 pl-7">
              {[
                { title: "Tous", href: "/dashboard/products" },
                ...(isTenantUser ? [] : [{ title: "Ajouter un produit", href: "/dashboard/products/new" }]),
              ].map((child) => {
                const isActiveChild = pathname === child.href
                return (
                  <Link
                    key={child.title}
                    href={currentStore?.id ? `${child.href}?storeId=${currentStore.id}` : child.href}
                    onClick={onNavigate}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-[14px] transition-colors",
                      isActiveChild
                        ? "bg-rose-50 text-rose-600 font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    {child.title}
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Catégories group */}
        {!isTenantUser && (
          <div>
            <button
              type="button"
              onClick={() => setOpenCategories((v) => !v)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors",
                pathname?.startsWith("/dashboard/categories")
                  ? "bg-rose-500 text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className={cn("h-[18px] w-[18px]", pathname?.startsWith("/dashboard/categories") ? "text-white" : "text-slate-500")} />
                Catégories
              </span>
              <ChevronDown className={cn("h-4 w-4 transition-transform", openCategories ? "rotate-180" : "")} />
            </button>

            {openCategories && (
              <div className="mt-2 space-y-1 pl-7">
                {[
                  { title: "Tous", href: "/dashboard/categories" },
                  { title: "Ajouter une catégorie", href: "/dashboard/categories/add" },
                ].map((child) => (
                  <Link
                    key={child.title}
                    href={currentStore?.id ? `${child.href}?storeId=${currentStore.id}` : child.href}
                    onClick={onNavigate}
                    className="block rounded-lg px-3 py-2 text-[14px] text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  >
                    {child.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Other items */}
        {filteredNavItems.map((item) => {
          if (item.href === "/dashboard" || item.href === "/dashboard/products" || item.href === "/dashboard/categories") return null
          const isActive = pathname === item.href
          const storeId = currentStore?.id
          const href = storeId ? `${item.href}?storeId=${storeId}` : item.href
          return (
            <Link
              key={item.href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors",
                isActive
                  ? "bg-rose-500 text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <item.icon className={cn("h-[18px] w-[18px]", isActive ? "text-white" : "text-slate-500")} />
              {item.title}
            </Link>
          )
        })}
      </div>
    </aside>
  )
}
