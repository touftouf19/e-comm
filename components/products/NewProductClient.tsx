"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { slugify } from "@/lib/slug"

type StoreOpt = { id: string; name: string }
type CatOpt = { id: string; name: string; storeId: string }

type ToastVariant = "success" | "error"

type InitialProduct = {
  id: string
  storeId: string
  categoryId?: string | null
  name: string
  slug?: string | null
  description?: string | null
  price: number
  comparePrice?: number | null
  costPrice?: number | null
  quantity: number
  status?: string | null
  featuredImage?: string | null
  images?: string[] | null
  trackInventory?: boolean
  trackInventoryByVariants?: boolean
  lowStockAlert?: number | null
  variants?: Array<{
    id?: string
    name: string
    sku?: string | null
    price?: number | null
    quantity?: number | null
    image?: string | null
  }>
  offers?: Array<{
    id?: string
    name: string
    quantity: number
    price: number
    isBest?: boolean
    freeShipping?: boolean
  }>
  colors?: Array<{
    id?: string
    name: string
    hex: string
    imageUrl?: string | null
  }>
}

type VariantItem = {
  id?: string
  name: string
  sku: string
  price: string
  quantity: string
  image: string
}

type OfferItem = {
  id?: string
  name: string
  quantity: string
  price: string
  isBest: boolean
  freeShipping: boolean
}

type ColorItem = {
  id?: string
  name: string
  hex: string
  imageUrl: string
}

export default function NewProductClient({
  stores,
  categories,
  initialProduct,
}: {
  stores: StoreOpt[]
  categories: CatOpt[]
  initialProduct?: InitialProduct | null
}) {
  const router = useRouter()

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

  const isEdit = Boolean(initialProduct)

  const [form, setForm] = useState(() => ({
    storeId: initialProduct?.storeId ?? stores[0]?.id ?? "",
    categoryId: initialProduct?.categoryId ?? "",
    name: initialProduct?.name ?? "",
    slug: initialProduct?.slug ?? "",
    description: initialProduct?.description ?? "",
    price: initialProduct?.price != null ? String(initialProduct.price) : "",
    comparePrice: initialProduct?.comparePrice != null ? String(initialProduct.comparePrice) : "",
    costPrice: initialProduct?.costPrice != null ? String(initialProduct.costPrice) : "",
    quantity: initialProduct?.quantity != null ? String(initialProduct.quantity) : "0",
    status: (initialProduct?.status as string) ?? "DRAFT",
    featuredImage: initialProduct?.featuredImage ?? "",
    imagesText: "",
    trackInventory: initialProduct?.trackInventory ?? true,
    trackInventoryByVariants: initialProduct?.trackInventoryByVariants ?? false,
    lowStockAlert: initialProduct?.lowStockAlert != null ? String(initialProduct.lowStockAlert) : "",
  }))

  const [enableOffers, setEnableOffers] = useState(
    (initialProduct?.offers?.length ?? 0) > 0
  )
  const [enableColors, setEnableColors] = useState(
    (initialProduct?.colors?.length ?? 0) > 0
  )
  const [enableVariants, setEnableVariants] = useState(
    (initialProduct?.variants?.length ?? 0) > 0
  )

  const [offers, setOffers] = useState<OfferItem[]>(
    (initialProduct?.offers ?? []).map((o) => ({
      id: o.id,
      name: o.name,
      quantity: String(o.quantity ?? ""),
      price: String(o.price ?? ""),
      isBest: Boolean(o.isBest),
      freeShipping: Boolean(o.freeShipping),
    }))
  )
  const [colors, setColors] = useState<ColorItem[]>(
    (initialProduct?.colors ?? []).map((c) => ({
      id: c.id,
      name: c.name ?? "",
      hex: c.hex ?? "",
      imageUrl: c.imageUrl ?? "",
    }))
  )
  const [variants, setVariants] = useState<VariantItem[]>(
    (initialProduct?.variants ?? []).map((v) => ({
      id: v.id,
      name: v.name ?? "",
      sku: v.sku ?? "",
      price: v.price != null ? String(v.price) : "",
      quantity: v.quantity != null ? String(v.quantity) : "",
      image: v.image ?? "",
    }))
  )

  const [uploadedImages, setUploadedImages] = useState<string[]>(
    initialProduct?.images ?? []
  )
  const [featuredImage, setFeaturedImage] = useState<string>(
    initialProduct?.featuredImage ?? ""
  )
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [errors, setErrors] = useState<Record<string, string>>({})

  const catsForStore = useMemo(() => {
    return categories.filter((c) => c.storeId === form.storeId)
  }, [categories, form.storeId])

  const input =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:focus:ring-slate-700"
  const inputErr = input + " border-red-400 focus:ring-red-200"

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.storeId) e.storeId = "Choisissez une boutique"
    if (!form.name.trim()) e.name = "Nom requis"
    if (!form.price || Number.isNaN(Number(form.price))) e.price = "Prix invalide"
    if (form.slug && !/^[a-z0-9\u0600-\u06FF-]+$/i.test(form.slug)) e.slug = "Slug invalide"
    if (Number(form.quantity) < 0) e.quantity = "Stock invalide"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onChange = (k: string, v: string) => {
    setForm((p) => {
      const next = { ...p, [k]: v }
      if (k === "name" && !p.slug) next.slug = slugify(v)
      if (k === "storeId") next.categoryId = "" // reset category if store changed
      return next
    })
    if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }))
  }

  const onToggle = (k: string, v: boolean) => {
    setForm((p) => ({ ...p, [k]: v }))
  }

  const onToggleTrackByVariants = (v: boolean) => {
    setForm((p) => ({
      ...p,
      trackInventoryByVariants: v,
      trackInventory: v ? true : p.trackInventory,
      quantity: v ? "0" : p.quantity,
    }))
  }

  const addOffer = () =>
    setOffers((prev) => [
      ...prev,
      { name: "", quantity: "1", price: "", isBest: false, freeShipping: false },
    ])
  const removeOffer = (idx: number) => setOffers((prev) => prev.filter((_, i) => i !== idx))

  const addColor = () =>
    setColors((prev) => [...prev, { name: "", hex: "#ffffff", imageUrl: "" }])
  const removeColor = (idx: number) => setColors((prev) => prev.filter((_, i) => i !== idx))

  const addVariant = () =>
    setVariants((prev) => [
      ...prev,
      { name: "", sku: "", price: "", quantity: "", image: "" },
    ])
  const removeVariant = (idx: number) =>
    setVariants((prev) => prev.filter((_, i) => i !== idx))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setIsLoading(true)
    try {
      const manualImages = form.imagesText
        ? form.imagesText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : []
      const images = [...uploadedImages, ...manualImages]

      const normalizedVariants = enableVariants
        ? variants
            .filter((v) => v.name.trim())
            .map((v) => ({
              name: v.name.trim(),
              sku: v.sku.trim() || null,
              price: v.price ? Number(v.price) : null,
              quantity: v.quantity ? Number(v.quantity) : 0,
              image: v.image.trim() || null,
            }))
        : []
      const normalizedOffers = enableOffers
        ? offers
            .filter((o) => o.name.trim())
            .map((o) => ({
              name: o.name.trim(),
              quantity: o.quantity ? Number(o.quantity) : 0,
              price: o.price ? Number(o.price) : 0,
              isBest: Boolean(o.isBest),
              freeShipping: Boolean(o.freeShipping),
            }))
        : []
      const normalizedColors = enableColors
        ? colors
            .filter((c) => c.hex.trim())
            .map((c) => ({
              name: c.name.trim(),
              hex: c.hex.trim(),
              imageUrl: c.imageUrl.trim() || null,
            }))
        : []

      const res = await fetch(isEdit ? `/api/products/${initialProduct?.id}` : "/api/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: form.storeId,
          categoryId: form.categoryId || null,
          name: form.name,
          slug: form.slug || form.name,
          description: form.description || null,
          price: Number(form.price),
          comparePrice: form.comparePrice ? Number(form.comparePrice) : null,
          costPrice: form.costPrice ? Number(form.costPrice) : null,
          quantity: Number(form.quantity || 0),
          status: form.status,
          featuredImage: featuredImage || null,
          images,
          trackInventory: form.trackInventory,
          trackInventoryByVariants: form.trackInventoryByVariants,
          lowStockAlert: form.lowStockAlert ? Number(form.lowStockAlert) : null,
          variants: normalizedVariants,
          offers: normalizedOffers,
          colors: normalizedColors,
        }),
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || "Erreur création produit")

      showToast({
        variant: "success",
        title: isEdit ? "Produit mis à jour ✅" : "Produit créé ✅",
        description: "Redirection...",
      })
      router.push("/dashboard/products")
      router.refresh()
    } catch (err: any) {
      showToast({ variant: "error", title: "Erreur", description: err?.message || "Échec" })
    } finally {
      setIsLoading(false)
    }
  }

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setUploadError(null)
    try {
      const urls: string[] = []
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append("file", file)
        fd.append("folder", "products")
        const res = await fetch("/api/upload/cloudinary", {
          method: "POST",
          body: fd,
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json?.error || "Upload failed")
        if (json?.url) urls.push(json.url)
      }

      if (urls.length > 0) {
        setUploadedImages((prev) => [...prev, ...urls])
        if (!featuredImage) setFeaturedImage(urls[0])
      }
    } catch (e: any) {
      setUploadError(e?.message || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const addManualImage = () => {
    if (!form.imagesText.trim()) return
    const list = form.imagesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
    if (list.length === 0) return
    setUploadedImages((prev) => [...prev, ...list])
    if (!featuredImage && list[0]) setFeaturedImage(list[0])
    setForm((p) => ({ ...p, imagesText: "" }))
  }

  const removeImage = (url: string) => {
    setUploadedImages((prev) => {
      const next = prev.filter((u) => u !== url)
      if (featuredImage === url) {
        setFeaturedImage(next[0] || "")
      }
      return next
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Toast */}
      {toast.open && (
        <div className="fixed top-4 right-4 z-50 w-[92vw] max-w-sm">
          <div
            className={[
              "rounded-2xl border p-4 shadow-lg bg-white dark:bg-slate-950",
              toast.variant === "success" ? "border-emerald-200" : "border-red-200",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={[
                    "text-sm font-semibold",
                    toast.variant === "success" ? "text-emerald-700" : "text-red-700",
                  ].join(" ")}
                >
                  {toast.title}
                </p>
                {toast.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{toast.description}</p>}
              </div>
              <button
                onClick={closeToast}
                className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {isEdit ? "Modifier le produit" : "Nouveau produit"}
          </h1>
          <p className="mt-2 text-slate-500">
            {isEdit ? "Mettez à jour les informations du produit." : "Créez un produit (prix, stock, images, statut)."}
          </p>
        </div>
        <Link href="/dashboard/products" className="text-sm font-semibold text-slate-900 hover:underline dark:text-white">
          ← Retour
        </Link>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Boutique *</label>
            <select
              value={form.storeId}
              onChange={(e) => onChange("storeId", e.target.value)}
              className={errors.storeId ? inputErr : input}
              disabled={isEdit}
            >
              <option value="">Choisir...</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {errors.storeId && <p className="text-sm text-red-600">{errors.storeId}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Catégorie</label>
            <select value={form.categoryId} onChange={(e) => onChange("categoryId", e.target.value)} className={input} disabled={!form.storeId}>
              <option value="">Aucune</option>
              {catsForStore.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Nom *</label>
            <input value={form.name} onChange={(e) => onChange("name", e.target.value)} className={errors.name ? inputErr : input} />
            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Slug</label>
            <input value={form.slug} onChange={(e) => onChange("slug", e.target.value)} className={errors.slug ? inputErr : input} />
            {errors.slug && <p className="text-sm text-red-600">{errors.slug}</p>}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Prix (DZD) *</label>
            <input value={form.price} onChange={(e) => onChange("price", e.target.value)} className={errors.price ? inputErr : input} />
            {errors.price && <p className="text-sm text-red-600">{errors.price}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Prix barré</label>
            <input value={form.comparePrice} onChange={(e) => onChange("comparePrice", e.target.value)} className={input} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Prix d'achat</label>
            <input value={form.costPrice} onChange={(e) => onChange("costPrice", e.target.value)} className={input} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Statut</label>
            <select value={form.status} onChange={(e) => onChange("status", e.target.value)} className={input}>
              <option value="DRAFT">Brouillon</option>
              <option value="PUBLISHED">Publié</option>
              <option value="ARCHIVED">Archivé</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Featured image (URL)</label>
            <input value={featuredImage} onChange={(e) => setFeaturedImage(e.target.value)} className={input} placeholder="https://..." />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
          <textarea value={form.description} onChange={(e) => onChange("description", e.target.value)} className={input} rows={4} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Images</label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => uploadFiles(e.target.files)}
              />
              {uploading ? "Upload..." : "Ajouter des images"}
            </label>
          </div>

          {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}

          {uploadedImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {uploadedImages.map((url) => (
                <div key={url} className="relative rounded-xl border border-slate-200 bg-white p-2">
                  <img src={url} className="h-24 w-full rounded-lg object-cover" />
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setFeaturedImage(url)}
                      className="text-xs font-semibold text-slate-600"
                    >
                      {featuredImage === url ? "Principale" : "Définir"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="text-xs text-red-600"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs text-slate-500">Ou collez des URLs (une par ligne)</label>
            <div className="flex gap-2">
              <textarea
                value={form.imagesText}
                onChange={(e) => onChange("imagesText", e.target.value)}
                className={`${input} flex-1`}
                rows={2}
                placeholder="https://..."
              />
              <button
                type="button"
                onClick={addManualImage}
                className="h-fit rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? "Enregistrement..." : isEdit ? "Enregistrer" : "Créer le produit"}
        </button>
      </form>
    </motion.div>
  )
}
