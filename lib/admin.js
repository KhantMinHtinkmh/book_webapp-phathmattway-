import { supabase } from "@/src/lib/supabase"

const BOOK_FIELDS =
  "id, slug, title, subtitle, author, category_id, description, summary, read_time, featured, published, price_mmk, updated_at"

export async function loadAdminStats() {
  const [books, published, categories, profiles] = await Promise.all([
    supabase.from("books").select("id", { count: "exact", head: true }),
    supabase.from("books").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ])
  if (books.error) throw books.error
  if (published.error) throw published.error
  if (categories.error) throw categories.error
  if (profiles.error) throw profiles.error
  return {
    books: books.count || 0,
    published: published.count || 0,
    categories: categories.count || 0,
    accounts: profiles.count || 0,
  }
}

export async function loadAdminBooks() {
  const { data, error } = await supabase
    .from("books")
    .select("id, slug, title, author, published, featured, price_mmk, category_id, updated_at")
    .order("id", { ascending: false })
  if (error) throw error
  return data || []
}

export async function loadAdminBook(id) {
  const { data, error } = await supabase.from("books").select(BOOK_FIELDS).eq("id", id).maybeSingle()
  if (error) throw error
  return data
}

export async function createAdminBook(fields) {
  const { data, error } = await supabase.from("books").insert(fields).select("id").single()
  if (error) throw error
  return data
}

export async function updateAdminBook(id, fields) {
  const { data, error } = await supabase
    .from("books")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .single()
  if (error) throw error
  return data
}

export async function deleteAdminBook(id) {
  const { error } = await supabase.from("books").delete().eq("id", id)
  if (error) throw error
}

export async function loadAdminCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, icon, position")
    .order("position")
  if (error) throw error
  return data || []
}

export async function createAdminCategory(fields) {
  const { error } = await supabase.from("categories").insert(fields)
  if (error) throw error
}

export async function updateAdminCategory(id, fields) {
  const { error } = await supabase.from("categories").update(fields).eq("id", id)
  if (error) throw error
}

export async function deleteAdminCategory(id) {
  const { error } = await supabase.from("categories").delete().eq("id", id)
  if (error) throw error
}

export function slugFromTitle(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}
