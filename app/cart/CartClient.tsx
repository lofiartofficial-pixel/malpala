'use client'
// app/cart/CartClient.tsx
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createBrowserSupabase } from '@/lib/supabase'

interface CartItem {
  id: string
  guest_count: number
  travel_date: string | null
  products: {
    id: string
    name: string
    name_si: string | null
    price: number
    original_price: number | null
    images: string[]
    duration: string | null
    location: string | null
  }
}

interface Props {
  cartItems: CartItem[]
  total: number
}

export default function CartClient({ cartItems: initialItems, total: initialTotal }: Props) {
  const [items, setItems] = useState(initialItems)
  const [checkingOut, setCheckingOut] = useState(false)
  const router = useRouter()
  const supabase = createBrowserSupabase()

  const total = items.reduce((sum, item) => sum + (item.products?.price || 0) * (item.guest_count || 1), 0)

  const removeItem = async (itemId: string) => {
    await supabase.from('cart_items').delete().eq('id', itemId)
    setItems(prev => prev.filter(i => i.id !== itemId))
  }

  const updateGuests = async (itemId: string, newCount: number) => {
    if (newCount < 1) return
    await supabase.from('cart_items').update({ guest_count: newCount }).eq('id', itemId)
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, guest_count: newCount } : i))
  }

  const handleCheckout = async () => {
    setCheckingOut(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // Create order
    const { data: order, error } = await supabase.from('orders').insert({
      user_id: user.id,
      total_amount: total,
      currency: 'LKR',
      status: 'pending',
      payment_status: 'unpaid',
    }).select().single()

    if (error || !order) { setCheckingOut(false); return }

    // Create order items
    await supabase.from('order_items').insert(
      items.map(item => ({
        order_id: order.id,
        product_id: item.products.id,
        quantity: item.guest_count,
        price: item.products.price,
      }))
    )

    // Clear cart
    await supabase.from('cart_items').delete().eq('user_id', user.id)

    // Send WhatsApp notification
    const { data: profile } = await supabase.from('profiles').select('phone').eq('id', user.id).single()
    if (profile?.phone) {
      await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'order_confirmation',
          data: {
            id: order.id,
            phone: profile.phone,
            items: items.map(i => ({ name: i.products.name })),
            guestCount: items.reduce((s, i) => s + i.guest_count, 0),
            total,
            travelDate: items[0]?.travel_date,
          }
        })
      }).catch(() => {}) // Non-critical
    }

    router.push(`/orders/${order.id}?success=true`)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

      {/* Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        {items.map(item => (
          <div key={item.id} className="card p-4 flex gap-4">
            <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0">
              <img
                src={item.products.images?.[0] || 'https://images.unsplash.com/photo-1566296440929-a6a2423d91f6?w=200&h=150&fit=crop'}
                alt={item.products.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-800 text-sm leading-tight mb-1 line-clamp-2">
                {item.products.name}
              </h3>
              <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-3">
                {item.products.location && <span>📍 {item.products.location}</span>}
                {item.products.duration && <span>⏱️ {item.products.duration}</span>}
                {item.travel_date && <span>📅 {new Date(item.travel_date).toLocaleDateString()}</span>}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={() => updateGuests(item.id, item.guest_count - 1)} className="qty-btn w-7 h-7 text-sm">−</button>
                  <span className="text-sm font-bold w-6 text-center">{item.guest_count}</span>
                  <button onClick={() => updateGuests(item.id, item.guest_count + 1)} className="qty-btn w-7 h-7 text-sm">+</button>
                  <span className="text-xs text-gray-400">guests</span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm" style={{ color: 'var(--wa-dark)' }}>
                    LKR {(item.products.price * item.guest_count).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">LKR {item.products.price.toLocaleString()} / person</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => removeItem(item.id)}
              className="shrink-0 text-gray-300 hover:text-red-400 transition-colors p-1"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <div className="card p-6 sticky top-20">
          <h3 className="font-bold text-gray-800 text-lg mb-4">Order Summary</h3>

          <div className="space-y-3 mb-6">
            {items.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600 truncate mr-2">{item.products.name.slice(0, 25)}{item.products.name.length > 25 ? '...' : ''}</span>
                <span className="font-medium shrink-0">LKR {(item.products.price * item.guest_count).toLocaleString()}</span>
              </div>
            ))}
            <div className="border-t pt-3 flex justify-between font-bold text-base">
              <span>Total</span>
              <span style={{ color: 'var(--wa-dark)' }}>LKR {total.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={checkingOut}
            className="btn-primary w-full py-4 rounded-xl text-base mb-3 disabled:opacity-70"
          >
            {checkingOut ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Processing...
              </span>
            ) : '✅ Place Order'}
          </button>

          <a
            href={`https://wa.me/94771234567?text=Hi!%20I%20want%20to%20book%20these%20packages%20worth%20LKR%20${total.toLocaleString()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp w-full justify-center py-3 rounded-xl"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Order via WhatsApp
          </a>

          <Link href="/products" className="block text-center text-sm text-wa-teal hover:underline mt-4">
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
