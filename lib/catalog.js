import { supabase } from "@/src/lib/supabase"
import { mapBook, mapCategory } from "@/lib/books"
import { loadDiscover } from "@/lib/discover"
import { toUnicode } from "@/lib/myanmar"

const LIST_COLUMNS = "id, slug, title, subtitle, author, description, author_bio, category_id, read_time, featured, price_mmk, published, cover_url, epub_path, kind"

export async function loadCatalog() {
  const [
    { data: categoryRows, error: categoryError },
    { data: bookRows, error: bookError },
    { data: bannerRows, error: bannerError },
  ] = await Promise.all([
    supabase.from("categories").select("id, name, slug, icon, position").order("position"),
    supabase.from("books").select(LIST_COLUMNS).eq("published", true).order("id"),
    supabase.from("banners").select("id, image_url, title, subtitle, href, position").eq("published", true).order("position"),
  ])

  if (categoryError) throw categoryError
  if (bookError) throw bookError
  if (bannerError) throw bannerError

  const categories = (categoryRows || []).map(mapCategory)
  const byId = new Map((categoryRows || []).map((row) => [row.id, mapCategory(row)]))
  const mapped = (bookRows || []).map((row) => mapBook(row, byId.get(row.category_id)))
  const books = mapped.filter((book) => book.kind !== "full")
  const fullBooks = mapped.filter((book) => book.kind === "full")
  const banners = (bannerRows || []).map((row) => ({
    ...row,
    title: toUnicode(row.title || ""),
    subtitle: toUnicode(row.subtitle || ""),
  }))
  const discover = await loadDiscover(mapped)
  return {
    categories,
    books,
    fullBooks,
    banners,
    discover,
  }
}

const SUMMARY_COLUMNS =
  "id, slug, title, subtitle, author, category_id, description, author_bio, summary, read_time, featured, price_mmk, published, cover_url, epub_path, kind"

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
