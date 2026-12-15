import { supabase } from "@/src/lib/supabase"

const epubCache = new Map()

export async function fetchPurchasedEpub(slug) {
  const hit = epubCache.get(slug)
  if (hit) return hit.slice(0)
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) {
    const error = new Error("Sign in required")
    error.status = 401
    throw error
  }
  const response = await fetch(`/api/books/epub?slug=${encodeURIComponent(slug)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) {
    const error = new Error("Could not open the book")
    error.status = response.status
    throw error
  }
  const buffer = await response.arrayBuffer()
  epubCache.set(slug, buffer)
  return buffer.slice(0)
}

export function formatKs(mmk) {
  return `Ks ${(Number(mmk) || 0).toLocaleString("en-US")}`
}
