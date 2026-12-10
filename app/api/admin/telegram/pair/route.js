import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/supabase-admin"
import { connectTelegramWebhook } from "@/lib/telegram"

export async function POST(request) {
  try {
    const { client } = await requireAdmin(request)
    const me = await connectTelegramWebhook()
    const { data: code, error } = await client.rpc("issue_telegram_code")
    if (error) throw error
    return NextResponse.json({
      code,
      botUsername: me.username,
      botName: me.name,
      expiresIn: 15 * 60,
    })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not create code" }, { status: error.status || 500 })
  }
}
