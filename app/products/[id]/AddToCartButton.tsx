'use client'
// app/products/[id]/AddToCartButton.tsx
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase'

interface Props {
  product: {
    id: string
    name: string
    price: number
    max_guests?: number
  }
}

export default function AddToCartButton({ product }: Props) {
  const [guestCount, setGuestCount] = useState(1)
  const [travelDate, setTravelDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(false)
  const router = useRouter()
  const supabase = createBrowserSupabase()

  const handleAddToCart = async () => {
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login?redirect=' + encodeURIComponent(window.location.pathname))
      return
    }

    const { error } = await supabase.from('cart_items').upsert({
      user_id: user.id,
      product_id: product.id,
      quantity: 1,
      guest_count: guestCount,
      travel_date: travelDate || null,
    }, { onConflict: 'user_id,product_id' })

    setLoading(false)
    if (!error) {
      setAdded(true)
      setTimeout(() => setAdded(false), 3000)
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-4">
      {/* Guest count & Date */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Guests</label>
          <div className="flex items-center gap-2 border-2 border-gray-200 rounded-xl px-3 py-2">
            <button
              onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
              className="qty-btn"
            >−</button>
            <span className="flex-1 text-center font-bold text-gray-700">{guestCount}</span>
            <button
              onClick={() => setGuestCount(Math.min(product.max_guests || 20, guestCount + 1))}
              className="qty-btn"
            >+</button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Travel Date</label>
          <input
            type="date"
            value={travelDate}
            onChange={e => setTravelDate(e.target.value)}
            min={today}
            className="input py-2.5"
          />
        </div>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between py-2 px-4 bg-gray-50 rounded-xl">
        <span className="text-sm font-semibold text-gray-600">Total ({guestCount} guest{guestCount > 1 ? 's' : ''})</span>
        <span className="font-bold text-lg" style={{ color: 'var(--wa-dark)' }}>
          LKR {(product.price * guestCount).toLocaleString()}
        </span>
      </div>

      {/* Add to Cart */}
      <button
        onClick={handleAddToCart}
        disabled={loading || added}
        className="btn-primary w-full py-4 rounded-xl text-base disabled:opacity-70"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Adding to cart...
          </span>
        ) : added ? (
          <span className="flex items-center justify-center gap-2">✓ Added to Cart!</span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            🛒 Add to Cart
          </span>
        )}
      </button>
    </div>
  )
}
