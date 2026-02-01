'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import CheckoutForm from '@/components/storefront/CheckoutForm'

export default function CartPage() {
  const router = useRouter()
  const params = useParams()
  const subdomain = params.subdomain as string
  const [cartItems, setCartItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [store, setStore] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load store info
    fetch(`/api/stores/${subdomain}`)
      .then(r => r.json())
      .then(data => setStore(data))
      .catch(err => console.error(err))

    // Load cart from localStorage
    const cart = JSON.parse(localStorage.getItem(`cart:${subdomain}`) || '[]')
    setCartItems(cart)

    // Calculate total
    const cartTotal = cart.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    setTotal(cartTotal)

    setLoading(false)
  }, [subdomain])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mb-4"></div>
          <p className="text-slate-600">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!store) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">❌ المتجر غير موجود</p>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600 mb-4">🛒 سلتك فارغة</p>
        <button
          onClick={() => router.push(`/${subdomain}`)}
          className="rounded-xl bg-slate-900 text-white px-6 py-2 hover:bg-slate-800 transition"
        >
          العودة للمتجر
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="rounded-3xl border bg-white p-6">
        <h1 className="text-3xl font-bold">🛒 سلة التسوق</h1>
        <p className="mt-2 text-slate-600">{store.name}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 mb-4">منتجاتك ({cartItems.length})</h2>
          {cartItems.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-4 flex gap-4"
            >
              <div className="w-20 h-20 rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden">
                <img
                  src={item.image || '/placeholder.png'}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{item.name}</h3>
                <p className="text-sm text-slate-600 mt-1">
                  {item.price} {store.currency} × {item.quantity}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">
                  {item.price * item.quantity} {store.currency}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Checkout Form */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sticky top-20">
            <CheckoutForm
              store={store}
              cartItems={cartItems}
              total={total}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
