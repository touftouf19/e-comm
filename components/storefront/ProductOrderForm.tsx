"use client"

import { useEffect, useMemo, useState } from "react"
import { useLang } from "@/lib/lang-store"

type WilayaOpt = { id: number; code: string; name: string; nameAr?: string | null }
type CommuneOpt = { id: number; wilayaId: number; code: string; name: string; nameAr?: string | null }

type Props = {
  store: {
    subdomain: string
    currency: string
    primaryColor: string
  }
  product: {
    id: string
    name: string
    price: number
    quantity: number
    featuredImage?: string | null
  }
}

export default function ProductOrderForm({ store, product }: Props) {
  const { lang } = useLang()
  const [loading, setLoading] = useState(false)
  const [loadingWilayas, setLoadingWilayas] = useState(false)
  const [loadingCommunes, setLoadingCommunes] = useState(false)
  const [wilayas, setWilayas] = useState<WilayaOpt[]>([])
  const [communes, setCommunes] = useState<CommuneOpt[]>([])
  const [formData, setFormData] = useState({
    nom: "",
    numeroTlf: "",
    wilayaId: "",
    communeId: "",
    adresse: "",
    quantity: 1,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    let mounted = true
    const loadWilayas = async () => {
      try {
        setLoadingWilayas(true)
        const res = await fetch("/api/wilayas")
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setWilayas(Array.isArray(data?.data) ? data.data : [])
      } finally {
        if (mounted) setLoadingWilayas(false)
      }
    }
    loadWilayas()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true
    const loadCommunes = async () => {
      if (!formData.wilayaId) {
        setCommunes([])
        return
      }
      try {
        setLoadingCommunes(true)
        const res = await fetch(`/api/communes?wilayaId=${formData.wilayaId}`)
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setCommunes(Array.isArray(data?.data) ? data.data : [])
      } finally {
        if (mounted) setLoadingCommunes(false)
      }
    }
    loadCommunes()
    return () => {
      mounted = false
    }
  }, [formData.wilayaId])

  const getWilayaLabel = (w: WilayaOpt) => (lang === "ar" ? w.nameAr || w.name : w.name)
  const getCommuneLabel = (c: CommuneOpt) => (lang === "ar" ? c.nameAr || c.name : c.name)

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => String(w.id) === formData.wilayaId),
    [wilayas, formData.wilayaId]
  )
  const selectedCommune = useMemo(
    () => communes.find((c) => String(c.id) === formData.communeId),
    [communes, formData.communeId]
  )

  const setField = (name: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setField(name, name === "quantity" ? Number(value) : value)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.nom.trim()) newErrors.nom = "الاسم مطلوب"
    if (!formData.numeroTlf.trim()) newErrors.numeroTlf = "رقم الهاتف مطلوب"
    else if (!/^[0-9]{10}$/.test(formData.numeroTlf)) {
      newErrors.numeroTlf = "يجب أن يكون رقم الهاتف 10 أرقام"
    }
    if (!formData.wilayaId) newErrors.wilayaId = "الولاية مطلوبة"
    if (!formData.communeId) newErrors.communeId = "البلدية مطلوبة"
    if (!formData.adresse.trim()) newErrors.adresse = "العنوان مطلوب"
    if (!Number.isFinite(formData.quantity) || formData.quantity < 1) {
      newErrors.quantity = "الكمية غير صالحة"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    try {
      const total = product.price * formData.quantity
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSubdomain: store.subdomain,
          customerName: formData.nom,
          customerPhone: formData.numeroTlf,
          wilayaId: selectedWilaya?.id,
          communeId: selectedCommune?.id,
          wilaya: selectedWilaya ? getWilayaLabel(selectedWilaya) : "",
          commune: selectedCommune ? getCommuneLabel(selectedCommune) : "",
          address: formData.adresse,
          items: [
            {
              productId: product.id,
              name: product.name,
              price: product.price,
              quantity: formData.quantity,
              image: product.featuredImage || null,
            },
          ],
          total,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "فشل إنشاء الطلب")
      }

      const data = await res.json()
      alert(`✅ تم إنشاء الطلب بنجاح!\nرقم الطلب: ${data.orderNumber}`)
    } catch (err: any) {
      alert(`❌ خطأ: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const outOfStock = product.quantity <= 0
  const maxQty = product.quantity > 0 ? product.quantity : 1

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <h2 className="text-lg font-bold text-slate-900">طلب سريع</h2>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">الاسم *</label>
        <input
          type="text"
          name="nom"
          value={formData.nom}
          onChange={handleChange}
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
            errors.nom ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
        />
        {errors.nom && <p className="text-red-600 text-xs mt-1">{errors.nom}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">رقم الهاتف *</label>
        <input
          type="tel"
          name="numeroTlf"
          value={formData.numeroTlf}
          onChange={handleChange}
          placeholder="0123456789"
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
            errors.numeroTlf ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
        />
        {errors.numeroTlf && <p className="text-red-600 text-xs mt-1">{errors.numeroTlf}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">الولاية *</label>
        <select
          name="wilayaId"
          value={formData.wilayaId}
          onChange={(e) => {
            setField("wilayaId", e.target.value)
            setField("communeId", "")
          }}
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-white outline-none transition ${
            errors.wilayaId ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
          disabled={loadingWilayas}
        >
          <option value="">{loadingWilayas ? "جاري التحميل..." : "اختر الولاية"}</option>
          {wilayas.map((w) => (
            <option key={w.id} value={w.id}>
              {getWilayaLabel(w)}
            </option>
          ))}
        </select>
        {errors.wilayaId && <p className="text-red-600 text-xs mt-1">{errors.wilayaId}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">البلدية *</label>
        <select
          name="communeId"
          value={formData.communeId}
          onChange={(e) => setField("communeId", e.target.value)}
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-white outline-none transition ${
            errors.communeId ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
          disabled={!formData.wilayaId || loadingCommunes}
        >
          <option value="">
            {!formData.wilayaId
              ? "اختر الولاية أولاً"
              : loadingCommunes
              ? "جاري التحميل..."
              : "اختر البلدية"}
          </option>
          {communes.map((c) => (
            <option key={c.id} value={c.id}>
              {getCommuneLabel(c)}
            </option>
          ))}
        </select>
        {errors.communeId && <p className="text-red-600 text-xs mt-1">{errors.communeId}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">العنوان *</label>
        <input
          type="text"
          name="adresse"
          value={formData.adresse}
          onChange={handleChange}
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
            errors.adresse ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
        />
        {errors.adresse && <p className="text-red-600 text-xs mt-1">{errors.adresse}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">الكمية *</label>
        <input
          type="number"
          name="quantity"
          min={1}
          max={maxQty}
          value={formData.quantity}
          onChange={handleChange}
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
            errors.quantity ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
        />
        {errors.quantity && <p className="text-red-600 text-xs mt-1">{errors.quantity}</p>}
      </div>

      <button
        type="submit"
        disabled={loading || outOfStock}
        className="w-full rounded-xl px-4 py-3 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition"
        style={{ backgroundColor: `var(--store-primary, ${store.primaryColor})` }}
      >
        {outOfStock
          ? "غير متوفر حاليا"
          : loading
          ? "⏳ جاري معالجة الطلب..."
          : "✓ تأكيد الطلب"}
      </button>
    </form>
  )
}
