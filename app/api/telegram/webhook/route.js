import { NextResponse } from "next/server"
import { createUserClient } from "@/lib/supabase-admin"
import { telegramCopy } from "@/lib/telegram-copy"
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

  try {
    if (code) {
      const db = createUserClient()
      const { error } = await db.rpc("redeem_telegram_code", {
        p_code: code,
        p_chat_id: chatId,
        p_username: username,
      })
      if (error) {
        await sendTelegram(chatId, telegramCopy.invalidCode)
      } else {
        await sendTelegram(chatId, telegramCopy.connected)
      }
    } else if (/^\/start/i.test(text) || text === "/help") {
      await sendTelegram(chatId, telegramCopy.start)
    }
  } catch {
    // Keep Telegram from retrying forever on app errors.
  }
  return NextResponse.json({ ok: true })
}
