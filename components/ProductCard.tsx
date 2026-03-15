'use client'
// components/ProductCard.tsx
import { useState } from 'react'
import Link from 'next/link'
import { createBrowserSupabase } from '@/lib/supabase'

interface Product {
  id: string
  name: string
  name_si?: string
  description?: string
  price: number
  original_price?: number
  currency: string
  duration?: string
  location?: string
  images: string[]
  rating: number
  review_count: number
  is_featured: boolean
  highlights?: string[]
}

interface Props {
  product: Product
  onCartUpdate?: () => void
}

export default function ProductCard({ product, onCartUpdate }: Props) {
  const [wishlisted, setWishlisted] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [imageError, setImageError] = useState(false)
  const supabase = createBrowserSupabase()

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setAddingToCart(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.location.href = '/login?redirect=/products'
      return
    }

    const { error } = await supabase.from('cart_items').upsert({
      user_id: user.id,
      product_id: product.id,
      quantity: 1,
    }, { onConflict: 'user_id,product_id' })

    if (!error) {
      onCartUpdate?.()
      // Brief success state
      setTimeout(() => setAddingToCart(false), 1000)
    } else {
      setAddingToCart(false)
    }
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (wishlisted) {
      await supabase.from('wishlist').delete()
        .match({ user_id: user.id, product_id: product.id })
    } else {
      await supabase.from('wishlist').insert({ user_id: user.id, product_id: product.id })
    }
    setWishlisted(!wishlisted)
  }

  const imageUrl = !imageError && product.images?.[0]
    ? product.images[0]
    : `https://images.unsplash.com/photo-1566296440929-a6a2423d91f6?w=400&h=280&fit=crop&auto=format`

  return (
    <Link href={`/products/${product.id}`} className="product-card group block">
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImageError(true)}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_featured && (
            <span className="badge-green text-xs px-2.5 py-1">⭐ Featured</span>
          )}
          {discount > 0 && (
            <span className="badge-sale text-xs px-2.5 py-1">{discount}% OFF</span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center transition-all hover:scale-110 shadow-sm"
        >
          {wishlisted ? '❤️' : '🤍'}
        </button>

        {/* Duration badge */}
        {product.duration && (
          <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full">
            ⏱️ {product.duration}
          </div>
        )}
      </div>

      <div className="p-4">
        {/* Location */}
        {product.location && (
          <p className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            {product.location}
          </p>
        )}

        {/* Product name */}
        <h3 className="font-bold text-gray-800 text-base leading-snug mb-1 group-hover:text-wa-teal transition-colors line-clamp-2">
          {product.name}
        </h3>
        {product.name_si && (
          <p className="text-xs text-gray-400 mb-2" style={{ fontFamily: "'Noto Sans Sinhala', sans-serif" }}>
            {product.name_si}
          </p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex">
            {[1,2,3,4,5].map(i => (
              <span key={i} className={`text-sm ${i <= Math.round(product.rating) ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
            ))}
          </div>
          <span className="text-xs font-semibold text-gray-600">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-gray-400">({product.review_count})</span>
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="price">LKR {product.price.toLocaleString()}</span>
              {product.original_price && (
                <span className="price-original">LKR {product.original_price.toLocaleString()}</span>
              )}
            </div>
            <p className="text-xs text-gray-400">per person</p>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={addingToCart}
            className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-70 hover:scale-110"
            style={{ background: addingToCart ? '#128C7E' : '#25D366' }}
            title="Add to cart"
          >
            {addingToCart ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </Link>
  )
}
