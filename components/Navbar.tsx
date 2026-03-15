'use client'
// components/Navbar.tsx
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase'
import { User } from '@supabase/supabase-js'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const [cartCount, setCartCount] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const supabase = createBrowserSupabase()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Get current user
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user || null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (user) {
      // Fetch cart count
      supabase
        .from('cart_items')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .then(({ count }) => setCartCount(count || 0))
    }
  }, [user])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full bg-wa-green flex items-center justify-center text-white font-bold text-lg">V</div>
          <span className="text-white font-display font-bold text-xl hidden sm:block">visituru</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search packages, tours, hotels..."
              className="w-full pl-4 pr-10 py-2 rounded-full bg-white/15 text-white placeholder-white/60 border border-white/20 focus:outline-none focus:bg-white/25 text-sm"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
        </form>

        {/* Nav Actions */}
        <div className="flex items-center gap-2">

          {/* Categories */}
          <Link href="/products" className="hidden lg:flex items-center gap-1 text-white/80 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/10 transition-all">
            🏝️ Packages
          </Link>

          {/* Cart */}
          <Link href="/cart" className="relative p-2 text-white/80 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 8H4L5 9z" />
            </svg>
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount > 9 ? '9+' : cartCount}</span>
            )}
          </Link>

          {/* User Menu */}
          {user ? (
            <div className="relative group">
              <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-white/10 transition-all">
                <div className="w-8 h-8 rounded-full bg-wa-green flex items-center justify-center text-white font-bold text-sm">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
              </button>
              {/* Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-wa-lg overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="px-4 py-3 border-b bg-gray-50">
                  <p className="text-xs text-gray-500">Signed in as</p>
                  <p className="text-sm font-semibold text-gray-800 truncate">{user.email}</p>
                </div>
                <Link href="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <span>👤</span> My Profile
                </Link>
                <Link href="/orders" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <span>📦</span> My Orders
                </Link>
                <Link href="/wishlist" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <span>❤️</span> Wishlist
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t"
                >
                  <span>🚪</span> Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="text-white/80 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/10 transition-all hidden sm:block">
                Login
              </Link>
              <Link href="/register" className="btn-primary text-sm py-2 px-4 rounded-full">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-white/80 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-wa-dark border-t border-white/10 px-4 py-3 space-y-2 animate-slide-up">
          <form onSubmit={handleSearch} className="flex gap-2 mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="flex-1 px-4 py-2 rounded-full bg-white/15 text-white placeholder-white/60 border border-white/20 text-sm focus:outline-none"
            />
            <button type="submit" className="btn-primary py-2 px-4 rounded-full text-sm">Go</button>
          </form>
          <Link href="/products" className="block text-white/80 hover:text-white py-2 text-sm" onClick={() => setMenuOpen(false)}>
            🏝️ All Packages
          </Link>
          <Link href="/products?category=tours" className="block text-white/80 hover:text-white py-2 text-sm" onClick={() => setMenuOpen(false)}>
            🗺️ Tours
          </Link>
          <Link href="/products?category=hotels" className="block text-white/80 hover:text-white py-2 text-sm" onClick={() => setMenuOpen(false)}>
            🏨 Hotels
          </Link>
          <Link href="/products?category=adventure" className="block text-white/80 hover:text-white py-2 text-sm" onClick={() => setMenuOpen(false)}>
            🧗 Adventure
          </Link>
        </div>
      )}
    </nav>
  )
}
