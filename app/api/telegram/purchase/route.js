import { NextResponse } from "next/server"
import { createUserClient, readAccessToken } from "@/lib/supabase-admin"
import { telegramCopy } from "@/lib/telegram-copy"
import { notifyAdmins } from "@/lib/telegram"

export async function POST(request) {
  try {
    const token = readAccessToken(request)
    const userClient = createUserClient(token)
    const body = await request.json()
    const slug = String(body.slug || "").trim()
    if (!slug) return NextResponse.json({ error: "Missing book" }, { status: 400 })

    const { data: book, error: bookError } = await userClient
      .from("books")
      .select("id, slug, title, price_mmk, kind")
      .eq("slug", slug)
      .eq("kind", "full")
      .maybeSingle()
    if (bookError) throw bookError
    if (!book) return NextResponse.json({ error: "Book not found" }, { status: 404 })

    const { data: inserted, error } = await userClient.rpc("record_book_purchase", {
      p_book_id: book.id,
      p_book_slug: book.slug,
      p_book_title: book.title,
      p_price_mmk: book.price_mmk,
    })
    if (error) throw error

    if (inserted) {
      const email = token ? (await userClient.auth.getUser(token)).data.user?.email || "guest" : "guest"
      const amount = Number(book.price_mmk || 0).toLocaleString("en-US")
      await notifyAdmins(userClient, telegramCopy.purchase({ title: book.title, amount, email }))
      const { data: burst } = await userClient.rpc("recent_purchase_count", { p_minutes: 10 })
      if (Number(burst) >= 5) {
        await notifyAdmins(userClient, telegramCopy.burst(burst))
      }
    }
    return NextResponse.json({ ok: true, notified: Boolean(inserted) })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Purchase notify failed" }, { status: 500 })
  }
}
