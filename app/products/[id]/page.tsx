// app/products/[id]/page.tsx
import { createServerSupabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import AddToCartButton from './AddToCartButton'

interface Props {
  params: { id: string }
}

export default async function ProductDetailPage({ params }: Props) {
  const supabase = createServerSupabase()

  const { data: product } = await supabase
    .from('products')
    .select('*, categories(name, slug)')
    .eq('id', params.id)
    .single()

  if (!product) notFound()

  // Fetch reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, profiles(full_name, avatar_url)')
    .eq('product_id', params.id)
    .order('created_at', { ascending: false })
    .limit(10)

  // Fetch related products
  const { data: related } = await supabase
    .from('products')
    .select('id, name, price, images, rating, location, duration')
    .eq('category_id', product.category_id)
    .neq('id', params.id)
    .limit(3)

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-wa-teal transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-wa-teal transition-colors">Packages</Link>
        <span>/</span>
        {product.categories && (
          <>
            <Link href={`/products?category=${product.categories.slug}`} className="hover:text-wa-teal transition-colors">
              {product.categories.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-800 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">

        {/* Image Gallery */}
        <div className="space-y-3">
          <div className="relative rounded-3xl overflow-hidden aspect-[4/3]">
            <img
              src={product.images?.[0] || 'https://images.unsplash.com/photo-1566296440929-a6a2423d91f6?w=800&h=600&fit=crop'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.is_featured && (
              <div className="absolute top-4 left-4">
                <span className="badge-green text-sm px-3 py-1.5">⭐ Featured</span>
              </div>
            )}
            {discount > 0 && (
              <div className="absolute top-4 right-4">
                <span className="badge-sale text-sm px-3 py-1.5">{discount}% OFF</span>
              </div>
            )}
          </div>
          {/* Thumbnail strip */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.slice(1).map((img: string, i: number) => (
                <div key={i} className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
                  <img src={img} alt="" className="w-full h-full object-cover hover:opacity-80 transition-opacity cursor-pointer" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          {/* Category */}
          {product.categories && (
            <Link href={`/products?category=${product.categories.slug}`} className="badge-teal mb-3 inline-block">
              {product.categories.name}
            </Link>
          )}

          <h1 className="text-3xl font-bold text-gray-800 mb-2 leading-tight" style={{ fontFamily: 'Syne' }}>
            {product.name}
          </h1>
          {product.name_si && (
            <p className="text-gray-400 mb-4" style={{ fontFamily: "'Noto Sans Sinhala', sans-serif" }}>
              {product.name_si}
            </p>
          )}

          {/* Meta info row */}
          <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-600">
            {product.location && (
              <span className="flex items-center gap-1">
                📍 {product.location}
              </span>
            )}
            {product.duration && (
              <span className="flex items-center gap-1">
                ⏱️ {product.duration}
              </span>
            )}
            {product.max_guests && (
              <span className="flex items-center gap-1">
                👥 Max {product.max_guests} guests
              </span>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex">
              {[1,2,3,4,5].map(i => (
                <span key={i} className={`text-xl ${i <= Math.round(product.rating) ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
              ))}
            </div>
            <span className="font-bold text-gray-700">{product.rating.toFixed(1)}</span>
            <span className="text-gray-400">({product.review_count} reviews)</span>
          </div>

          {/* Price */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-6">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold" style={{ color: 'var(--wa-dark)' }}>
                LKR {product.price.toLocaleString()}
              </span>
              {product.original_price && (
                <span className="price-original text-lg">LKR {product.original_price.toLocaleString()}</span>
              )}
              {discount > 0 && (
                <span className="price-discount">Save {discount}%</span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">per person · all taxes included</p>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
          )}

          {/* Highlights */}
          {product.highlights?.length > 0 && (
            <div className="mb-6">
              <h3 className="font-bold text-gray-800 mb-3">Highlights</h3>
              <ul className="space-y-2">
                {product.highlights.map((h: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-wa-green mt-0.5">✓</span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Add to Cart */}
          <AddToCartButton product={product} />

          {/* WhatsApp inquiry */}
          <a
            href={`https://wa.me/94771234567?text=Hi!%20I'm%20interested%20in%20the%20package:%20${encodeURIComponent(product.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp w-full justify-center py-3.5 rounded-xl mt-3"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Inquire on WhatsApp
          </a>
        </div>
      </div>

      {/* Includes / Excludes */}
      {(product.includes?.length > 0 || product.excludes?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {product.includes?.length > 0 && (
            <div className="bg-green-50 rounded-2xl p-6">
              <h3 className="font-bold text-gray-800 mb-4">✅ What's Included</h3>
              <ul className="space-y-2">
                {product.includes.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-wa-green">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {product.excludes?.length > 0 && (
            <div className="bg-red-50 rounded-2xl p-6">
              <h3 className="font-bold text-gray-800 mb-4">❌ Not Included</h3>
              <ul className="space-y-2">
                {product.excludes.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-red-400">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Reviews */}
      <section className="mb-16">
        <h2 className="section-title mb-6">Customer Reviews</h2>
        {reviews && reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map(review => (
              <div key={review.id} className="card p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0" style={{ background: 'var(--wa-teal)' }}>
                    {review.profiles?.full_name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{review.profiles?.full_name || 'Anonymous'}</p>
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map(i => (
                        <span key={i} className={`text-sm ${i <= review.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                      ))}
                    </div>
                  </div>
                  <span className="ml-auto text-xs text-gray-400">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                {review.comment && <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
        )}
      </section>

      {/* Related Products */}
      {related && related.length > 0 && (
        <section>
          <h2 className="section-title mb-6">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map(p => (
              <Link key={p.id} href={`/products/${p.id}`} className="product-card group block">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1566296440929-a6a2423d91f6?w=400&h=280&fit=crop'}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-500 mb-1">📍 {p.location}</p>
                  <h3 className="font-bold text-gray-800 text-sm line-clamp-2 mb-2 group-hover:text-wa-teal">{p.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="price text-base">LKR {p.price?.toLocaleString()}</span>
                    <div className="flex items-center gap-1 text-sm">
                      <span className="text-amber-400">★</span>
                      <span className="text-gray-600 font-medium">{p.rating?.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
