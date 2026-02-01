// app/storefront/[subdomain]/layout.tsx
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"

export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: any
}) {
  const { subdomain } = await params

  const store = await prisma.store.findFirst({
    where: {
      subdomain,
      isActive: true,
    },
    select: {
      name: true,
      subdomain: true,
      primaryColor: true,
      accentColor: true,
      currency: true,
    },
  })

  if (!store) notFound()

  return (
    <html lang="fr" dir="ltr">
      <body
        className="min-h-screen bg-[#f7f7fb] text-slate-900"
        style={
          {
            ["--brand" as any]: store.primaryColor,
            ["--brand-accent" as any]: store.accentColor,
          } as React.CSSProperties
        }
      >
        <header className="border-b bg-white">
          <div className="mx-auto max-w-6xl px-4 py-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200"
                  aria-label="Menu"
                >
                  ☰
                </button>
                <span className="text-lg font-extrabold tracking-tight text-[color:var(--brand)]">
                  {store.name}
                </span>
              </div>

              <div className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Rechercher un produit..."
                    className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 px-4 pr-10 text-sm outline-none transition focus:border-slate-300 focus:bg-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    🔍
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/cart"
                  className="inline-flex h-9 items-center justify-center rounded-full border border-slate-200 px-4 text-sm font-semibold text-[color:var(--brand)]"
                >
                  Panier
                </a>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-10">
          {children}
        </main>

        <footer className="border-t bg-white">
          <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} {store.name}
          </div>
        </footer>
      </body>
    </html>
  )
}
