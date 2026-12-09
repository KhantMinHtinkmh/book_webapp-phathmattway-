import { supabase } from "@/src/lib/supabase"
import { mapBook, mapCategory } from "@/lib/books"

const LIST_COLUMNS = "id, slug, title, subtitle, author, category_id, read_time, featured, price_mmk, published"

export async function loadCatalog() {
  const [{ data: categoryRows, error: categoryError }, { data: bookRows, error: bookError }] = await Promise.all([
    supabase.from("categories").select("id, name, slug, icon, position").order("position"),
    supabase.from("books").select(LIST_COLUMNS).eq("published", true).order("id"),
  ])

  if (categoryError) throw categoryError
  if (bookError) throw bookError

  const categories = (categoryRows || []).map(mapCategory)
  const byId = new Map((categoryRows || []).map((row) => [row.id, mapCategory(row)]))
  const books = (bookRows || []).map((row) => mapBook(row, byId.get(row.category_id)))
  return { categories, books }
}

const SUMMARY_COLUMNS =
  "id, slug, title, subtitle, author, category_id, description, summary, read_time, featured, price_mmk, published"

export async function loadBook(slug, { withSummary = false } = {}) {
  const { data, error } = await supabase
    .from("books")
    .select(withSummary ? SUMMARY_COLUMNS : LIST_COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  const { data: categoryRow } = await supabase
    .from("categories")
    .select("id, name, slug, icon, position")
    .eq("id", data.category_id)
    .maybeSingle()

  return mapBook(data, categoryRow ? mapCategory(categoryRow) : null)
}
