"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { Upload, Trash2 } from "lucide-react"
import { slugify } from "@/lib/slug"

type StoreOpt = { id: string; name: string }

type InitialCategory = {
  id: string
  storeId: string
  name: string
  slug: string
  image?: string | null
  isActive: boolean
}

type ToastVariant = "success" | "error"

export default function NewCategoryClient({
  stores,
  initialCategory,
  currentStoreId,
}: {
  stores: StoreOpt[]
  initialCategory?: InitialCategory | null
  currentStoreId?: string
}) {
  const router = useRouter()
  const isEdit = Boolean(initialCategory)

  const [form, setForm] = useState(() => ({
    storeId: initialCategory?.storeId ?? currentStoreId ?? stores[0]?.id ?? "",
    name: initialCategory?.name ?? "",
    slug: initialCategory?.slug ?? "",
    isActive: initialCategory?.isActive ?? true,
  }))
  const [image, setImage] = useState<string>(initialCategory?.image ?? "")
  const [uploading, setUploading] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ open: boolean; variant: ToastVariant; title: string; description?: string }>({
    open: false,
    variant: "success",
    title: "",
  })

  const showToast = (payload: Omit<typeof toast, "open">) => {
    setToast({ open: true, ...payload })
    window.clearTimeout((showToast as any)._t)
    ;(showToast as any)._t = window.setTimeout(() => setToast((t) => ({ ...t, open: false })), 3500)
  }

  const input =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-slate-300"

  const uploadFile = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("folder", "categories")
      const res = await fetch("/api/upload/cloudinary", { method: "POST", body: fd })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || "Upload failed")
      if (json?.url) setImage(json.url)
    } catch (e: any) {
      setError(e?.message || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.storeId || !form.name.trim()) {
      setError("Nom requis")
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch(isEdit ? `/api/categories/${initialCategory?.id}` : "/api/categories", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: form.storeId,
          name: form.name.trim(),
          slug: form.slug ? form.slug.trim() : slugify(form.name),
          image: image || null,
          isActive: form.isActive,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || "Erreur catégorie")

      showToast({
        variant: "success",
        title: isEdit ? "Catégorie mise à jour ✅" : "Catégorie créée ✅",
        description: "Redirection...",
      })
      router.push("/dashboard/categories")
      router.refresh()
    } catch (e: any) {
      showToast({ variant: "error", title: "Erreur", description: e?.message || "Échec" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {toast.open && (
        <div className="fixed top-4 right-4 z-50 w-[92vw] max-w-sm">
          <div
            className={[
              "rounded-2xl border p-4 shadow-lg bg-white",
              toast.variant === "success" ? "border-emerald-200" : "border-red-200",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={["text-sm font-semibold", toast.variant === "success" ? "text-emerald-700" : "text-red-700"].join(" ")}>
                  {toast.title}
                </p>
                {toast.description && <p className="mt-1 text-sm text-slate-600">{toast.description}</p>}
              </div>
              <button className="text-slate-500" onClick={() => setToast((t) => ({ ...t, open: false }))}>
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 text-slate-700">
        <Link href="/dashboard/categories" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900">
          ← Retour
        </Link>
      </div>

      <div className="flex items-end justify-between">
        <h1 className="text-3xl font-bold text-slate-900">
          Ajoutez une nouvelle <span className="text-rose-600">catégorie</span>
        </h1>
      </div>

      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Générale</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Nom de la catégorie</label>
              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value, slug: p.slug || slugify(e.target.value) }))}
                className={input}
                placeholder="Nom de la catégorie"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              <span className="text-sm text-slate-700">Rendre cette catégorie visible sur votre boutique ?</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Photo</h2>
          <p className="mt-1 text-sm text-slate-500">Il est préférable que la photo de la catégorie soit de forme carrée, par exemple 450x450px.</p>

          <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
            {image ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="Category" className="mx-auto max-h-64 rounded-xl object-cover" />
                <button
                  type="button"
                  onClick={() => setImage("")}
                  className="absolute top-2 right-2 rounded-full bg-white p-2 shadow"
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 py-8 text-slate-500">
                <Upload className="h-6 w-6" />
                <span className="text-sm">Cliquez ici pour télécharger un fichier.</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) uploadFile(file)
                  }}
                />
              </label>
            )}
          </div>
          {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        </div>

        <div className="lg:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
          >
            {isEdit ? "Enregistrer" : "Ajouter"}
          </button>
        </div>
      </form>
    </motion.div>
  )
}

