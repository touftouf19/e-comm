"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useLang } from "@/lib/lang-store"

type WilayaOpt = { id: number; code: string; name: string; nameAr?: string | null }
type CommuneOpt = { id: number; wilayaId: number; code: string; name: string; nameAr?: string | null }

type Props = {
  store: {
    subdomain: string
    currency: string
    primaryColor: string
  }
  cartItems: any[]
  total: number
}

export default function CheckoutForm({ store, cartItems, total }: Props) {
  const router = useRouter()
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
    notes: "",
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

  const setField = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setField(name, value)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.nom.trim()) newErrors.nom = "الاسم مطلوب"
    if (!formData.numeroTlf.trim()) newErrors.numeroTlf = "رقم الهاتف مطلوب"
    else if (!/^[0-9]{10}$/.test(formData.numeroTlf)) newErrors.numeroTlf = "يجب أن يكون رقم الهاتف 10 أرقام"
    if (!formData.wilayaId) newErrors.wilayaId = "الولاية مطلوبة"
    if (!formData.communeId) newErrors.communeId = "البلدية مطلوبة"
    if (!formData.adresse.trim()) newErrors.adresse = "العنوان مطلوب"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)

    try {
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
          customerNotes: formData.notes,
          items: cartItems,
          total,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "فشل إنشاء الطلب")
      }

      const data = await res.json()
      alert(`✅ تم إنشاء الطلب بنجاح!\nرقم الطلب: ${data.orderNumber}`)
      
      // Clear cart
      localStorage.removeItem(`cart:${store.subdomain}`)
      window.dispatchEvent(new Event("cart:update"))
      
      router.push(`/${store.subdomain}`)
    } catch (err: any) {
      alert(`❌ خطأ: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto space-y-4">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">📋 نموذج الطلب</h2>

      {/* Name */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">الاسم الكامل *</label>
        <input
          type="text"
          name="nom"
          value={formData.nom}
          onChange={handleChange}
          placeholder="أدخل اسمك الكامل"
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
            errors.nom ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
        />
        {errors.nom && <p className="text-red-600 text-xs mt-1">{errors.nom}</p>}
      </div>

      {/* Phone */}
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

      {/* Wilaya */}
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

      {/* Commune */}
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

      {/* Address */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">العنوان بالكامل *</label>
        <input
          type="text"
          name="adresse"
          value={formData.adresse}
          onChange={handleChange}
          placeholder="شارع، رقم البناء، إلخ..."
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
            errors.adresse ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"
          } focus:ring-2`}
        />
        {errors.adresse && <p className="text-red-600 text-xs mt-1">{errors.adresse}</p>}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">ملاحظات إضافية</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="مثل: شقة رقم، باب أزرق، إلخ..."
          rows={3}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 transition"
        />
      </div>

      {/* Order Summary */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
        <h3 className="font-semibold text-slate-900 mb-3">ملخص الطلب</h3>
        <div className="space-y-2 text-sm mb-3">
          {cartItems.map((item, i) => (
            <div key={i} className="flex justify-between text-slate-600">
              <span>{item.name} × {item.quantity}</span>
              <span>{item.price * item.quantity} {store.currency}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 pt-3">
          <div className="flex justify-between font-bold text-slate-900">
            <span>الإجمالي:</span>
            <span style={{ color: `var(--store-primary, ${store.primaryColor})` }}>
              {total} {store.currency}
            </span>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl px-4 py-3 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition"
        style={{ backgroundColor: `var(--store-primary, ${store.primaryColor})` }}
      >
        {loading ? "⏳ جاري معالجة الطلب..." : "✓ تأكيد الطلب"}
      </button>
    </form>
  )
}
