"use client"

import { useEffect, useMemo, useState } from "react"
import { Pencil, Trash2, X } from "lucide-react"
import { useSearchParams } from "next/navigation"

type StoreItem = { id: string; name: string }
type TenantItem = { id: string; name: string; subdomain: string }
type StaffItem = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  createdAt: string
  storeAccesses: { store: { id: string; name: string } }[]
}

export default function StaffsClient({ role, tenantId }: { role: string; tenantId: string }) {
  const searchParams = useSearchParams()
  const storeFromQuery = searchParams.get("storeId") || ""
  const [stores, setStores] = useState<StoreItem[]>([])
  const [staffs, setStaffs] = useState<StaffItem[]>([])
  const [tenants, setTenants] = useState<TenantItem[]>([])
  const [selectedTenantId, setSelectedTenantId] = useState<string>(tenantId || "")
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selected, setSelected] = useState<StaffItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    storeIds: [] as string[],
  })

  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    storeIds: [] as string[],
  })

  const load = async (tenantOverride?: string) => {
    setLoading(true)
    setError(null)
    try {
      const tenantQuery = role === "SUPER_ADMIN" && tenantOverride ? `?tenantId=${tenantOverride}` : ""
      const storeRes = await fetch(`/api/stores${tenantQuery}`, { cache: "no-store" })
      const storeJson = await storeRes.json().catch(() => ({}))
      if (storeRes.ok) {
        setStores(Array.isArray(storeJson?.data) ? storeJson.data : [])
      } else {
        setStores([])
        setError(storeJson?.error || "Erreur stores")
      }

      const staffRes = await fetch(`/api/staffs${tenantQuery}`, { cache: "no-store" })
      const staffJson = await staffRes.json().catch(() => ({}))
      if (staffRes.ok) {
        setStaffs(Array.isArray(staffJson?.data) ? staffJson.data : [])
      } else {
        setStaffs([])
        setError(staffJson?.error || "Erreur staffs")
      }
    } catch (e: any) {
      setError(e?.message || "Erreur")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (role === "SUPER_ADMIN") {
      fetch("/api/tenants", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => setTenants(Array.isArray(j?.data) ? j.data : []))
        .catch(() => {})
    }
  }, [role])

  useEffect(() => {
    if (role === "SUPER_ADMIN" && !selectedTenantId) {
      setStaffs([])
      setStores([])
      setLoading(false)
      return
    }
    load(selectedTenantId || undefined)
  }, [selectedTenantId])

  useEffect(() => {
    if (!storeFromQuery) return
    setForm((p) => ({ ...p, storeIds: [storeFromQuery] }))
  }, [storeFromQuery])

  const toggleStore = (id: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  const visibleStores = useMemo(() => {
    if (role === "TENANT_ADMIN" || role === "SUPER_ADMIN") return stores
    if (!storeFromQuery) return stores
    return stores.filter((s) => s.id === storeFromQuery)
  }, [stores, storeFromQuery, role])

  const storeNames = useMemo(() => {
    const map = new Map(stores.map((s) => [s.id, s.name]))
    return (accesses: StaffItem["storeAccesses"]) =>
      accesses.map((a) => map.get(a.store.id) || a.store.name).join(", ")
  }, [stores])

  const createStaff = async () => {
    if (role === "SUPER_ADMIN" && !selectedTenantId) {
      setError("Sélectionnez un tenant d'abord")
      return
    }
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/staffs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          tenantId: role === "SUPER_ADMIN" ? selectedTenantId : undefined,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || "Erreur")
      setOpen(false)
      setForm({ firstName: "", lastName: "", email: "", phone: "", password: "", storeIds: [] })
      await load(selectedTenantId || undefined)
    } catch (e: any) {
      setError(e?.message || "Erreur")
    } finally {
      setSaving(false)
    }
  }

  const openEdit = (staff: StaffItem) => {
    setSelected(staff)
    setEditForm({
      firstName: staff.firstName,
      lastName: staff.lastName,
      email: staff.email,
      phone: staff.phone,
      password: "",
      storeIds: staff.storeAccesses.map((a) => a.store.id),
    })
    setEditOpen(true)
  }

  const updateStaff = async () => {
    if (!selected) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(`/api/staffs/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || "Erreur")
      setEditOpen(false)
      setSelected(null)
      await load(selectedTenantId || undefined)
    } catch (e: any) {
      setError(e?.message || "Erreur")
    } finally {
      setSaving(false)
    }
  }

  const deleteStaff = async (id: string) => {
    if (!confirm("Supprimer ce staff ?")) return
    await fetch(`/api/staffs/${id}`, { method: "DELETE" })
    await load(selectedTenantId || undefined)
  }

  const input =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-slate-300"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion des administrateurs</h1>
          <p className="mt-1 text-sm text-slate-500">Créez des utilisateurs et limitez leurs stores.</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
        >
          + Ajouter un administrateur
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {role === "SUPER_ADMIN" && (
        <div className="rounded-2xl border bg-white p-4">
          <div className="text-sm font-semibold">Tenant</div>
          <select
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            value={selectedTenantId}
            onChange={(e) => setSelectedTenantId(e.target.value)}
          >
            <option value="">Choisir un tenant</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.subdomain})
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border bg-white p-6">Chargement...</div>
      ) : (
        <div className="rounded-2xl border bg-white p-4">
          <div className="grid grid-cols-12 text-xs font-semibold text-slate-500">
            <div className="col-span-3">Nom</div>
            <div className="col-span-3">Email</div>
            <div className="col-span-3">Stores</div>
            <div className="col-span-2">Rôle</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
          <div className="mt-3 space-y-3">
            {staffs.map((s) => (
              <div key={s.id} className="grid grid-cols-12 items-center rounded-xl border px-3 py-2 text-sm">
                <div className="col-span-3 font-semibold">{s.firstName} {s.lastName}</div>
                <div className="col-span-3">{s.email}</div>
                <div className="col-span-3 text-slate-600">{storeNames(s.storeAccesses) || "—"}</div>
                <div className="col-span-2">{s.role}</div>
                <div className="col-span-1 flex justify-end gap-2">
                  <button onClick={() => openEdit(s)} className="rounded-lg p-2 hover:bg-slate-100">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteStaff(s.id)} className="rounded-lg p-2 hover:bg-red-50 text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Ajouter un administrateur</h2>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input className={input} placeholder="Prénom" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              <input className={input} placeholder="Nom" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              <input className={input} placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className={input} placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className={input} placeholder="Mot de passe" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>

            <div className="mt-4">
              <div className="text-sm font-semibold">Stores autorisés</div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {visibleStores.length === 0 && (
                  <div className="text-sm text-slate-500">Aucun store disponible.</div>
                )}
                {visibleStores.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.storeIds.includes(s.id)}
                      onChange={() => toggleStore(s.id, form.storeIds, (v) => setForm({ ...form, storeIds: v }))}
                      disabled={role === "TENANT_USER" && Boolean(storeFromQuery)}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-bold text-slate-900">
                Annuler
              </button>
              <button
                onClick={createStaff}
                disabled={saving || (role === "SUPER_ADMIN" && !selectedTenantId)}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {saving ? "Enregistrement..." : "Créer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setEditOpen(false)} />
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Modifier l’administrateur</h2>
              <button onClick={() => setEditOpen(false)} className="rounded-lg p-2 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input className={input} placeholder="Prénom" value={editForm.firstName} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} />
              <input className={input} placeholder="Nom" value={editForm.lastName} onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })} />
              <input className={input} placeholder="E-mail" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
              <input className={input} placeholder="Téléphone" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
              <input className={input} placeholder="Nouveau mot de passe (optionnel)" type="password" value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })} />
            </div>

            <div className="mt-4">
              <div className="text-sm font-semibold">Stores autorisés</div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {visibleStores.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={editForm.storeIds.includes(s.id)}
                      onChange={() => toggleStore(s.id, editForm.storeIds, (v) => setEditForm({ ...editForm, storeIds: v }))}
                      disabled={role === "TENANT_USER" && Boolean(storeFromQuery)}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setEditOpen(false)} className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-bold text-slate-900">
                Annuler
              </button>
              <button onClick={updateStaff} disabled={saving} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
