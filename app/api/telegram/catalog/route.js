import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/supabase-admin"
import { telegramCopy } from "@/lib/telegram-copy"
import { notifyAdmins } from "@/lib/telegram"

export async function POST(request) {
  try {
    const { client } = await requireAdmin(request)
    const body = await request.json()
    const title = String(body.title || "").trim()
    if (!title) return NextResponse.json({ ok: true })
    if (body.kind === "price") {
      await notifyAdmins(
        client,
        telegramCopy.priceChange({
          title,
          from: Number(body.from || 0).toLocaleString("en-US"),
          to: Number(body.to || 0).toLocaleString("en-US"),
        }),
      )
    } else if (body.kind === "unpublished") {
      await notifyAdmins(client, telegramCopy.unpublished({ title }))
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Catalog notify failed" }, { status: error.status || 500 })
  }
}
