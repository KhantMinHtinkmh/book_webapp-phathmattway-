import { createHash } from "crypto"

const API = "https://api.telegram.org/bot"

export function telegramToken() {
  return process.env.TELEGRAM_BOT_TOKEN || ""
}

export function telegramWebhookSecret() {
  const token = telegramToken()
  if (!token) return ""
  return createHash("sha256").update(`${token}:phm-webhook`).digest("hex").slice(0, 32)
}

export function siteOrigin() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://www.phathmattway.com"
  try {
    const url = new URL(raw)
    if (url.hostname === "phathmattway.com") url.hostname = "www.phathmattway.com"
    return url.origin
  } catch {
    return "https://www.phathmattway.com"
  }
}

export async function telegramCall(method, body) {
  const token = telegramToken()
  if (!token) throw new Error("Add TELEGRAM_BOT_TOKEN in Vercel environment variables.")
  const response = await fetch(`${API}${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!data.ok) throw new Error(data.description || "Telegram request failed")
  return data.result
}

export function sendTelegram(chatId, text) {
  return telegramCall("sendMessage", { chat_id: chatId, text, disable_web_page_preview: true })
}

export async function connectTelegramWebhook() {
  const secret = telegramWebhookSecret()
  const url = `${siteOrigin()}/api/telegram/webhook`
  await telegramCall("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["message"],
    drop_pending_updates: false,
  })
  const me = await telegramCall("getMe", {})
  return { url, username: me.username || "", name: me.first_name || "Phat Hmat Tway" }
}

export function parsePairCode(text) {
  if (!text) return ""
  const cleaned = String(text).trim().replace(/^\/start(?:@[A-Za-z0-9_]+)?\s*/i, "")
  const match = cleaned.match(/^(\d{6})$/)
  return match ? match[1] : ""
}

export function verifyTelegramSecret(request) {
  const expected = telegramWebhookSecret()
  const got = request.headers.get("x-telegram-bot-api-secret-token") || ""
  return Boolean(expected) && got === expected
}

export async function notifyAdmins(db, text) {
  const { data, error } = await db.rpc("telegram_notify_chat_ids")
  if (error) throw error
  const chats = data || []
  await Promise.allSettled(chats.map((row) => sendTelegram(row.chat_id, text)))
  return chats.length
}
