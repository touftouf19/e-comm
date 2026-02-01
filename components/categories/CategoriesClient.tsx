"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Plus, Search, Pencil, Trash2 } from "lucide-react"
import { useLang } from "@/lib/lang-store"
import { t } from "@/lib/i18n"

type StoreOption = { id: string; name: string }

type CategoryRow = {
  id: string
  name: string
  slug: string
  image?: string | null
  isActive: boolean
  productsCount: number
  createdAt: string | Date
  storeId: string
  storeName: string
}

export default function CategoriesClient({
  categories,
  stores,
  currentStoreId,
  role,
}: {
  categories: CategoryRow[]
  stores: StoreOption[]
  currentStoreId?: string
  role?: string
}) {
  const { lang } = useLang()
  const isTenantUser = role === "TENANT_USER"
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("all")
  const [storeId, setStoreId] = useState(isTenantUser ? (currentStoreId || "") : (currentStoreId || "all"))
  const [page, setPage] = useState(1)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const PAGE_SIZE = 10

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return categories.filter((c) => {
      const matchQuery = !query || c.name.toLowerCase().includes(query) || c.storeName.toLowerCase().includes(query)
      const matchStore = storeId === "all" || c.storeId === storeId
      const matchStatus = status === "all" || (status === "visible" ? c.isActive : !c.isActive)
      return matchQuery && matchStore && matchStatus
    })
  }, [categories, q, storeId, status])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, currentPage])

  const stats = useMemo(() => {
    const target = storeId === "all" ? categories : categories.filter((c) => c.storeId === storeId)
    const total = target.length
    const visible = target.filter((c) => c.isActive).length
    const hidden = total - visible
    return { total, visible, hidden }
  }, [categories, storeId])

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("dashboardStoreId") : null
    if (saved && stores.some((s) => s.id === saved)) {
      setStoreId(saved)
      return
    }
    if (isTenantUser && currentStoreId && storeId !== currentStoreId) {
      setStoreId(currentStoreId)
    }
  }, [isTenantUser, currentStoreId, storeId, stores])

  useEffect(() => {
    const onStoreChange = (e: any) => {
      const nextId = e?.detail?.storeId
      if (nextId && stores.some((s) => s.id === nextId)) {
        setStoreId(nextId)
        setPage(1)
      }
    }
    window.addEventListener("dashboard:store-change", onStoreChange as any)
    return () => window.removeEventListener("dashboard:store-change", onStoreChange as any)
  }, [stores])

  const deleteCategory = async (categoryId: string) => {
    if (!confirm("Supprimer cette catégorie ?")) return
    try {
      setIsDeleting(categoryId)
      const res = await fetch(`/api/categories/${categoryId}`, { method: "DELETE" })
      if (!res.ok) {
        alert("Erreur suppression catégorie")
        return
      }
      window.location.reload()
    } finally {
      setIsDeleting(null)
    }
  }

  const input =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-slate-300"

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestion des <span className="text-rose-600">catégories</span></h1>
          <p className="mt-2 text-slate-500">Créez et gérez vos catégories.</p>
        </div>

        <Link
          href={`/dashboard/categories/add${storeId && storeId !== "all" ? `?storeId=${storeId}` : ""}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-500"
        >
          <Plus className="h-4 w-4" />
          Ajouter une catégorie
        </Link>
      </div>

      {/* Overview */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
          <p className="text-sm text-slate-500">Total des catégories</p>
          <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm text-slate-500">Catégories visibles</p>
          <p className="text-2xl font-bold text-slate-900">{stats.visible}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-slate-500">Catégories cachées</p>
          <p className="text-2xl font-bold text-slate-900">{stats.hidden}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(1)
                }}
                placeholder="Rechercher catégorie..."
                aria-label={t(lang, "search", "Rechercher")}
                className={`${input} pl-9`}
              />
            </div>
          </div>

          {!isTenantUser && (
            <div className="lg:col-span-3">
              <select
                value={storeId}
                onChange={(e) => {
                  setStoreId(e.target.value)
                  setPage(1)
                }}
                className={input}
              >
                {!currentStoreId && <option value="all">Toutes les boutiques</option>}
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="lg:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value)
                setPage(1)
              }}
              className={input}
            >
              <option value="all">tous</option>
              <option value="visible">visible</option>
              <option value="hidden">caché</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 text-sm font-semibold text-slate-900">Données</div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-400">
              <tr className="border-b">
                <th className="py-3">Photo</th>
                <th className="py-3">Nom</th>
                <th className="py-3">Produits</th>
                <th className="py-3">État</th>
                <th className="py-3">Ajouté le</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Aucune catégorie.
                  </td>
                </tr>
              ) : (
                paginated.map((c) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-3">
                      <div className="h-12 w-12 overflow-hidden rounded-xl border bg-slate-50">
                        {c.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full bg-slate-100" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 font-semibold text-slate-900">{c.name}</td>
                    <td className="py-3">{c.productsCount}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${c.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        {c.isActive ? "visible" : "caché"}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(c.createdAt).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/categories/add?categoryId=${c.id}${storeId && storeId !== "all" ? `&storeId=${storeId}` : ""}`}
                          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100"
                          aria-label="Modifier"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteCategory(c.id)}
                          disabled={isDeleting === c.id}
                          className="inline-flex items-center justify-center rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}

