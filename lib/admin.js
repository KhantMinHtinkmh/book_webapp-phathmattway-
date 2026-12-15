import { supabase } from "@/src/lib/supabase"
import { parseChapters, serializeChapters } from "@/lib/chapters"
import { toUnicode } from "@/lib/myanmar"

const BOOK_FIELDS =
  "id, slug, title, subtitle, author, category_id, description, author_bio, summary, read_time, featured, published, price_mmk, cover_url, epub_path, kind, updated_at"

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
  const { data: usage } = await supabase.rpc("admin_usage_summary", { p_days: 14 })
  const series = usage || []
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  const todayRow = series.find((row) => String(row.usage_day).slice(0, 10) === today)
  return {
    books: books.count || 0,
    published: published.count || 0,
    categories: categories.count || 0,
    accounts: profiles.count || 0,
    usage: series,
    todayVisitors: todayRow?.visitors || 0,
    todayMinutes: todayRow?.minutes || 0,
  }
}

export async function loadAdminBooks(kind) {
  let query = supabase
    .from("books")
    .select("id, slug, title, author, published, featured, price_mmk, category_id, epub_path, kind, updated_at")
    .order("id", { ascending: false })
  if (kind) query = query.eq("kind", kind)
  const { data, error } = await query
  if (error) throw error
  return (data || []).map((row) => ({
    ...row,
    title: toUnicode(row.title || ""),
    author: toUnicode(row.author || ""),
  }))
}

export async function loadAdminBook(id) {
  const { data, error } = await supabase.from("books").select(BOOK_FIELDS).eq("id", id).maybeSingle()
  if (error) throw error
  if (!data) return data
  return {
    ...data,
    title: toUnicode(data.title || ""),
    subtitle: toUnicode(data.subtitle || ""),
    author: toUnicode(data.author || ""),
    description: toUnicode(data.description || ""),
    author_bio: toUnicode(data.author_bio || ""),
    summary: data.summary || "",
    epub_path: data.epub_path || "",
    cover_url: data.cover_url || "",
  }
}

function withUnicodeText(fields) {
  const next = { ...fields }
  for (const key of ["title", "subtitle", "author", "description", "author_bio", "name"]) {
    if (typeof next[key] === "string") next[key] = toUnicode(next[key])
  }
  if (typeof next.summary === "string") next.summary = serializeChapters(parseChapters(next.summary))
  return next
}

export async function createAdminBook(fields) {
  let payload = withUnicodeText(fields)
  let lastError = null
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data, error } = await supabase.from("books").insert(payload).select("id, slug").single()
    if (!error) return data
    lastError = error
    if (error.code !== "23505") throw error
    payload = { ...payload, slug: `${slugFromTitle(fields.title)}-${Math.random().toString(36).slice(2, 6)}` }
  }
  throw lastError
}

export async function updateAdminBook(id, fields) {
  const { data, error } = await supabase
    .from("books")
    .update({ ...withUnicodeText(fields), updated_at: new Date().toISOString() })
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
  return (data || []).map((row) => ({ ...row, name: toUnicode(row.name || "") }))
}

export async function createAdminCategory(fields) {
  const named = withUnicodeText(fields)
  let payload = { ...named, slug: named.slug || slugFromTitle(named.name) }
  let lastError = null
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { error } = await supabase.from("categories").insert(payload)
    if (!error) return
    lastError = error
    if (error.code !== "23505") throw error
    payload = { ...payload, slug: `${slugFromTitle(fields.name)}-${Math.random().toString(36).slice(2, 6)}` }
  }
  throw lastError
}

export async function updateAdminCategory(id, fields) {
  const { error } = await supabase.from("categories").update(withUnicodeText(fields)).eq("id", id)
  if (error) throw error
}

export async function deleteAdminCategory(id) {
  const { error } = await supabase.from("categories").delete().eq("id", id)
  if (error) throw error
}

export async function loadAdminBanners() {
  const { data, error } = await supabase
    .from("banners")
    .select("id, image_url, title, subtitle, href, position, published, updated_at")
    .order("position")
  if (error) throw error
  return (data || []).map((row) => ({
    ...row,
    title: toUnicode(row.title || ""),
    subtitle: toUnicode(row.subtitle || ""),
  }))
}

export async function createAdminBanner(fields) {
  const { error } = await supabase.from("banners").insert(withUnicodeText(fields))
  if (error) throw error
}

export async function updateAdminBanner(id, fields) {
  const { error } = await supabase
    .from("banners")
    .update({ ...withUnicodeText(fields), updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw error
}

export async function deleteAdminBanner(id) {
  const { error } = await supabase.from("banners").delete().eq("id", id)
  if (error) throw error
}

export async function uploadBookCover(slug, file) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg"
  const path = `${slug}/cover.${safeExt}`
  const { error } = await supabase.storage.from("covers").upload(path, file, {
    upsert: true,
    contentType: file.type || "image/jpeg",
  })
  if (error) throw error
  const { data } = supabase.storage.from("covers").getPublicUrl(path)
  return `${data.publicUrl}?t=${Date.now()}`
}

export async function uploadBookEpub(slug, file) {
  const path = `${slug}/book.epub`
  const { error } = await supabase.storage.from("book-files").upload(path, file, {
    upsert: true,
    contentType: file.type || "application/epub+zip",
  })
  if (error) throw error
  return path
}

export async function uploadBannerImage(file) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || "jpg"}`
  const { error } = await supabase.storage.from("banners").upload(path, file, {
    upsert: true,
    contentType: file.type,
  })
  if (error) throw error
  const { data } = supabase.storage.from("banners").getPublicUrl(path)
  return `${data.publicUrl}?t=${Date.now()}`
}

export function safeBannerHref(value) {
  const href = String(value || "").trim()
  if (!href) return ""
  if (href.startsWith("/") && !href.startsWith("//")) return href
  if (href.startsWith("https://") || href.startsWith("http://")) return href
  return ""
}

export function slugFromTitle(value) {
  const slug = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
  return slug || `book-${Date.now().toString(36)}`
}
