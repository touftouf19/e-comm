"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLang } from "@/lib/lang-store"
import { t } from "@/lib/i18n"

type StoreSettings = {
  id: string
  name: string
  subdomain: string
  description: string | null
  logo: string | null
  favicon: string | null
  primaryColor: string | null
  secondaryColor: string | null
  accentColor: string | null
  currency: string | null
  taxRate: number | null
  metaTitle: string | null
  metaDescription: string | null
  fontFamily: string | null
  isActive: boolean
}

export default function StoreSettingsClient({ store }: { store: StoreSettings }) {
  const router = useRouter()
  const { lang } = useLang()
  const [saving, setSaving] = useState(false)
  const originalSubdomain = store.subdomain
  const [form, setForm] = useState({
    name: store.name || "",
    subdomain: store.subdomain || "",
    description: store.description || "",
    logo: store.logo || "",
    favicon: store.favicon || "",
    primaryColor: store.primaryColor || "#000000",
    secondaryColor: store.secondaryColor || "#ffffff",
    accentColor: store.accentColor || "#0066cc",
    currency: store.currency || "DZD",
    taxRate: Number(store.taxRate ?? 0),
    metaTitle: store.metaTitle || "",
    metaDescription: store.metaDescription || "",
    fontFamily: store.fontFamily || "Inter",
    isActive: Boolean(store.isActive),
  })

  const onChange = (k: keyof typeof form, v: any) => {
    setForm((p) => ({ ...p, [k]: v }))
  }

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/stores/${originalSubdomain}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          subdomain: form.subdomain,
          description: form.description || null,
          logo: form.logo || null,
          favicon: form.favicon || null,
          primaryColor: form.primaryColor,
          secondaryColor: form.secondaryColor,
          accentColor: form.accentColor,
          currency: form.currency,
          taxRate: Number(form.taxRate || 0),
          metaTitle: form.metaTitle || null,
          metaDescription: form.metaDescription || null,
          fontFamily: form.fontFamily || null,
          isActive: form.isActive,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Erreur sauvegarde")
      if (form.subdomain && form.subdomain !== originalSubdomain) {
        router.push(`/dashboard/stores/${form.subdomain}/settings`)
      }
      router.refresh()
      alert("✅ Store mis à jour")
    } catch (err: any) {
      alert(`❌ ${err.message || "Erreur"}`)
    } finally {
      setSaving(false)
    }
  }

  const input =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-slate-300"

  return (
    <form onSubmit={onSave} className="space-y-8">
      <section id="logo" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Logo</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            className={input}
            placeholder="Logo URL"
            value={form.logo}
            onChange={(e) => onChange("logo", e.target.value)}
          />
          <input
            className={input}
            placeholder="Favicon URL"
            value={form.favicon}
            onChange={(e) => onChange("favicon", e.target.value)}
          />
        </div>
      </section>

      <section id="theme" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Theme</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            className={input}
            placeholder="Primary color"
            value={form.primaryColor}
            onChange={(e) => onChange("primaryColor", e.target.value)}
          />
          <input
            className={input}
            placeholder="Secondary color"
            value={form.secondaryColor}
            onChange={(e) => onChange("secondaryColor", e.target.value)}
          />
          <input
            className={input}
            placeholder="Accent color"
            value={form.accentColor}
            onChange={(e) => onChange("accentColor", e.target.value)}
          />
        </div>
      </section>

      <section id="home" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Page d&apos;accueil</h2>
        <div className="mt-4 grid gap-3">
          <input
            className={input}
            placeholder="Meta title"
            value={form.metaTitle}
            onChange={(e) => onChange("metaTitle", e.target.value)}
          />
          <textarea
            className={input}
            placeholder="Meta description"
            value={form.metaDescription}
            onChange={(e) => onChange("metaDescription", e.target.value)}
            rows={3}
          />
        </div>
      </section>

      <section id="contact" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">{t(lang, "contactInfo", "Informations de contact")}</h2>
        <p className="mt-2 text-sm text-slate-500">Bientot disponible.</p>
      </section>

      <section id="faqs" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">{t(lang, "faqs", "FAQs")}</h2>
        <p className="mt-2 text-sm text-slate-500">Bientot disponible.</p>
      </section>

      <section id="about" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">{t(lang, "about", "A propos")}</h2>
        <textarea
          className={input}
          placeholder="Description"
          value={form.description}
          onChange={(e) => onChange("description", e.target.value)}
          rows={4}
        />
      </section>

      <section id="form" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">{t(lang, "formSettings", "Parametre de formulaire")}</h2>
        <p className="mt-2 text-sm text-slate-500">Bientot disponible.</p>
      </section>

      <section id="cart" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">{t(lang, "cartSettings", "Panier d'achat")}</h2>
        <p className="mt-2 text-sm text-slate-500">Bientot disponible.</p>
      </section>

      <section id="store" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">{t(lang, "storeSettingsSection", "Parametre de la boutique")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            className={input}
            placeholder="Nom"
            value={form.name}
            onChange={(e) => onChange("name", e.target.value)}
          />
          <input
            className={input}
            placeholder="Sous-domaine"
            value={form.subdomain}
            onChange={(e) => onChange("subdomain", e.target.value)}
          />
          <input
            className={input}
            placeholder="Currency (ex: DZD)"
            value={form.currency}
            onChange={(e) => onChange("currency", e.target.value)}
          />
          <input
            className={input}
            type="number"
            placeholder="Tax rate"
            value={form.taxRate}
            onChange={(e) => onChange("taxRate", e.target.value)}
          />
          <input
            className={input}
            placeholder="Font family"
            value={form.fontFamily}
            onChange={(e) => onChange("fontFamily", e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => onChange("isActive", e.target.checked)}
            />
            Actif
          </label>
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {saving ? "Sauvegarde..." : t(lang, "save", "Enregistrer les modifications")}
      </button>
    </form>
  )
}
