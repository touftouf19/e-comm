// app/storefront/[subdomain]/product/[slug]/page.tsx
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import ProductOrderForm from "@/components/storefront/ProductOrderForm"
import ProductGallery from "@/components/storefront/ProductGallery"
import { Key, ReactElement, JSXElementConstructor, ReactNode, ReactPortal } from "react";

export default async function ProductPage({
  params,
}: {
  params: any
}) {
  const { subdomain, slug } = await params

  const product = await prisma.product.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      store: {
        subdomain,
        isActive: true,
      },
    },
    include: {
      store: {
        select: {
          name: true,
          subdomain: true,
          currency: true,
          primaryColor: true,
        },
      },
      category: {
        select: { name: true },
      },
      variants: true,
    },
  })

  if (!product) notFound()

  const gallery = [product.featuredImage, ...(product.images || [])].filter(Boolean) as string[]

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
      {/* Info */}
      <div className="space-y-5">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">{product.name}</h1>
          {product.category && (
            <p className="text-sm text-slate-500">
              {product.category.name}
            </p>
          )}
          <div className="text-2xl font-semibold text-[color:var(--brand)]">
            {product.price} {product.store.currency}
          </div>
          {product.quantity > 0 ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700">
              ✓ متوفر
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm text-red-700">
              غير متوفر
            </span>
          )}
        </div>

        {product.variants.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">اختر العرض</p>
            <div className="space-y-2">
              {product.variants.map((v: { id: Key | null | undefined; name: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; }) => (
                <button
                  key={v.id}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium hover:bg-slate-50"
                >
                  <span>{v.name}</span>
                  <span className="text-slate-500">{product.price} {product.store.currency}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {product.description && (
          <p className="text-sm text-slate-600">{product.description}</p>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 text-sm font-semibold text-slate-700">
            املأ الاستمارة للطلب
          </div>
          <ProductOrderForm
            store={{
              subdomain: product.store.subdomain,
              currency: product.store.currency,
              primaryColor: product.store.primaryColor,
            }}
            product={{
              id: product.id,
              name: product.name,
              price: product.price,
              quantity: product.quantity,
              featuredImage: product.featuredImage,
            }}
          />
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-slate-500">التكلفة الإجمالية</span>
            <span className="font-semibold text-[color:var(--brand)]">
              {product.price} {product.store.currency}
            </span>
          </div>
          <button
            className="mt-4 w-full rounded-xl bg-[color:var(--brand)] px-4 py-3 text-white font-semibold"
          >
            اطلب الآن
          </button>
        </div>
      </div>

      {/* Gallery */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4">
        <ProductGallery images={gallery} />
      </div>
    </div>
  )
}
