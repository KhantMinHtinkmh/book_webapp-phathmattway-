import { NextResponse } from "next/server"
import { createUserClient } from "@/lib/supabase-admin"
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
        await sendTelegram(chatId, "That code is invalid or expired. Open Admin → Telegram and generate a new 6-digit code.")
      } else {
        await sendTelegram(
          chatId,
          "Connected to Phat Hmat Tway. You will get a message when someone buys a book, plus the daily visitor count at the time set in the admin dashboard.",
        )
      }
    } else if (/^\/start/i.test(text) || text === "/help") {
      await sendTelegram(
        chatId,
        "Open Phat Hmat Tway Admin → Telegram, generate a 6-digit code, then send that code here (or tap the link on the admin page).",
      )
    }
  } catch {
    // Keep Telegram from retrying forever on app errors.
  }
  return NextResponse.json({ ok: true })
}
