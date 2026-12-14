"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { supabase } from "@/src/lib/supabase"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

function hours() {
  return Array.from({ length: 24 }, (_, hour) => hour)
}

export default function AdminTelegramPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [code, setCode] = useState("")
  const [botUsername, setBotUsername] = useState("")
  const [expiresAt, setExpiresAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [chats, setChats] = useState([])
  const [hour, setHour] = useState(21)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function load() {
    const [{ data: chatRows }, { data: setting }] = await Promise.all([
      supabase.from("telegram_chats").select("chat_id, telegram_username, connected_at").order("connected_at", { ascending: false }),
      supabase.from("site_settings").select("value").eq("key", "daily_report_hour").maybeSingle(),
    ])
    setChats(chatRows || [])
    if (setting?.value != null) setHour(Number(setting.value))
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    load().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!code) return undefined
    const timer = setInterval(() => {
      load().catch(() => {})
    }, 4000)
    return () => clearInterval(timer)
  }, [code])

  async function accessToken() {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token || ""
  }

  async function generate() {
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/admin/telegram/pair", {
        method: "POST",
        headers: { Authorization: `Bearer ${await accessToken()}` },
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || t(lang, "authError"))
      setCode(body.code)
      setBotUsername(body.botUsername || "")
      setExpiresAt(Date.now() + (body.expiresIn || 900) * 1000)
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function saveHour(nextHour) {
    setHour(nextHour)
    const { error: saveError } = await supabase
      .from("site_settings")
      .upsert({ key: "daily_report_hour", value: nextHour, updated_at: new Date().toISOString() }, { onConflict: "key" })
    if (saveError) setError(saveError.message)
  }

  async function disconnect(chatId) {
    const { error: removeError } = await supabase.from("telegram_chats").delete().eq("chat_id", chatId)
    if (removeError) setError(removeError.message)
    else setChats((current) => current.filter((row) => row.chat_id !== chatId))
  }

  const remain = Math.max(0, Math.floor((expiresAt - now) / 1000))
  const botLink = botUsername && code ? `https://t.me/${botUsername}?start=${code}` : botUsername ? `https://t.me/${botUsername}` : ""

  return (
    <AdminShell title={t(lang, "adminTelegram")} meta={t(lang, "adminTelegramHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-form">
        <p className="muted">{t(lang, "telegramCodeHelp")}</p>
        <button type="button" className="listen" disabled={busy} onClick={generate}>
          {busy ? t(lang, "pleaseWait") : t(lang, "telegramGetCode")}
        </button>
        {code ? (
          <div className="telegram-code-box">
            <p className="telegram-code">{code}</p>
            <p className="muted">
              {t(lang, "telegramExpires")} {Math.floor(remain / 60)}:{String(remain % 60).padStart(2, "0")}
            </p>
            {botLink ? (
              <a className="listen" href={botLink} target="_blank" rel="noreferrer">
                {t(lang, "telegramOpenBot")}
              </a>
            ) : null}
          </div>
        ) : null}
        <label>
          {t(lang, "telegramDailyHour")}
          <select value={hour} onChange={(event) => saveHour(Number(event.target.value))}>
            {hours().map((value) => (
              <option key={value} value={value}>
                {String(value).padStart(2, "0")}:00 Asia/Rangoon
              </option>
            ))}
          </select>
        </label>
      </div>
      <h2>{t(lang, "telegramConnected")}</h2>
      <div className="admin-rows">
        {chats.length ? (
          chats.map((row) => (
            <div key={row.chat_id} className="admin-row">
              <span>@{row.telegram_username || row.chat_id}</span>
              <span>{new Date(row.connected_at).toLocaleString()}</span>
              <button type="button" onClick={() => disconnect(row.chat_id)}>
                {t(lang, "telegramDisconnect")}
              </button>
            </div>
          ))
        ) : (
          <p className="muted">{t(lang, "telegramNone")}</p>
        )}
      </div>
    </AdminShell>
  )
}
