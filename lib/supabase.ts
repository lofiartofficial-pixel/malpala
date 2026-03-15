// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Browser client (for client components)
export const createBrowserSupabase = () =>
  createBrowserClient(supabaseUrl, supabaseAnonKey)

// Server client (for server components & API routes)
export const createServerSupabase = () => {
  const cookieStore = cookies()
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) { return cookieStore.get(name)?.value },
      set(name: string, value: string, options: any) {
        try { cookieStore.set({ name, value, ...options }) } catch {}
      },
      remove(name: string, options: any) {
        try { cookieStore.set({ name, value: '', ...options }) } catch {}
      },
    },
  })
}

// Admin client (for service role operations)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

// Type definitions
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          phone: string | null
          avatar_url: string | null
          address: string | null
          city: string | null
          created_at: string
        }
      }
      products: {
        Row: {
          id: string
          category_id: string
          name: string
          name_si: string | null
          description: string | null
          price: number
          original_price: number | null
          currency: string
          duration: string | null
          location: string | null
          images: string[]
          rating: number
          review_count: number
          is_featured: boolean
          is_available: boolean
          includes: string[]
          highlights: string[]
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          status: string
          total_amount: number
          payment_status: string
          travel_date: string | null
          guest_count: number
          created_at: string
        }
      }
      cart_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          quantity: number
          travel_date: string | null
          guest_count: number
        }
      }
    }
  }
}
