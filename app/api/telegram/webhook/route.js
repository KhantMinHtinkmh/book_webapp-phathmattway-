import { NextResponse } from "next/server"
import { createServiceClient, createUserClient } from "@/lib/supabase-admin"
import { parseAdminCommand, telegramCopy } from "@/lib/telegram-copy"
import {
  answerTelegramCallback,
  editTelegramCaption,
  parsePairCode,
  sendTelegram,
  verifyTelegramSecret,
} from "@/lib/telegram"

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

  try {
    if (update.callback_query) {
      await handleCallback(update.callback_query)
      return NextResponse.json({ ok: true })
    }

    const message = update.message || update.edited_message
    if (!message?.chat?.id) return NextResponse.json({ ok: true })

    const chatId = message.chat.id
    const text = message.text || ""
    const username = message.from?.username || message.chat?.username || ""
    const code = parsePairCode(text)
    const db = createUserClient()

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

async function handleCallback(query) {
  const chatId = query.message?.chat?.id
  const data = String(query.data || "")
  const match = data.match(/^pay:(ok|no):([0-9a-f-]{36})$/i)
  if (!chatId || !match) {
    if (query.id) await answerTelegramCallback(query.id, "")
    return
  }

  const db = createUserClient()
  const { data: connected } = await db.rpc("telegram_chat_is_connected", { p_chat_id: chatId })
  if (!connected) {
    await answerTelegramCallback(query.id, telegramCopy.notAdminButton)
    return
  }

  const approve = match[1] === "ok"
  const claimId = match[2]
  const service = createServiceClient()
  if (!service) {
    await answerTelegramCallback(query.id, "Server key missing")
    return
  }

  const { data: claim } = await service.from("payment_claims").select("*").eq("id", claimId).maybeSingle()
  if (!claim) {
    await answerTelegramCallback(query.id, telegramCopy.paymentMissing)
    return
  }
  if (claim.status !== "pending") {
    await answerTelegramCallback(query.id, telegramCopy.paymentAlready)
    return
  }

  if (approve) {
    const { error: buyError } = await service.from("book_purchases").insert({
      book_id: claim.book_id,
      book_slug: claim.book_slug,
      book_title: claim.book_title,
      price_mmk: claim.price_mmk,
      user_id: claim.user_id,
    })
    if (buyError && buyError.code !== "23505") throw buyError
    await service
      .from("payment_claims")
      .update({ status: "approved", reviewed_at: new Date().toISOString() })
      .eq("id", claimId)
      .eq("status", "pending")
  } else {
    await service
      .from("payment_claims")
      .update({ status: "declined", reviewed_at: new Date().toISOString() })
      .eq("id", claimId)
      .eq("status", "pending")
  }

  const caption = approve
    ? telegramCopy.paymentApproved({ title: claim.book_title, email: claim.buyer_email })
    : telegramCopy.paymentDeclined({ title: claim.book_title, email: claim.buyer_email })
  await answerTelegramCallback(query.id, approve ? "Approved" : "Declined")
  if (query.message?.message_id) {
    await editTelegramCaption(chatId, query.message.message_id, caption).catch(() => {})
  }
}
