import { supabase } from "@/src/lib/supabase"
import { toUnicode } from "@/lib/myanmar"

function textRow(row, keys) {
  const next = { ...row }
  for (const key of keys) {
    if (typeof next[key] === "string") next[key] = toUnicode(next[key])
  }
  return next
}

function byId(books) {
  return new Map(books.map((book) => [book.id, book]))
}

function attachBooks(items, links, parentKey, books) {
  const lookup = byId(books)
  return items.map((item) => ({
    ...item,
    books: links
      .filter((link) => link[parentKey] === item.id)
      .sort((a, b) => a.position - b.position)
      .map((link) => lookup.get(link.book_id))
      .filter(Boolean),
  }))
}

export async function loadDiscover(books) {
  const [
    pathsRes,
    pathBooksRes,
    forYouRes,
    weeklyRes,
    fullBooksRes,
    rankingsRes,
    rankingBooksRes,
    collectionsRes,
    collectionBooksRes,
    quotesRes,
  ] = await Promise.all([
    supabase.from("reading_paths").select("id, slug, title, subtitle, image_url, accent, position").eq("published", true).order("position"),
    supabase.from("reading_path_books").select("path_id, book_id, position").order("position"),
    supabase.from("for_you_books").select("book_id, position").order("position"),
    supabase.from("weekly_new_books").select("book_id, position").order("position"),
    supabase.from("full_books").select("book_id, position").order("position"),
    supabase.from("rankings").select("id, name, subtitle, position").eq("published", true).order("position"),
    supabase.from("ranking_books").select("ranking_id, book_id, position").order("position"),
    supabase.from("collections").select("id, slug, title, subtitle, image_url, position").eq("published", true).order("position"),
    supabase.from("collection_books").select("collection_id, book_id, position").order("position"),
    supabase.from("daily_quotes").select("id, body, attribution, position").eq("published", true).order("position"),
  ])

  for (const result of [
    pathsRes,
    pathBooksRes,
    forYouRes,
    weeklyRes,
    fullBooksRes,
    rankingsRes,
    rankingBooksRes,
    collectionsRes,
    collectionBooksRes,
    quotesRes,
  ]) {
    if (result.error) throw result.error
  }

  const lookup = byId(books)
  const pick = (rows) =>
    (rows || [])
      .sort((a, b) => a.position - b.position)
      .map((row) => lookup.get(row.book_id))
      .filter(Boolean)

  return {
    paths: attachBooks(
      (pathsRes.data || []).map((row) => textRow(row, ["title", "subtitle"])),
      pathBooksRes.data || [],
      "path_id",
      books
    ),
    forYou: pick(forYouRes.data || []),
    weeklyNew: pick(weeklyRes.data || []),
    fullBooks: pick(fullBooksRes.data || []),
    rankings: attachBooks(
      (rankingsRes.data || []).map((row) => textRow(row, ["name", "subtitle"])),
      rankingBooksRes.data || [],
      "ranking_id",
      books
    ),
    collections: attachBooks(
      (collectionsRes.data || []).map((row) => textRow(row, ["title", "subtitle"])),
      collectionBooksRes.data || [],
      "collection_id",
      books
    ),
    quotes: (quotesRes.data || []).map((row) => textRow(row, ["body", "attribution"])),
  }
}

async function replaceLinks(table, parentColumn, parentId, bookIds) {
  const { error: delError } = await supabase.from(table).delete().eq(parentColumn, parentId)
  if (delError) throw delError
  if (!bookIds.length) return
  const rows = bookIds.map((bookId, index) => ({
    [parentColumn]: parentId,
    book_id: bookId,
    position: index + 1,
  }))
  const { error } = await supabase.from(table).insert(rows)
  if (error) throw error
}

async function replaceBookList(table, bookIds) {
  const { error: delError } = await supabase.from(table).delete().not("book_id", "is", null)
  if (delError) throw delError
  if (!bookIds.length) return
  const rows = bookIds.map((bookId, index) => ({ book_id: bookId, position: index + 1 }))
  const { error } = await supabase.from(table).insert(rows)
  if (error) throw error
}

export async function loadAdminPaths() {
  const [{ data: paths, error }, { data: links, error: linkError }] = await Promise.all([
    supabase.from("reading_paths").select("*").order("position"),
    supabase.from("reading_path_books").select("path_id, book_id, position").order("position"),
  ])
  if (error) throw error
  if (linkError) throw linkError
  return (paths || []).map((row) => ({
    ...textRow(row, ["title", "subtitle"]),
    bookIds: (links || []).filter((link) => link.path_id === row.id).sort((a, b) => a.position - b.position).map((link) => link.book_id),
  }))
}

export async function saveAdminPath(row, bookIds) {
  const payload = {
    slug: row.slug,
    title: toUnicode(row.title || ""),
    subtitle: toUnicode(row.subtitle || ""),
    image_url: row.image_url || "",
    accent: row.accent || "#5b6cff",
    position: Number(row.position) || 0,
    published: Boolean(row.published),
    updated_at: new Date().toISOString(),
  }
  let id = row.id
  if (id) {
    const { error } = await supabase.from("reading_paths").update(payload).eq("id", id)
    if (error) throw error
  } else {
    const { data, error } = await supabase.from("reading_paths").insert(payload).select("id").single()
    if (error) throw error
    id = data.id
  }
  await replaceLinks("reading_path_books", "path_id", id, bookIds)
}

export async function deleteAdminPath(id) {
  const { error } = await supabase.from("reading_paths").delete().eq("id", id)
  if (error) throw error
}

export async function loadAdminForYou() {
  const { data, error } = await supabase.from("for_you_books").select("book_id, position").order("position")
  if (error) throw error
  return (data || []).map((row) => row.book_id)
}

export async function saveAdminForYou(bookIds) {
  await replaceBookList("for_you_books", bookIds)
}

export async function loadAdminWeeklyNew() {
  const { data, error } = await supabase.from("weekly_new_books").select("book_id, position").order("position")
  if (error) throw error
  return (data || []).map((row) => row.book_id)
}

export async function saveAdminWeeklyNew(bookIds) {
  await replaceBookList("weekly_new_books", bookIds)
}

export async function loadAdminFullBooks() {
  const { data, error } = await supabase.from("full_books").select("book_id, position").order("position")
  if (error) throw error
  return (data || []).map((row) => row.book_id)
}

export async function saveAdminFullBooks(bookIds) {
  await replaceBookList("full_books", bookIds)
}

export async function loadAdminRankings() {
  const [{ data: rows, error }, { data: links, error: linkError }] = await Promise.all([
    supabase.from("rankings").select("*").order("position"),
    supabase.from("ranking_books").select("ranking_id, book_id, position").order("position"),
  ])
  if (error) throw error
  if (linkError) throw linkError
  return (rows || []).map((row) => ({
    ...textRow(row, ["name", "subtitle"]),
    bookIds: (links || []).filter((link) => link.ranking_id === row.id).sort((a, b) => a.position - b.position).map((link) => link.book_id),
  }))
}

export async function saveAdminRanking(row, bookIds) {
  const payload = {
    name: toUnicode(row.name || ""),
    subtitle: toUnicode(row.subtitle || ""),
    position: Number(row.position) || 0,
    published: Boolean(row.published),
  }
  let id = row.id
  if (id) {
    const { error } = await supabase.from("rankings").update(payload).eq("id", id)
    if (error) throw error
  } else {
    const { data, error } = await supabase.from("rankings").insert(payload).select("id").single()
    if (error) throw error
    id = data.id
  }
  await replaceLinks("ranking_books", "ranking_id", id, bookIds)
}

export async function deleteAdminRanking(id) {
  const { error } = await supabase.from("rankings").delete().eq("id", id)
  if (error) throw error
}

export async function loadAdminCollections() {
  const [{ data: rows, error }, { data: links, error: linkError }] = await Promise.all([
    supabase.from("collections").select("*").order("position"),
    supabase.from("collection_books").select("collection_id, book_id, position").order("position"),
  ])
  if (error) throw error
  if (linkError) throw linkError
  return (rows || []).map((row) => ({
    ...textRow(row, ["title", "subtitle"]),
    bookIds: (links || []).filter((link) => link.collection_id === row.id).sort((a, b) => a.position - b.position).map((link) => link.book_id),
  }))
}

export async function saveAdminCollection(row, bookIds) {
  const payload = {
    slug: row.slug,
    title: toUnicode(row.title || ""),
    subtitle: toUnicode(row.subtitle || ""),
    image_url: row.image_url || "",
    position: Number(row.position) || 0,
    published: Boolean(row.published),
  }
  let id = row.id
  if (id) {
    const { error } = await supabase.from("collections").update(payload).eq("id", id)
    if (error) throw error
  } else {
    const { data, error } = await supabase.from("collections").insert(payload).select("id").single()
    if (error) throw error
    id = data.id
  }
  await replaceLinks("collection_books", "collection_id", id, bookIds)
}

export async function deleteAdminCollection(id) {
  const { error } = await supabase.from("collections").delete().eq("id", id)
  if (error) throw error
}

export async function loadAdminQuotes() {
  const { data, error } = await supabase.from("daily_quotes").select("*").order("position")
  if (error) throw error
  return (data || []).map((row) => textRow(row, ["body", "attribution"]))
}

export async function saveAdminQuote(row) {
  const payload = {
    body: toUnicode(row.body || ""),
    attribution: toUnicode(row.attribution || ""),
    position: Number(row.position) || 0,
    published: Boolean(row.published),
  }
  if (row.id) {
    const { error } = await supabase.from("daily_quotes").update(payload).eq("id", row.id)
    if (error) throw error
    return
  }
  const { error } = await supabase.from("daily_quotes").insert(payload)
  if (error) throw error
}

export async function deleteAdminQuote(id) {
  const { error } = await supabase.from("daily_quotes").delete().eq("id", id)
  if (error) throw error
}
