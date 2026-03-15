// app/page.tsx - Visituru Homepage
import Link from 'next/link'
import { createServerSupabase } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'

export default async function HomePage() {
  const supabase = createServerSupabase()

  // Fetch featured products
  const { data: featured } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .eq('is_available', true)
    .limit(6)

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .limit(8)

  return (
    <main className="min-h-screen">

      {/* ============ HERO SECTION ============ */}
      <section className="hero pt-16">
        <div className="wa-pattern-overlay"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-1.5 rounded-full text-white/90 text-sm mb-6 border border-white/20">
            <span className="w-2 h-2 rounded-full bg-wa-green animate-pulse"></span>
            Sri Lanka's #1 Travel Marketplace
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight">
            Explore the
            <span className="block" style={{ color: '#DCF8C6' }}>Pearl of Asia</span>
          </h1>
          <p className="text-white/80 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Discover breathtaking tours, beach escapes, wildlife safaris, and cultural experiences across Sri Lanka 🌴
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products" className="btn-primary text-lg px-8 py-4 rounded-2xl">
              🏝️ Browse Packages
            </Link>
            <Link href="/products?category=tours" className="btn-outline text-lg px-8 py-4 rounded-2xl border-white text-white hover:bg-white hover:text-wa-dark">
              🗺️ Plan a Tour
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { num: '500+', label: 'Packages' },
              { num: '50K+', label: 'Happy Travelers' },
              { num: '4.9★', label: 'Rating' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-white">{stat.num}</p>
                <p className="text-white/60 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 40C240 80 480 0 720 40C960 80 1200 0 1440 40V80H0V40Z" fill="#f8faf8"/>
          </svg>
        </div>
      </section>

      {/* ============ SEARCH BAR ============ */}
      <section className="max-w-3xl mx-auto px-4 -mt-4 relative z-20">
        <form action="/products" method="get" className="bg-white rounded-2xl p-4 shadow-wa-lg flex flex-col md:flex-row gap-3">
          <input
            name="search"
            type="text"
            placeholder="🔍  Where do you want to go?"
            className="input flex-1"
          />
          <select name="category" className="input md:w-48">
            <option value="">All Categories</option>
            {categories?.map(cat => (
              <option key={cat.id} value={cat.slug}>{cat.name}</option>
            ))}
          </select>
          <button type="submit" className="btn-primary px-8 rounded-xl whitespace-nowrap">
            Search
          </button>
        </form>
      </section>

      {/* ============ CATEGORIES ============ */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-title">Explore by Type</h2>
          <Link href="/products" className="text-wa-teal font-semibold hover:text-wa-dark transition-colors text-sm">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {(categories || FALLBACK_CATEGORIES).map(cat => (
            <Link href={`/products?category=${cat.slug}`} key={cat.id || cat.slug}>
              <div className="category-pill text-center">
                <span className="text-2xl">{getCategoryEmoji(cat.slug)}</span>
                <span className="text-xs font-semibold text-gray-700 text-center leading-tight">{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ FEATURED PRODUCTS ============ */}
      <section className="max-w-7xl mx-auto px-4 py-8 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">Featured Packages</h2>
            <p className="text-gray-500 mt-1">Handpicked experiences just for you</p>
          </div>
          <Link href="/products?featured=true" className="btn-outline px-5 py-2 text-sm rounded-xl">
            View All
          </Link>
        </div>

        {featured && featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          // Placeholder cards when no data
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SAMPLE_PRODUCTS.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ============ WhatsApp CTA ============ */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="rounded-3xl overflow-hidden relative" style={{ background: 'linear-gradient(135deg, #075E54, #128C7E)' }}>
          <div className="wa-pattern-overlay opacity-10"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 p-10">
            <div>
              <h2 className="text-3xl font-bold text-white mb-3">
                Need help planning? 💬
              </h2>
              <p className="text-white/80 text-lg">
                Chat with our travel experts on WhatsApp. Get instant answers!
              </p>
            </div>
            <a
              href="https://wa.me/94771234567?text=Hi!%20I%27m%20interested%20in%20a%20Sri%20Lanka%20travel%20package"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp text-lg px-8 py-4 rounded-2xl shrink-0"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

// Helpers
const FALLBACK_CATEGORIES = [
  { id: '1', name: 'Tours', name_si: 'සංචාර', slug: 'tours' },
  { id: '2', name: 'Hotels', name_si: 'හෝටල්', slug: 'hotels' },
  { id: '3', name: 'Adventure', name_si: 'සාහස', slug: 'adventure' },
  { id: '4', name: 'Cultural', name_si: 'සංස්කෘතික', slug: 'culture' },
  { id: '5', name: 'Beach', name_si: 'වෙරළ', slug: 'beach' },
  { id: '6', name: 'Wildlife', name_si: 'වනජීවී', slug: 'wildlife' },
  { id: '7', name: 'Food', name_si: 'ආහාර', slug: 'food' },
  { id: '8', name: 'Photography', name_si: 'ඡායාරූප', slug: 'photography' },
]

function getCategoryEmoji(slug: string): string {
  const map: Record<string, string> = {
    tours: '🗺️', hotels: '🏨', adventure: '🧗', culture: '🏛️',
    beach: '🏖️', wildlife: '🦁', food: '🍛', photography: '📷'
  }
  return map[slug] || '🌴'
}

const SAMPLE_PRODUCTS = [
  {
    id: 'sample-1',
    name: 'Sigiriya & Dambulla Day Tour',
    name_si: 'සීගිරිය සහ දඹුල්ල එක් දින සංචාරය',
    price: 7500,
    original_price: 9500,
    currency: 'LKR',
    duration: '1 Day',
    location: 'Sigiriya, Sri Lanka',
    images: ['https://images.unsplash.com/photo-1588416499018-d8c621e7d2b2?w=400&h=280&fit=crop'],
    rating: 4.8,
    review_count: 124,
    is_featured: true,
    highlights: ['Rock fortress', 'Cave temples', 'Cultural triangle']
  },
  {
    id: 'sample-2',
    name: 'Mirissa Whale Watching',
    name_si: 'මිරිස්ස තල් මාළු නැරඹීම',
    price: 5500,
    original_price: 6500,
    currency: 'LKR',
    duration: 'Half Day',
    location: 'Mirissa, Sri Lanka',
    images: ['https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=280&fit=crop'],
    rating: 4.9,
    review_count: 89,
    is_featured: true,
    highlights: ['Blue whales', 'Dolphins', 'Sunrise boat trip']
  },
  {
    id: 'sample-3',
    name: 'Ella 3-Day Adventure Package',
    name_si: 'ඇල්ල 3-දින සාහස ඇසුරු',
    price: 18500,
    original_price: 22000,
    currency: 'LKR',
    duration: '3 Days / 2 Nights',
    location: 'Ella, Sri Lanka',
    images: ['https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=400&h=280&fit=crop'],
    rating: 4.7,
    review_count: 67,
    is_featured: true,
    highlights: ["Little Adam's Peak", '9 Arch Bridge', 'Tea factory visit']
  },
]
