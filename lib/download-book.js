import { supabase } from "@/src/lib/supabase"

export async function fetchPurchasedEpub(slug) {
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
  return response.arrayBuffer()
}

export function formatKs(mmk) {
  return `Ks ${(Number(mmk) || 0).toLocaleString("en-US")}`
}
