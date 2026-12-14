import { createClient } from "@supabase/supabase-js"

export function createUserClient(accessToken) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) throw new Error("Supabase is not configured")
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
  })
}

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export function readAccessToken(request) {
  const header = request.headers.get("authorization") || ""
  const match = header.match(/^Bearer\s+(.+)$/i)
  return match ? match[1] : ""
}

export async function requireAdmin(request) {
  const token = readAccessToken(request)
  if (!token) {
    const error = new Error("Sign in required")
    error.status = 401
    throw error
  }
  const client = createUserClient(token)
  const { data, error } = await client.auth.getUser(token)
  if (error || !data.user) {
    const next = new Error("Sign in required")
    next.status = 401
    throw next
  }
  if (data.user.app_metadata?.role !== "admin") {
    const next = new Error("Admin only")
    next.status = 403
    throw next
  }
  return { user: data.user, client, token }
}
