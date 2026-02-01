// app/storefront/[subdomain]/page.tsx
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Key, ReactElement, JSXElementConstructor, ReactNode, ReactPortal } from "react"

export default async function StorefrontHome({
  params,
}: {
  params: any
}) {
  const { subdomain } = await params

  const store = await prisma.store.findFirst({
    where: { subdomain, isActive: true },
    select: { id: true, name: true, currency: true },
  })

  if (!store) notFound()

  const products = await prisma.product.findMany({
    where: { storeId: store.id, status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    take: 24,
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[color:var(--brand)]">منتجاتنا</h2>
          <p className="mt-1 text-sm text-slate-500">
            اكتشف أفضل المنتجات بأفضل الأسعار
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
          ♥️
        </span>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
          Aucun produit publié pour le moment.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p: { id: Key | null | undefined; slug: any; featuredImage: any; images: any[]; name: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; price: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined }) => (
            <Link
              key={p.id}
              href={`/${p.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#f4f4f8] p-3">
                <div className="aspect-square overflow-hidden rounded-xl bg-white">
                  <img
                    src={p.featuredImage || p.images?.[0] || "/placeholder.png"}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold line-clamp-1">{p.name}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {p.price} {store.currency}
                  </p>
                </div>
                <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-[color:var(--brand)]">
                  + عرض
                </span>
              </div>
              <button className="mt-3 w-full rounded-xl border border-slate-200 bg-white py-2 text-sm font-semibold text-[color:var(--brand)] transition hover:bg-slate-50">
                اطلب
              </button>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
