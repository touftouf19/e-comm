// components/orders/OrdersClient.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ChevronDown,
  Search,
  X,
  Phone,
  MessageCircle,
  ClipboardCopy,
  Eye,
  Pencil,
  Truck,
  Filter,
  MapPin,
  Home,
  Smartphone,
  Globe,
  Package,
} from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { useLang } from "@/lib/lang-store"
import { t } from "@/lib/i18n"
import { statusClasses, statusLabel } from "@/lib/order-status"

type StoreOpt = { id: string; name: string; subdomain: string; isActive: boolean }

type OrderItem = {
  id: string
  productId: string
  name: string
  image?: string | null
  quantity: number
  price: number
}

type OrderStatusHistory = {
  id: string
  status: string
  createdAt: string | Date
  notes?: string | null
}

type OrderRow = {
  id: string
  orderNumber: string
  storeId?: string | null
  customerName: string
  customerPhone: string
  customerEmail?: string | null
  address: string
  wilaya?: { id?: number | null; name?: string | null; nameAr?: string | null } | null
  commune?: { id?: number | null; name?: string | null; nameAr?: string | null } | null
  total: number
  subtotal?: number
  shippingCost?: number
  tax?: number
  discount?: number
  paymentMethod?: string | null
  paymentStatus?: string | null
  shippingProvider?: string | null
  trackingNumber?: string | null
  customerNotes?: string | null
  internalNotes?: string | null
  createdAt: string | Date
  orderStatus: string
  items: OrderItem[]
  statusHistory?: OrderStatusHistory[]
}

type WilayaOpt = { id: number; code: string; name: string; nameAr?: string | null }
type CommuneOpt = { id: number; wilayaId: number; code: string; name: string; nameAr?: string | null }

const STATUS_LIST: { key: string; fr: string }[] = [
  { key: "PENDING", fr: "Nouvelle" },
  { key: "CONFIRMED", fr: "Confirmée" },
  { key: "PROCESSING", fr: "En préparation" },
  { key: "SHIPPED", fr: "En route" },
  { key: "DELIVERED", fr: "Livrée" },
  { key: "CANCELLED", fr: "Annulée" },
  { key: "RETURNED", fr: "Retournée" },
]

function Pill({
  label,
  count,
  active,
  onClick,
  cls,
}: {
  label: string
  count: number
  active?: boolean
  onClick: () => void
  cls: string
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition",
        active ? "ring-2 ring-slate-300" : "",
        cls,
      ].join(" ")}
    >
      <span>{label}</span>
      <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs">{count}</span>
    </button>
  )
}

export default function OrdersClient({
  user,
  stores,
  currentStoreId,
  orders,
  counts,
}: {
  user: { name: string }
  stores: StoreOpt[]
  currentStoreId: string
  orders: OrderRow[]
  counts: Record<string, number>
}) {
  const router = useRouter()
  const sp = useSearchParams()
  const { lang } = useLang()

  // ✅ Fix “stores.find undefined” : stores ALWAYS default to []
  const safeStores = Array.isArray(stores) ? stores : []

  const [storeId, setStoreId] = useState(currentStoreId)

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("dashboardStoreId") : null
    if (saved && safeStores.some((s) => s.id === saved)) {
      setStoreId(saved)
    } else if (currentStoreId && safeStores.some((s) => s.id === currentStoreId)) {
      setStoreId(currentStoreId)
    }
  }, [currentStoreId, safeStores])

  useEffect(() => {
    const onStoreChange = (e: any) => {
      const nextId = e?.detail?.storeId
      if (nextId && safeStores.some((s) => s.id === nextId)) {
        setStoreId(nextId)
      }
    }
    window.addEventListener("dashboard:store-change", onStoreChange as any)
    return () => window.removeEventListener("dashboard:store-change", onStoreChange as any)
  }, [safeStores])

  const currentStore = useMemo(() => {
    return safeStores.find((s) => s.id === storeId) ?? safeStores[0]
  }, [safeStores, storeId])

  const [q, setQ] = useState(sp.get("q") || "")
  const [status, setStatus] = useState((sp.get("status") || "ALL").toUpperCase())

  // Modal status update
  const [modal, setModal] = useState<{ open: boolean; order?: OrderRow }>({ open: false })
  const [viewModal, setViewModal] = useState<{ open: boolean; order?: OrderRow; mode?: "view" | "edit" }>({ open: false })
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState<any>(null)
  const [guepexModal, setGuepexModal] = useState<{ open: boolean; order?: OrderRow }>({ open: false })
  const [guepexForm, setGuepexForm] = useState<any>(null)
  const [guepexLoading, setGuepexLoading] = useState(false)
  const [guepexError, setGuepexError] = useState<string | null>(null)
  const [guepexWilayaId, setGuepexWilayaId] = useState<string>("")
  const [guepexFromWilayaId, setGuepexFromWilayaId] = useState<string>("")
  const [guepexCommunes, setGuepexCommunes] = useState<CommuneOpt[]>([])
  const [loadingGuepexCommunes, setLoadingGuepexCommunes] = useState(false)
  const [guepexCenters, setGuepexCenters] = useState<any[]>([])
  const [loadingGuepexCenters, setLoadingGuepexCenters] = useState(false)
  const [guepexDeliveryFee, setGuepexDeliveryFee] = useState<number>(0)
  const [loadingGuepexFee, setLoadingGuepexFee] = useState(false)
  const [guepexFeeError, setGuepexFeeError] = useState<string | null>(null)
  const [guepexCenterCommuneId, setGuepexCenterCommuneId] = useState<number | null>(null)
  const [wilayaOptions, setWilayaOptions] = useState<WilayaOpt[]>([])
  const [communeOptions, setCommuneOptions] = useState<CommuneOpt[]>([])
  const [loadingWilayas, setLoadingWilayas] = useState(false)
  const [loadingCommunes, setLoadingCommunes] = useState(false)

  const buildEditForm = (order: OrderRow) => ({
    customerName: order.customerName || "",
    customerPhone: order.customerPhone || "",
    customerEmail: order.customerEmail || "",
    address: order.address || "",
    wilayaId: order.wilaya?.id ? String(order.wilaya?.id) : "",
    communeId: order.commune?.id ? String(order.commune?.id) : "",
    paymentMethod: order.paymentMethod || "",
    paymentStatus: order.paymentStatus || "",
    shippingProvider: order.shippingProvider || "",
    trackingNumber: order.trackingNumber || "",
    customerNotes: order.customerNotes || "",
    internalNotes: order.internalNotes || "",
    shippingCost: Number(order.shippingCost ?? 0),
    tax: Number(order.tax ?? 0),
    discount: Number(order.discount ?? 0),
    items: (order.items || []).map((it) => ({
      id: it.id,
      productId: it.productId,
      name: it.name,
      price: Number(it.price),
      quantity: Number(it.quantity),
      image: it.image || null,
    })),
  })

  const openEditModal = (order: OrderRow) => {
    setViewModal({ open: true, order, mode: "edit" })
    setEditForm(buildEditForm(order))
  }

  useEffect(() => {
    if (!viewModal.open || !viewModal.order) return
    setEditMode(viewModal.mode === "edit")
    if (viewModal.mode === "edit") {
      setEditForm(buildEditForm(viewModal.order))
    }
  }, [viewModal.open, viewModal.order, viewModal.mode])

  useEffect(() => {
    if (!guepexModal.open || !guepexModal.order) return
    const order = guepexModal.order
    const names = (order.customerName || "").trim().split(/\s+/)
    const firstname = names.shift() || ""
    const familyname = names.join(" ") || "-"
    const productList = (order.items || []).map((it) => it.name).join(", ")
    setGuepexWilayaId("")
    setGuepexForm({
      order_id: order.orderNumber,
      from_wilaya_name:
        process.env.NEXT_PUBLIC_GUEPEX_FROM_WILAYA || currentStore?.name || "",
      firstname,
      familyname,
      contact_phone: order.customerPhone || "",
      address: order.address || "",
      to_wilaya_name: order.wilaya?.name || "",
      to_commune_name: order.commune?.name || "",
      product_list: productList,
      price: Math.round(order.total || 0),
      do_insurance: false,
      declared_value: Math.round(order.total || 0),
      length: 1,
      width: 1,
      height: 1,
      weight: 1,
      freeshipping: false,
      is_stopdesk: false,
      stopdesk_id: "",
      has_exchange: false,
      economic: false,
      product_to_collect: "",
    })
    setGuepexError(null)
    setGuepexDeliveryFee(0)
    setGuepexFeeError(null)
    setGuepexCenterCommuneId(null)
  }, [guepexModal.open, guepexModal.order, currentStore?.name])

  useEffect(() => {
    let mounted = true
    const loadWilayas = async () => {
      if (!((viewModal.open && viewModal.mode === "edit") || guepexModal.open)) return
      if (wilayaOptions.length > 0) return
      try {
        setLoadingWilayas(true)
        const res = await fetch("/api/wilayas")
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setWilayaOptions(Array.isArray(data?.data) ? data.data : [])
      } finally {
        if (mounted) setLoadingWilayas(false)
      }
    }
    loadWilayas()
    return () => {
      mounted = false
    }
  }, [viewModal.open, viewModal.mode, guepexModal.open, wilayaOptions.length])

  useEffect(() => {
    if (!guepexModal.open) return
    const byName = wilayaOptions.find(
      (w) => w.name?.toLowerCase?.() === guepexForm?.from_wilaya_name?.toLowerCase?.()
    )
    if (byName) setGuepexFromWilayaId(String(byName.code))
  }, [guepexModal.open, wilayaOptions, guepexForm?.from_wilaya_name])

  useEffect(() => {
    if (!guepexModal.open) return
    const byName = wilayaOptions.find(
      (w) => w.name?.toLowerCase?.() === guepexForm?.to_wilaya_name?.toLowerCase?.()
    )
    if (byName) setGuepexWilayaId(String(byName.code))
  }, [guepexModal.open, wilayaOptions, guepexForm?.to_wilaya_name])

  useEffect(() => {
    let mounted = true
    const loadGuepexCommunes = async () => {
      if (!guepexModal.open) return
      if (!guepexWilayaId) {
        setGuepexCommunes([])
        return
      }
      try {
        setLoadingGuepexCommunes(true)
        const res = await fetch(`/api/communes?wilayaCode=${guepexWilayaId}`)
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setGuepexCommunes(Array.isArray(data?.data) ? data.data : [])
      } finally {
        if (mounted) setLoadingGuepexCommunes(false)
      }
    }
    loadGuepexCommunes()
    return () => {
      mounted = false
    }
  }, [guepexModal.open, guepexWilayaId])

  useEffect(() => {
    let mounted = true
    const loadCenters = async () => {
      if (!guepexModal.open) return
      if (!guepexForm?.is_stopdesk) {
        setGuepexCenters([])
        return
      }
      if (!guepexWilayaId) return
      try {
        setLoadingGuepexCenters(true)
        const res = await fetch(`/api/guepex/centers?wilayaId=${guepexWilayaId}`)
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setGuepexCenters(Array.isArray(data?.data) ? data.data : [])
      } finally {
        if (mounted) setLoadingGuepexCenters(false)
      }
    }
    loadCenters()
    return () => {
      mounted = false
    }
  }, [guepexModal.open, guepexWilayaId, guepexForm?.is_stopdesk])

  useEffect(() => {
    let mounted = true
    const loadFee = async () => {
      if (!guepexModal.open) return
      if (!guepexFromWilayaId || !guepexWilayaId) return
      try {
        setLoadingGuepexFee(true)
        const res = await fetch(
          `/api/guepex/fees?fromWilayaId=${guepexFromWilayaId}&toWilayaId=${guepexWilayaId}`
        )
        if (!res.ok) return
        const data = await res.json()
        setGuepexFeeError(null)
        const communeName = guepexForm?.to_commune_name || ""
        const normalize = (v: string) => v.trim().toLowerCase()
        const perCommune = data?.per_commune || {}
        const rowById = guepexCenterCommuneId ? perCommune[String(guepexCenterCommuneId)] : null
        const rowByName =
          !rowById && communeName
            ? Object.values(perCommune).find(
                (r: any) => normalize(r?.commune_name || "") === normalize(communeName)
              )
            : null
        const row = (rowById as any) || (rowByName as any) || null
        const isStopDesk = Boolean(guepexForm?.is_stopdesk)
        const fee = isStopDesk
          ? row?.express_desk ?? row?.express_home ?? 0
          : row?.express_home ?? row?.express_desk ?? 0
        if (mounted) {
          const computed = guepexForm?.freeshipping ? 0 : Number(fee || 0)
          setGuepexDeliveryFee(computed)
          if (!row && !guepexForm?.freeshipping) {
            setGuepexFeeError("Veuillez choisir une commune valide pour calculer la livraison.")
          }
        }
      } finally {
        if (mounted) setLoadingGuepexFee(false)
      }
    }
    loadFee()
    return () => {
      mounted = false
    }
  }, [
    guepexModal.open,
    guepexFromWilayaId,
    guepexWilayaId,
    guepexForm?.to_commune_name,
    guepexCommunes,
    guepexForm?.freeshipping,
    guepexForm?.is_stopdesk,
    guepexCenterCommuneId,
  ])

  useEffect(() => {
    let mounted = true
    const loadCommunes = async () => {
      if (!viewModal.open || viewModal.mode !== "edit") return
      if (!editForm?.wilayaId) {
        setCommuneOptions([])
        return
      }
      try {
        setLoadingCommunes(true)
        const res = await fetch(`/api/communes?wilayaId=${editForm.wilayaId}`)
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setCommuneOptions(Array.isArray(data?.data) ? data.data : [])
      } finally {
        if (mounted) setLoadingCommunes(false)
      }
    }
    loadCommunes()
    return () => {
      mounted = false
    }
  }, [viewModal.open, viewModal.mode, editForm?.wilayaId])

  const getWilayaLabel = (w: WilayaOpt) => (lang === "ar" ? w.nameAr || w.name : w.name)
  const getCommuneLabel = (c: CommuneOpt) => (lang === "ar" ? c.nameAr || c.name : c.name)

  const selectedWilaya = useMemo(
    () => wilayaOptions.find((w) => String(w.id) === String(editForm?.wilayaId || "")),
    [wilayaOptions, editForm?.wilayaId]
  )
  const selectedCommune = useMemo(
    () => communeOptions.find((c) => String(c.id) === String(editForm?.communeId || "")),
    [communeOptions, editForm?.communeId]
  )

  const applyFilters = (next?: { q?: string; status?: string }) => {
    const nextQ = next?.q ?? q
    const nextStatus = (next?.status ?? status).toUpperCase()
    setQ(nextQ)
    setStatus(nextStatus)
  }

  const clearAll = () => {
    setQ("")
    setStatus("ALL")
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {}
  }

  const updateStatus = async (orderId: string, nextStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: nextStatus }),
    })
    if (!res.ok) {
      alert("Erreur update status")
      return
    }
    setModal({ open: false })
    router.refresh()
  }

  const saveEdits = async () => {
    if (!viewModal.order || !editForm) return
    const payload = {
      customerName: editForm.customerName,
      customerPhone: editForm.customerPhone,
      customerEmail: editForm.customerEmail || null,
      address: editForm.address,
      wilayaId: editForm.wilayaId ? Number(editForm.wilayaId) : undefined,
      communeId: editForm.communeId ? Number(editForm.communeId) : undefined,
      wilaya: selectedWilaya ? getWilayaLabel(selectedWilaya) : undefined,
      commune: selectedCommune ? getCommuneLabel(selectedCommune) : undefined,
      paymentMethod: editForm.paymentMethod || null,
      paymentStatus: editForm.paymentStatus || null,
      shippingProvider: editForm.shippingProvider || null,
      trackingNumber: editForm.trackingNumber || null,
      customerNotes: editForm.customerNotes || null,
      internalNotes: editForm.internalNotes || null,
      shippingCost: Number(editForm.shippingCost || 0),
      tax: Number(editForm.tax || 0),
      discount: Number(editForm.discount || 0),
      items: (editForm.items || []).map((it: any) => ({
        productId: it.productId,
        name: it.name,
        price: Number(it.price || 0),
        quantity: Number(it.quantity || 1),
        image: it.image || null,
      })),
    }

    const res = await fetch(`/api/orders/${viewModal.order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      alert("Erreur update order")
      return
    }
    setEditMode(false)
    setViewModal({ open: false })
    router.refresh()
  }

  const createGuepexParcel = async () => {
    if (!guepexForm) return
    setGuepexLoading(true)
    setGuepexError(null)
    try {
      const payload = [
        {
          order_id: guepexForm.order_id,
          from_wilaya_name: guepexForm.from_wilaya_name,
          firstname: guepexForm.firstname,
          familyname: guepexForm.familyname,
          contact_phone: guepexForm.contact_phone,
          address: guepexForm.address,
          to_commune_name: guepexForm.to_commune_name,
          to_wilaya_name: guepexForm.to_wilaya_name,
          product_list: guepexForm.product_list,
          price: Number(guepexForm.price || 0),
          do_insurance: Boolean(guepexForm.do_insurance),
          declared_value: Number(guepexForm.declared_value || 0),
          height: Number(guepexForm.height || 0),
          width: Number(guepexForm.width || 0),
          length: Number(guepexForm.length || 0),
          weight: Number(guepexForm.weight || 0),
          freeshipping: Boolean(guepexForm.freeshipping),
          is_stopdesk: Boolean(guepexForm.is_stopdesk),
          stopdesk_id: guepexForm.is_stopdesk ? Number(guepexForm.stopdesk_id || 0) : undefined,
          has_exchange: Boolean(guepexForm.has_exchange),
          economic: Boolean(guepexForm.economic),
          product_to_collect: guepexForm.has_exchange ? guepexForm.product_to_collect || "" : undefined,
        },
      ]

      const res = await fetch("/api/guepex/parcels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Erreur Guepex")
      }

      const orderKey = guepexForm.order_id
      const tracking = data?.[orderKey]?.tracking || data?.tracking || null
      if (tracking && guepexModal.order?.id) {
        await fetch(`/api/orders/${guepexModal.order.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            shippingProvider: "GUEPEX",
            trackingNumber: tracking,
          }),
        })
      }

      alert("✅ Colis créé sur Guepex")
      setGuepexModal({ open: false })
      router.refresh()
    } catch (e: any) {
      setGuepexError(e?.message || "Erreur Guepex")
    } finally {
      setGuepexLoading(false)
    }
  }

  const deleteGuepexParcel = async (orderId: string, tracking: string) => {
    const ok = confirm("Supprimer ce colis de Guepex ?")
    if (!ok) return
    try {
      const res = await fetch(`/api/guepex/parcels?tracking=${encodeURIComponent(tracking)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Erreur suppression Guepex")
      }
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingProvider: null,
          trackingNumber: "",
        }),
      })
      alert("✅ Colis supprimé")
      router.refresh()
    } catch (e: any) {
      alert(e?.message || "Erreur suppression")
    }
  }

  const input =
    "w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"

  const computedSubtotal = editForm
    ? editForm.items.reduce((sum: number, it: any) => sum + Number(it.price || 0) * Number(it.quantity || 0), 0)
    : 0
  const computedTotal = editForm
    ? computedSubtotal + Number(editForm.shippingCost || 0) + Number(editForm.tax || 0) - Number(editForm.discount || 0)
    : 0

  const baseDomain = useMemo(() => {
    return process.env.NODE_ENV === "development" ? "lvh.me:3000" : "flexdz.com"
  }, [])

  const storeUrl = currentStore
    ? process.env.NODE_ENV === "development"
      ? `http://${currentStore.subdomain}.${baseDomain}`
      : `https://${currentStore.subdomain}.${baseDomain}`
    : "#"

  const filteredOrders = useMemo(() => {
    const query = q.trim().toLowerCase()
    return orders.filter((o) => {
      const matchStore = !currentStore?.id || o.storeId === currentStore.id
      const matchQ =
        !query ||
        o.orderNumber.toLowerCase().includes(query) ||
        o.customerName.toLowerCase().includes(query) ||
        o.customerPhone.toLowerCase().includes(query)
      const matchStatus = status === "ALL" || String(o.orderStatus).toUpperCase() === status
      return matchStore && matchQ && matchStatus
    })
  }, [orders, q, status, currentStore?.id])

  const computedCounts = useMemo(() => {
    const byStatus: Record<string, number> = {}
    for (const o of orders) {
      if (currentStore?.id && o.storeId !== currentStore.id) continue
      const key = String(o.orderStatus || "PENDING").toUpperCase()
      byStatus[key] = (byStatus[key] || 0) + 1
    }
    return byStatus
  }, [orders, currentStore?.id])

  const hasFilters = Boolean(q.trim()) || status !== "ALL"
  const isEdit = viewModal.mode === "edit"
  const itemsToRender = isEdit ? (editForm?.items ?? []) : (viewModal.order?.items ?? [])

  // pills classes (close to screenshot vibe)
  const pillCls = {
    PENDING:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200",
    CONFIRMED:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
    PROCESSING:
      "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-200",
    SHIPPED:
      "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-200",
    DELIVERED:
      "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200",
    CANCELLED:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200",
    RETURNED:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
  } as const

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Top row like screenshot: title + store switcher + view store */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {t(lang, "Order Management", "Gestion des Commandes")} 👋
          </h1>
        </div>

  

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Link
            href="/dashboard/orders/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
            + {t(lang, "addOrder", "Ajouter une commande")}
        </Link>
        </div>
          
      </div>

      {/* Red alert bar (like screenshot) */}
      <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-600 to-red-500 p-5 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Package className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold">
                Vous avez{" "}
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-m font-extrabold">
                  {computedCounts.PENDING || 0}
                </span>{" "}
                commandes à traiter.
              </p>
              <p className="text-sm opacity-90">Vérifiez-les avant qu’elles ne soient supprimées.</p>
            </div>
          </div>

          <Link
            href="/dashboard/orders"
            className="inline-flex justify-center rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-900"
          >
            {t(lang, "orders", "VOIR LES COMMANDES")}
          </Link>
        </div>
      </div>

      {/* Summary pills */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t(lang, "orders", "Résumé des commandes")}</h2>

          <button
            onClick={() => alert("À faire: stats admins")}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 dark:text-white"
          >
            Statistiques des administrateurs
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/60 dark:bg-slate-950">
              <Filter className="h-4 w-4" />
            </span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Pill
            label="Tous"
            count={Object.values(computedCounts).reduce((a, b) => a + b, 0)}
            active={status === "ALL"}
            onClick={() => {
              setStatus("ALL")
              applyFilters({ status: "ALL" })
            }}
            cls="border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          />

          {STATUS_LIST.map((s) => (
            <Pill
              key={s.key}
              label={s.fr}
              count={computedCounts[s.key] || 0}
              active={status === s.key}
              onClick={() => {
                setStatus(s.key)
                applyFilters({ status: s.key })
              }}
              cls={(pillCls as any)[s.key] || "border-slate-200 bg-slate-50 text-slate-700"}
            />
          ))}
        </div>
      </div>

      {/* Search row (like screenshot) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">Commandes</p>

          <div className="flex items-center gap-2">
            <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
              Statistiques des administrateurs
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters({ q })
              }}
              placeholder="Recherchez par numéro de commande, nom, téléphone..."
              className={`${input} pl-9`}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => applyFilters({ q })}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2 text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900"
              title="Rechercher"
            >
              <Search className="h-4 w-4" />
            </button>

            {hasFilters && (
              <button
                onClick={clearAll}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2 text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900"
                title="Réinitialiser"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Orders list */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Liste des commandes ({filteredOrders.length})
          </p>
        </div>

        <div className="overflow-x-auto w-full overscroll-x-contain">
          <table className="min-w-[1100px] w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900">
              <tr className="text-left text-slate-600 dark:text-slate-300">
                <th className="px-4 py-3 font-medium">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300" />
                </th>
                <th className="px-4 py-3 font-medium">Numéro de commande</th>
                <th className="px-4 py-3 font-medium">Produits</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Wilaya, commune & lieu</th>
                <th className="px-4 py-3 font-medium">État de la commande</th>
                <th className="px-4 py-3 font-medium">Prix total</th>
                <th className="px-4 py-3 font-medium">Reçue le</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((o) => (
                <tr key={o.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-4">
                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300" />
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => copy(o.orderNumber)}
                        className="font-semibold text-slate-900 dark:text-white underline decoration-dotted"
                        title="Copier"
                      >
                        {o.orderNumber}
                      </button>
                      <button
                        onClick={() => copy(o.orderNumber)}
                        className="rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-900"
                        title="Copier"
                      >
                        <ClipboardCopy className="h-4 w-4 text-slate-500" />
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-slate-100 dark:bg-slate-900 px-2 py-1 text-xs font-semibold">
                        {o.items.reduce((a, it) => a + (it.quantity || 0), 0)}x
                      </span>

                      <div className="flex -space-x-2">
                        {o.items.slice(0, 3).map((it) => (
                          <div
                            key={it.id}
                            className="h-9 w-9 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                            title={it.name}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {it.image ? <img src={it.image} alt="" className="h-full w-full object-cover" /> : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900 dark:text-white">{o.customerName}</p>
                      <div className="flex items-center gap-2">
                        <span className="rounded-xl bg-slate-100 dark:bg-slate-900 px-3 py-1 text-xs font-semibold">
                          {o.customerPhone}
                        </span>

                        <a
                          href={`tel:${o.customerPhone}`}
                          className="rounded-xl bg-slate-100 dark:bg-slate-900 p-2 hover:opacity-90"
                          title="Appeler"
                        >
                          <Phone className="h-4 w-4" />
                        </a>
                        <a
                          href={`https://wa.me/${o.customerPhone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-xl bg-emerald-100 dark:bg-emerald-950/40 p-2 hover:opacity-90"
                          title="WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4 text-emerald-700 dark:text-emerald-200" />
                        </a>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {o.wilaya?.name ?? "—"}{" "}
                        <span className="text-slate-400">-</span>{" "}
                        {o.commune?.name ?? "—"}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1">{o.address}</p>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <button
                      onClick={() => setModal({ open: true, order: o })}
                      className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
                    >
                      <span className={["inline-flex items-center rounded-full px-2 py-1 text-xs", statusClasses(o.orderStatus)].join(" ")}>
                        {statusLabel(o.orderStatus, "fr")}
                      </span>
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    </button>
                  </td>

                  <td className="px-4 py-4 font-bold text-slate-900 dark:text-white">
                    {formatPrice(o.total)}
                  </td>

                  <td className="px-4 py-4 text-slate-600 dark:text-slate-300">
                    {new Date(o.createdAt).toLocaleString("fr-FR")}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex justify-end items-center gap-2">
                      <button
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 hover:bg-slate-50 dark:hover:bg-slate-900"
                        title="Voir"
                        onClick={() => {
                          setViewModal({ open: true, order: o, mode: "view" })
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 hover:bg-slate-50 dark:hover:bg-slate-900"
                        title="Éditer"
                        onClick={() => openEditModal(o)}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {!o.trackingNumber && (
                        <button
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 hover:bg-slate-50 dark:hover:bg-slate-900"
                          title="Guepex"
                          onClick={() => setGuepexModal({ open: true, order: o })}
                        >
                          <Truck className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-14 text-center text-slate-500">
                    Aucune commande
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status modal like screenshot */}
      {modal.open && modal.order && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModal({ open: false })} />

          <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Mettre à jour l’état</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Commande: <span className="font-semibold">{modal.order.orderNumber}</span>
                </p>
              </div>
              <button
                onClick={() => setModal({ open: false })}
                className="rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                ✕
              </button>
            </div>

            

            <div className="mt-4 space-y-2">
              {STATUS_LIST.map((s) => {
                const active = String(modal.order?.orderStatus).toUpperCase() === s.key
                return (
                  <button
                    key={s.key}
                    onClick={() => updateStatus(modal.order!.id, s.key)}
                    className={[
                      "w-full rounded-2xl border px-4 py-3 text-left font-semibold transition flex items-center justify-between",
                      active
                        ? "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                        : "bg-white dark:bg-slate-950 border-transparent hover:bg-slate-50 dark:hover:bg-slate-900",
                    ].join(" ")}
                  >
                    <span className={["inline-flex items-center rounded-full px-3 py-1 text-sm", statusClasses(s.key)].join(" ")}>
                      {s.fr}
                    </span>

                    {active ? <span className="text-emerald-600">✓</span> : <span className="text-slate-300"> </span>}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setModal({ open: false })}
                className="rounded-xl bg-slate-200 dark:bg-slate-800 px-4 py-2 text-sm font-bold text-slate-900 dark:text-white"
              >
                FERMER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View modal */}
      {viewModal.open && viewModal.order && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setViewModal({ open: false })} />

          <div className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[92vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="space-y-1">
                <div className="text-lg font-semibold text-slate-900">Commande N°</div>
                <div className="text-2xl font-extrabold text-rose-600">{viewModal.order.orderNumber}</div>
                <div className="text-xs text-slate-500">
                  Commandé le {new Date(viewModal.order.createdAt).toLocaleString("fr-FR")}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={["inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", statusClasses(viewModal.order.orderStatus)].join(" ")}>
                  {statusLabel(viewModal.order.orderStatus, "fr")}
                </span>
                <button
                  onClick={() => setViewModal({ open: false })}
                  className="rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="grid gap-6 p-6 lg:grid-cols-[1.15fr_1fr]">
              {/* Left */}
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Informations du client</div>
                  {isEdit ? (
                    <div className="mt-3 space-y-2">
                      <input
                        className={input}
                        value={editForm?.customerName || ""}
                        onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                        placeholder="Nom"
                      />
                      <input
                        className={input}
                        value={editForm?.customerPhone || ""}
                        onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                        placeholder="Téléphone"
                      />
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2 text-sm text-slate-700">
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-slate-400" />
                        <span className="font-semibold">{viewModal.order.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-slate-400" />
                        <span>{viewModal.order.customerPhone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        <span>
                          {viewModal.order.wilaya?.name ?? "—"} • {viewModal.order.commune?.name ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-slate-400" />
                        <span>{viewModal.order.address}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Adresse</div>
                  {isEdit ? (
                    <div className="mt-3 space-y-2">
                      <input
                        className={input}
                        value={editForm?.address || ""}
                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                        placeholder="Adresse"
                      />
                      <div className="grid gap-2 md:grid-cols-2">
                        <select
                          className={input}
                          value={editForm?.wilayaId || ""}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              wilayaId: e.target.value,
                              communeId: "",
                            })
                          }
                          disabled={loadingWilayas}
                        >
                          <option value="">{loadingWilayas ? "Chargement..." : "Choisir une wilaya"}</option>
                          {wilayaOptions.map((w) => (
                            <option key={w.id} value={w.id}>
                              {getWilayaLabel(w)}
                            </option>
                          ))}
                        </select>
                        <select
                          className={input}
                          value={editForm?.communeId || ""}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              communeId: e.target.value,
                            })
                          }
                          disabled={!editForm?.wilayaId || loadingCommunes}
                        >
                          <option value="">
                            {!editForm?.wilayaId
                              ? "Choisir la wilaya"
                              : loadingCommunes
                              ? "Chargement..."
                              : "Choisir une commune"}
                          </option>
                          {communeOptions.map((c) => (
                            <option key={c.id} value={c.id}>
                              {getCommuneLabel(c)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-slate-700">
                      {viewModal.order.address}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Historique de changement des états</div>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    {viewModal.order.statusHistory?.length ? (
                      viewModal.order.statusHistory.map((h) => (
                        <div key={h.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                          <span className="font-semibold">{h.status}</span>
                          <span className="text-xs text-slate-500">
                            {new Date(h.createdAt).toLocaleString("fr-FR")}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500">—</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right */}
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-slate-900">Produits</div>
                    <span className="text-xs text-slate-500">
                      {viewModal.order.items.reduce((a, it) => a + (it.quantity || 0), 0)} article(s)
                    </span>
                  </div>
                  <div className="mt-3 space-y-3">
                    {itemsToRender.map((it: any, idx: number) => (
                      <div key={it.id || idx} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
                        <div className="h-14 w-14 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                          {it.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={it.image} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-400">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          {isEdit ? (
                            <div className="grid grid-cols-3 gap-2">
                              <input
                                className={input}
                                value={it.name}
                                onChange={(e) => {
                                  const next = [...editForm.items]
                                  next[idx] = { ...next[idx], name: e.target.value }
                                  setEditForm({ ...editForm, items: next })
                                }}
                                placeholder="Nom"
                              />
                              <input
                                className={input}
                                type="number"
                                value={it.quantity}
                                onChange={(e) => {
                                  const next = [...editForm.items]
                                  next[idx] = { ...next[idx], quantity: Number(e.target.value || 0) }
                                  setEditForm({ ...editForm, items: next })
                                }}
                                placeholder="Qté"
                              />
                              <input
                                className={input}
                                type="number"
                                value={it.price}
                                onChange={(e) => {
                                  const next = [...editForm.items]
                                  next[idx] = { ...next[idx], price: Number(e.target.value || 0) }
                                  setEditForm({ ...editForm, items: next })
                                }}
                                placeholder="Prix"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="text-sm font-semibold text-slate-900">{it.name}</div>
                              <div className="text-xs text-slate-500">x{it.quantity}</div>
                            </>
                          )}
                        </div>
                        <div className="text-sm font-semibold text-slate-900">
                          {formatPrice(it.price * it.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Prix</div>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <div className="flex items-center justify-between">
                      <span>Prix des produits</span>
                      <span>{formatPrice(isEdit ? computedSubtotal : viewModal.order.subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Prix de la livraison</span>
                      <input
                        className={input}
                        type="number"
                        value={isEdit ? editForm?.shippingCost ?? 0 : viewModal.order.shippingCost ?? 0}
                        onChange={(e) => {
                          if (!isEdit) return
                          setEditForm({ ...editForm, shippingCost: Number(e.target.value || 0) })
                        }}
                        placeholder="Shipping"
                        disabled={!isEdit}
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-emerald-600">
                      <span>Prix total</span>
                      <span>{formatPrice(isEdit ? computedTotal : viewModal.order.total)}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Paiement & Livraison</div>
                  {isEdit ? (
                    <div className="mt-3 grid gap-3 text-sm">
                      <div>
                        <label className="text-xs font-semibold text-slate-500">Shipping provider</label>
                        <select
                          className={input}
                          value={editForm?.shippingProvider || ""}
                          onChange={(e) => setEditForm({ ...editForm, shippingProvider: e.target.value })}
                        >
                          <option value="">—</option>
                          <option value="YALIDINE">YALIDINE</option>
                          <option value="GUEPEX">GUEPEX</option>
                          <option value="ZR_EXPRESS">ZR_EXPRESS</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-slate-700 space-y-1">
                      {viewModal.order.shippingProvider && <div>Shipping provider: {viewModal.order.shippingProvider}</div>}
                      {viewModal.order.trackingNumber && <div>Tracking: {viewModal.order.trackingNumber}</div>}
                      {viewModal.order?.trackingNumber && viewModal.order?.shippingProvider === "GUEPEX" && (
                        <button
                          onClick={() => viewModal.order && deleteGuepexParcel(viewModal.order.id, viewModal.order.trackingNumber!)}
                          className="mt-2 inline-flex items-center justify-center rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                        >
                          RETIRER CETTE COMMANDE DE GUEPEX
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                onClick={() => setViewModal({ open: false })}
                className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-bold text-slate-900"
              >
                FERMER
              </button>
              {isEdit ? (
                <button
                  onClick={saveEdits}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
                >
                  ENREGISTRER
                </button>
              ) : (
                <button
                  onClick={() => viewModal.order && openEditModal(viewModal.order)}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
                >
                  MODIFIER LA COMMANDE
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Guepex modal */}
      {guepexModal.open && guepexModal.order && guepexForm && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setGuepexModal({ open: false })} />

          <div className="relative w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">GX</div>
                  <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">YD</div>
                  <div className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold">YL</div>
                  <div className="h-7 w-7 rounded-full border border-dashed border-slate-300 text-slate-400 flex items-center justify-center text-xs font-bold">…</div>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Ajoutez la commande{" "}
                  <span className="text-rose-600">{guepexForm.order_id}</span> à
                  {" "}Yalidine / Guepex / Yalitec et autres...
                </h3>
              </div>
              <button
                onClick={() => setGuepexModal({ open: false })}
                className="rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {guepexError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {guepexError}
              </div>
            )}

            <div className="mt-6 grid gap-3">
              <div className="grid grid-cols-[180px_1fr] gap-3 text-sm">
                <div className="text-slate-600">Wilaya de départ</div>
                <select
                  className={input}
                  value={guepexFromWilayaId || ""}
                  onChange={(e) => {
                    const selected = wilayaOptions.find((w) => String(w.code) === e.target.value)
                    setGuepexFromWilayaId(e.target.value)
                    setGuepexForm({ ...guepexForm, from_wilaya_name: selected?.name || "" })
                  }}
                >
                  <option value="">{loadingWilayas ? "Chargement..." : "Choisir une wilaya"}</option>
                  {wilayaOptions.map((w) => (
                    <option key={w.id} value={String(w.code)}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <div className="text-slate-600">Nom et prénom</div>
                <input className={input} value={`${guepexForm.firstname} ${guepexForm.familyname}`.trim()} onChange={(e) => {
                  const [first, ...rest] = e.target.value.split(" ")
                  setGuepexForm({ ...guepexForm, firstname: first || "", familyname: rest.join(" ") || "" })
                }} />
                <div className="text-slate-600">Téléphone</div>
                <input className={input} value={guepexForm.contact_phone} onChange={(e) => setGuepexForm({ ...guepexForm, contact_phone: e.target.value })} />
                <div className="text-slate-600">Wilaya</div>
                <select
                  className={input}
                  value={guepexWilayaId || ""}
                  onChange={(e) => {
                    const selected = wilayaOptions.find((w) => String(w.code) === e.target.value)
                    setGuepexWilayaId(e.target.value)
                    setGuepexForm({
                      ...guepexForm,
                      to_wilaya_name: selected?.name || "",
                      to_commune_name: "",
                      stopdesk_id: "",
                    })
                    setGuepexCenterCommuneId(null)
                  }}
                >
                  <option value="">{loadingWilayas ? "Chargement..." : "Choisir une wilaya"}</option>
                  {wilayaOptions.map((w) => (
                    <option key={w.id} value={String(w.code)}>
                      {w.name}
                    </option>
                  ))}
                </select>
                {!guepexForm.is_stopdesk && (
                  <>
                    <div className="text-slate-600">Commune</div>
                    <select
                      className={input}
                      value={guepexForm.to_commune_name || ""}
                      onChange={(e) => setGuepexForm({ ...guepexForm, to_commune_name: e.target.value })}
                      disabled={!guepexWilayaId || loadingGuepexCommunes}
                    >
                      <option value="">
                        {!guepexWilayaId
                          ? "Choisir une wilaya d'abord"
                          : loadingGuepexCommunes
                            ? "Chargement..."
                            : "Choisir une commune"}
                      </option>
                      {guepexCommunes.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <div className="text-slate-600">Lieu de livraison</div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-purple-50 text-purple-700 px-3 py-1 text-xs font-semibold">
                    {guepexForm.is_stopdesk ? "stop desk" : "à domicile"}
                  </span>
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={guepexForm.is_stopdesk}
                      onChange={(e) => {
                        setGuepexCenterCommuneId(null)
                        setGuepexForm({
                          ...guepexForm,
                          is_stopdesk: e.target.checked,
                          stopdesk_id: e.target.checked ? guepexForm.stopdesk_id : "",
                          to_commune_name: e.target.checked ? "" : guepexForm.to_commune_name,
                        })
                      }}
                    />
                    Stop desk
                  </label>
                </div>
                {guepexForm.is_stopdesk && (
                  <>
                    <div className="text-slate-600">Agence (stop desk)</div>
                    <select
                      className={input}
                      value={guepexForm.stopdesk_id || ""}
                      onChange={(e) => {
                        const selected = guepexCenters.find((c) => String(c.center_id) === e.target.value)
                        setGuepexCenterCommuneId(selected?.commune_id ? Number(selected.commune_id) : null)
                        setGuepexForm({
                          ...guepexForm,
                          stopdesk_id: e.target.value,
                          to_commune_name: selected?.commune_name || "",
                        })
                      }}
                      disabled={!guepexWilayaId || loadingGuepexCenters}
                    >
                      <option value="">
                        {!guepexWilayaId
                          ? "Choisir une wilaya d'abord"
                          : loadingGuepexCenters
                            ? "Chargement..."
                            : "Veuillez sélectionner une agence"}
                      </option>
                      {guepexCenters.map((c) => (
                        <option key={c.center_id} value={String(c.center_id)}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <div className="text-slate-600">Livraison</div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-3 py-1 text-xs font-semibold">
                    {guepexForm.freeshipping ? "livraison gratuite" : "livraison payante"}
                  </span>
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={guepexForm.freeshipping}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setGuepexForm({ ...guepexForm, freeshipping: checked })
                        if (checked) setGuepexDeliveryFee(0)
                      }}
                    />
                    Freeshipping
                  </label>
                </div>
                <div className="text-slate-600">Prix du colis</div>
                <div className="flex items-center gap-3">
                  <input type="number" className={input} value={guepexForm.price} onChange={(e) => setGuepexForm({ ...guepexForm, price: e.target.value })} />
                  <span className="text-emerald-600 font-bold">{formatPrice(Number(guepexForm.price || 0))}</span>
                </div>
                <div className="text-slate-600">Prix de livraison</div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    className={input}
                    value={guepexDeliveryFee}
                    onChange={(e) => setGuepexDeliveryFee(Number(e.target.value || 0))}
                  />
                  <span className="text-slate-500 text-xs">
                    {loadingGuepexFee ? "Calcul..." : "Depuis Guepex"}
                  </span>
                </div>
                {guepexFeeError && (
                  <div className="text-xs text-rose-600">{guepexFeeError}</div>
                )}
                <div className="text-slate-600">Prix total</div>
                <div className="flex items-center gap-3">
                  <span className="text-emerald-600 font-bold">
                    {formatPrice(Number(guepexForm.price || 0) + Number(guepexDeliveryFee || 0))}
                  </span>
                </div>
              </div>


              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={guepexForm.economic}
                  onChange={(e) => setGuepexForm({ ...guepexForm, economic: e.target.checked })}
                />
                Envoyer ce colis en mode "Économique" ?
              </label>

              <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                Certains comptes Guepex ne prennent pas en charge ou n'autorisent pas l'envoi de l'option
                "économique/express" avec les colis.
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setGuepexModal({ open: false })}
                className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-bold text-slate-900"
              >
                Annuler
              </button>
              <button
                onClick={createGuepexParcel}
                disabled={guepexLoading || Boolean(guepexFeeError)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {guepexLoading ? "Envoi..." : "Créer le colis"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
