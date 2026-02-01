"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { Plus, Trash2 } from "lucide-react"
import { formatPrice } from "@/lib/utils"

type StoreOpt = { id: string; name: string; subdomain: string; isActive: boolean }

type ProductOpt = {
  id: string
  name: string
  price: number
  storeId: string
  status: string
  quantity: number
}

type WilayaOpt = { id: number; code: string; name: string; nameAr: string | null }
type CommuneOpt = { id: number; wilayaId: number; code: string; name: string; nameAr: string | null; postalCode?: string | null ;wilaya?: { code: string }  }

type ToastVariant = "success" | "error" | "info"

export default function NewOrderClient({
  stores,
  products,
  wilayas,
  communes,
}: {
  stores: StoreOpt[]
  products: ProductOpt[]
  wilayas: WilayaOpt[]
  communes: CommuneOpt[]
}) {
  const router = useRouter()

  const safeStores = stores ?? []
  const safeProducts = products ?? []

  const [isLoading, setIsLoading] = useState(false)
  const [toast, setToast] = useState<{
    open: boolean
    variant: ToastVariant
    title: string
    description?: string
  }>({ open: false, variant: "success", title: "" })

  const closeToast = () => setToast((t) => ({ ...t, open: false }))
  const showToast = (payload: Omit<typeof toast, "open">) => {
    setToast({ open: true, ...payload })
    window.clearTimeout((showToast as any)._t)
    ;(showToast as any)._t = window.setTimeout(() => closeToast(), 3500)
  }

  const [form, setForm] = useState({
    storeId: safeStores[0]?.id ?? "",
    customerName: "",
    customerPhone: "",
    wilayaId: wilayas[0]?.id ? String(wilayas[0].id) : "",
    communeId: "",
    address: "",
    customerNotes: "",
    paymentMethod: "CASH_ON_DELIVERY",
  })

  const [items, setItems] = useState<{ productId: string; quantity: string }[]>([
    { productId: "", quantity: "1" },
  ])

  const [errors, setErrors] = useState<Record<string, string>>({})

  const input =
    "w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
  const inputErr = input + " border-red-400 focus:ring-red-200"

  const productsForStore = useMemo(() => {
    const sid = form.storeId
    return safeProducts
      .filter((p) => p.storeId === sid)
      .filter((p) => String(p.status).toUpperCase() !== "ARCHIVED")
  }, [safeProducts, form.storeId])

  const communesForWilaya = useMemo(() => {
    const wid = Number(form.wilayaId || 0)
    return communes.filter((c) => c.wilayaId === wid)
  }, [communes, form.wilayaId])

  const subtotal = useMemo(() => {
    return items.reduce((sum, it) => {
      const p = safeProducts.find((x) => x.id === it.productId)
      const qty = Math.max(1, Number(it.quantity || 1))
      return sum + (p ? p.price * qty : 0)
    }, 0)
  }, [items, safeProducts])

  const onChange = (k: string, v: string) => {
    setForm((p) => {
      const next = { ...p, [k]: v }
      // reset commune if wilaya changed
      if (k === "wilayaId") next.communeId = ""
      return next
    })
    if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }))
  }

  const setItem = (idx: number, patch: Partial<{ productId: string; quantity: string }>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)))
  }

  const addItem = () => setItems((prev) => [...prev, { productId: "", quantity: "1" }])
  const removeItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx))

  const validate = () => {
    const e: Record<string, string> = {}

    if (!form.storeId) e.storeId = "Choisissez un store"
    if (!form.customerName.trim()) e.customerName = "Nom requis"
    if (!form.customerPhone.trim()) e.customerPhone = "Téléphone requis"
    if (!form.wilayaId) e.wilayaId = "Wilaya requise"
    if (!form.communeId) e.communeId = "Commune requise"
    if (!form.address.trim()) e.address = "Adresse requise"

    const cleanItems = items
      .map((it) => ({ productId: it.productId, quantity: Number(it.quantity || 1) }))
      .filter((it) => it.productId && it.quantity > 0)

    if (cleanItems.length === 0) e.items = "Ajoutez au moins un produit"

    // ensure each product belongs to store
    for (const it of cleanItems) {
      const p = safeProducts.find((x) => x.id === it.productId)
      if (!p || p.storeId !== form.storeId) {
        e.items = "Produit invalide (store différent)"
        break
      }
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setIsLoading(true)
    try {
      const cleanItems = items
        .map((it) => ({ productId: it.productId, quantity: Number(it.quantity || 1) }))
        .filter((it) => it.productId && it.quantity > 0)

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: form.storeId,
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          wilayaId: Number(form.wilayaId),
          communeId: Number(form.communeId),
          address: form.address,
          items: cleanItems,
          customerNotes: form.customerNotes || null,
          paymentMethod: form.paymentMethod,
        }),
      })

      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Erreur création commande")

      showToast({ variant: "success", title: "Commande créée ✅", description: "Redirection..." })
      router.push("/dashboard/orders")
      router.refresh()
    } catch (err: any) {
      showToast({ variant: "error", title: "Erreur", description: err?.message || "Échec" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-6">
      {/* Toast */}
      {toast.open && (
        <div className="fixed top-4 right-4 z-50 w-[92vw] max-w-sm">
          <div className={["rounded-2xl border p-4 shadow-lg bg-white dark:bg-slate-950",
            toast.variant === "success" ? "border-emerald-200" : toast.variant === "error" ? "border-red-200" : "border-slate-200",
          ].join(" ")}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={["text-sm font-semibold",
                  toast.variant === "success" ? "text-emerald-700" : toast.variant === "error" ? "text-red-700" : "text-slate-800",
                ].join(" ")}>
                  {toast.title}
                </p>
                {toast.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{toast.description}</p>}
              </div>
              <button onClick={closeToast} className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900">
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Nouvelle commande</h1>
          <p className="mt-2 text-slate-500">Créer une commande depuis le dashboard (comme Flex).</p>
        </div>
        <Link href="/dashboard/orders" className="text-sm font-semibold text-slate-900 hover:underline dark:text-white">
          ← Retour
        </Link>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-sm space-y-6">
        {/* Store */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Store *</label>
            <select value={form.storeId} onChange={(e) => onChange("storeId", e.target.value)} className={errors.storeId ? inputErr : input}>
              {safeStores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.subdomain})
                </option>
              ))}
            </select>
            {errors.storeId && <p className="text-sm text-red-600">{errors.storeId}</p>}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30 p-4">
            <p className="text-xs text-slate-500">Sous-total</p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{formatPrice(subtotal)}</p>
            <p className="mt-1 text-xs text-slate-500">Livraison/Tax/Remise = 0 (pour l’instant)</p>
          </div>
        </div>

        {/* Customer */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2 md:col-span-1">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Nom & prénom *</label>
            <input value={form.customerName} onChange={(e) => onChange("customerName", e.target.value)} className={errors.customerName ? inputErr : input} />
            {errors.customerName && <p className="text-sm text-red-600">{errors.customerName}</p>}
          </div>

          <div className="space-y-2 md:col-span-1">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Téléphone *</label>
            <input value={form.customerPhone} onChange={(e) => onChange("customerPhone", e.target.value)} className={errors.customerPhone ? inputErr : input} placeholder="05xx..." />
            {errors.customerPhone && <p className="text-sm text-red-600">{errors.customerPhone}</p>}
          </div>

          
        </div>

        {/* Location */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Wilaya *</label>
            <select value={form.wilayaId} onChange={(e) => onChange("wilayaId", e.target.value)} className={errors.wilayaId ? inputErr : input}>
              {wilayas.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} — {w.name}
                </option>
              ))}
            </select>
            {errors.wilayaId && <p className="text-sm text-red-600">{errors.wilayaId}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Commune *</label>
            <select
              value={form.communeId}
              onChange={(e) => onChange("communeId", e.target.value)}
              className={errors.communeId ? inputErr : input}
            >
              <option value="">Choisir...</option>
              {communesForWilaya.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.postalCode ? `(${c.postalCode})` : ""}
                </option>
              ))}
            </select>
            {errors.communeId && <p className="text-sm text-red-600">{errors.communeId}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Paiement</label>
            <select value={form.paymentMethod} onChange={(e) => onChange("paymentMethod", e.target.value)} className={input}>
              <option value="CASH_ON_DELIVERY">Paiement à la livraison</option>
              <option value="BANK_TRANSFER">Virement bancaire</option>
              <option value="CCP">CCP</option>
              <option value="CARD">Carte</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Adresse *</label>
          <textarea value={form.address} onChange={(e) => onChange("address", e.target.value)} className={errors.address ? inputErr : input} rows={3} />
          {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
        </div>

        {/* Items */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Produits</p>
            <button type="button" onClick={addItem} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">
              <Plus className="h-4 w-4" />
              Ajouter
            </button>
          </div>

          {errors.items && <p className="text-sm text-red-600">{errors.items}</p>}

          <div className="space-y-3">
            {items.map((it, idx) => (
              <div key={idx} className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-7">
                  <select
                    value={it.productId}
                    onChange={(e) => setItem(idx, { productId: e.target.value })}
                    className={input}
                  >
                    <option value="">Choisir un produit...</option>
                    {productsForStore.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatPrice(p.price)} — stock:{p.quantity}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <input
                    value={it.quantity}
                    onChange={(e) => setItem(idx, { quantity: e.target.value })}
                    className={input}
                    placeholder="Qté"
                    inputMode="numeric"
                  />
                </div>

                <div className="md:col-span-2 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    disabled={items.length <= 1}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Notes client</label>
          <textarea value={form.customerNotes} onChange={(e) => onChange("customerNotes", e.target.value)} className={input} rows={3} />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? "Création..." : "Créer la commande"}
        </button>
      </form>
    </motion.div>
  )
}
