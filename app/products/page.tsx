// app/products/page.tsx
import { createServerSupabase } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'
import Link from 'next/link'

interface Props {
  searchParams: {
    search?: string
    category?: string
    featured?: string
    sort?: string
    minPrice?: string
    maxPrice?: string
  }
}

export default async function ProductsPage({ searchParams }: Props) {
  const supabase = createServerSupabase()

  // Build query
  let query = supabase
    .from('products')
    .select('*, categories(name, slug)')
    .eq('is_available', true)

  if (searchParams.search) {
    query = query.or(`name.ilike.%${searchParams.search}%,description.ilike.%${searchParams.search}%,location.ilike.%${searchParams.search}%`)
  }

  if (searchParams.category) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', searchParams.category).single()
    if (cat) query = query.eq('category_id', cat.id)
  }

  if (searchParams.featured === 'true') {
    query = query.eq('is_featured', true)
  }

  if (searchParams.minPrice) {
    query = query.gte('price', parseInt(searchParams.minPrice))
  }

  if (searchParams.maxPrice) {
    query = query.lte('price', parseInt(searchParams.maxPrice))
  }

  // Sorting
  switch (searchParams.sort) {
    case 'price_asc': query = query.order('price', { ascending: true }); break
    case 'price_desc': query = query.order('price', { ascending: false }); break
    case 'rating': query = query.order('rating', { ascending: false }); break
    default: query = query.order('created_at', { ascending: false })
  }

  const { data: products, error } = await query.limit(24)
  const { data: categories } = await supabase.from('categories').select('*')

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title mb-2">
          {searchParams.search
            ? `Results for "${searchParams.search}"`
            : searchParams.category
              ? `${categories?.find(c => c.slug === searchParams.category)?.name || 'Category'} Packages`
              : 'All Packages'}
        </h1>
        <p className="text-gray-500">{products?.length || 0} packages found</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">

        {/* Sidebar Filters */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white rounded-2xl p-6 shadow-wa sticky top-20">
            <h3 className="font-bold text-gray-800 mb-4">Filter By</h3>

            {/* Categories */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-600 mb-3">Category</h4>
              <div className="space-y-2">
                <Link href="/products" className={`block text-sm px-3 py-1.5 rounded-lg transition-all ${!searchParams.category ? 'text-white' : 'text-gray-600 hover:bg-gray-50'}`} style={!searchParams.category ? { background: 'var(--wa-teal)' } : {}}>
                  🌴 All Packages
                </Link>
                {categories?.map(cat => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${cat.slug}`}
                    className={`block text-sm px-3 py-1.5 rounded-lg transition-all ${searchParams.category === cat.slug ? 'text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                    style={searchParams.category === cat.slug ? { background: 'var(--wa-teal)' } : {}}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-600 mb-3">Sort By</h4>
              <div className="space-y-1.5">
                {[
                  { value: '', label: 'Newest First' },
                  { value: 'rating', label: 'Top Rated' },
                  { value: 'price_asc', label: 'Price: Low to High' },
                  { value: 'price_desc', label: 'Price: High to Low' },
                ].map(opt => (
                  <Link
                    key={opt.value}
                    href={`/products?${new URLSearchParams({ ...searchParams, sort: opt.value }).toString()}`}
                    className={`block text-sm px-3 py-1.5 rounded-lg transition-all ${(searchParams.sort || '') === opt.value ? 'font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
                    style={(searchParams.sort || '') === opt.value ? { color: 'var(--wa-teal)' } : {}}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Featured filter */}
            <div>
              <Link
                href={`/products?${new URLSearchParams({ ...searchParams, featured: 'true' }).toString()}`}
                className="block text-sm px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50 transition-all"
              >
                ⭐ Featured Only
              </Link>
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🏝️</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No packages found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search term</p>
              <Link href="/products" className="btn-primary px-6 py-3 rounded-xl">
                View All Packages
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
