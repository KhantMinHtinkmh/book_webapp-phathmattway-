import { NextResponse } from "next/server"
import { createUserClient } from "@/lib/supabase-admin"
import { parseAdminCommand, telegramCopy } from "@/lib/telegram-copy"
import { parsePairCode, sendTelegram, verifyTelegramSecret } from "@/lib/telegram"

export async function GET() {
  return NextResponse.json({ ok: true })
}

export async function POST(request) {
  if (!verifyTelegramSecret(request)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  let update = {}
  try {
    update = await request.json()
  } catch {
    return NextResponse.json({ ok: true })
  }
  const message = update.message || update.edited_message
  if (!message?.chat?.id) return NextResponse.json({ ok: true })

  const chatId = message.chat.id
  const text = message.text || ""
  const username = message.from?.username || message.chat?.username || ""
  const code = parsePairCode(text)
  const db = createUserClient()

  try {
    if (code) {
      const { error } = await db.rpc("redeem_telegram_code", {
        p_code: code,
        p_chat_id: chatId,
        p_username: username,
      })
      if (error) await sendTelegram(chatId, telegramCopy.invalidCode)
      else await sendTelegram(chatId, telegramCopy.connected)
      return NextResponse.json({ ok: true })
    }

    const command = parseAdminCommand(text)
    if (!command) {
      if (text.startsWith("/")) await sendTelegram(chatId, telegramCopy.unknown)
      return NextResponse.json({ ok: true })
    }

    if (command === "start") {
      await sendTelegram(chatId, telegramCopy.start)
      return NextResponse.json({ ok: true })
    }

    const { data: connected } = await db.rpc("telegram_chat_is_connected", { p_chat_id: chatId })
    if (!connected) {
      await sendTelegram(chatId, telegramCopy.notAdmin)
      return NextResponse.json({ ok: true })
    }

    if (command === "help") await sendTelegram(chatId, telegramCopy.help)
    else if (command === "ping") await sendTelegram(chatId, telegramCopy.ping)
    else if (command === "today") {
      const { data, error } = await db.rpc("telegram_admin_snapshot", { p_chat_id: chatId })
      if (error) throw error
      await sendTelegram(chatId, telegramCopy.today(data))
    } else if (command === "users") {
      const { data, error } = await db.rpc("telegram_admin_snapshot", { p_chat_id: chatId })
      if (error) throw error
      await sendTelegram(chatId, telegramCopy.users(data.accounts))
    } else if (command === "drafts") {
      const { data, error } = await db.rpc("telegram_admin_snapshot", { p_chat_id: chatId })
      if (error) throw error
      await sendTelegram(chatId, telegramCopy.drafts(data.drafts))
    } else if (command === "buys") {
      const { data, error } = await db.rpc("telegram_recent_purchases", { p_chat_id: chatId, p_limit: 10 })
      if (error) throw error
      await sendTelegram(chatId, telegramCopy.buys(Array.isArray(data) ? data : []))
    }
  } catch {
    // Keep Telegram from retrying forever on app errors.
  }
  return NextResponse.json({ ok: true })
}
