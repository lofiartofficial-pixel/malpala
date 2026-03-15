// app/cart/page.tsx
import { createServerSupabase } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import CartClient from './CartClient'

export default async function CartPage() {
  const supabase = createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/cart')

  const { data: cartItems } = await supabase
    .from('cart_items')
    .select('*, products(id, name, name_si, price, original_price, images, duration, location, max_guests)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const total = cartItems?.reduce((sum, item) => {
    return sum + (item.products?.price || 0) * (item.guest_count || 1)
  }, 0) || 0

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="section-title mb-2">Your Cart 🛒</h1>
      <p className="text-gray-500 mb-8">{cartItems?.length || 0} item{cartItems?.length !== 1 ? 's' : ''}</p>

      {cartItems && cartItems.length > 0 ? (
        <CartClient cartItems={cartItems} total={total} />
      ) : (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🛒</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">Your cart is empty</h3>
          <p className="text-gray-500 mb-6">Start exploring Sri Lanka's best travel packages!</p>
          <Link href="/products" className="btn-primary px-8 py-3 rounded-xl">
            Browse Packages
          </Link>
        </div>
      )}
    </main>
  )
}
