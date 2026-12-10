import { NextResponse } from "next/server"
import { createUserClient } from "@/lib/supabase-admin"
import { telegramCopy } from "@/lib/telegram-copy"
import { notifyAdmins, telegramToken } from "@/lib/telegram"

function yangonNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date())
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return {
    hour: Number(map.hour),
    day: `${map.year}-${map.month}-${map.day}`,
  }
}

function yesterdayYangon(day) {
  const [year, month, date] = day.split("-").map(Number)
  const utc = Date.UTC(year, month - 1, date)
  const prev = new Date(utc - 24 * 60 * 60 * 1000)
  const y = prev.getUTCFullYear()
  const m = String(prev.getUTCMonth() + 1).padStart(2, "0")
  const d = String(prev.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export async function GET(request) {
  try {
    const secret = process.env.CRON_SECRET || telegramToken()
    const auth = request.headers.get("authorization") || ""
    const urlSecret = new URL(request.url).searchParams.get("secret")
    const allowed = auth === `Bearer ${secret}` || (urlSecret && urlSecret === secret)
    if (!allowed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const db = createUserClient()
    const { hour, day } = yangonNow()
    const { data: wantedHour, error: hourError } = await db.rpc("daily_report_hour")
    if (hourError) throw hourError
    const wanted = Number(wantedHour ?? 21)
    if (hour !== wanted) return NextResponse.json({ ok: true, skipped: true, hour, wanted })

    const { data: claimed, error: claimError } = await db.rpc("claim_daily_report", { p_day: day })
    if (claimError) throw claimError
    if (!claimed) return NextResponse.json({ ok: true, already: true })

    const reportDay = yesterdayYangon(day)
    const { data: stats, error: statsError } = await db.rpc("daily_report_stats", { p_report_day: reportDay })
    if (statsError) throw statsError

    const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Yangon", weekday: "short" }).format(
      new Date(`${day}T12:00:00+06:30`),
    )
    const [{ data: drafts }, { data: weekly }] = await Promise.all([
      db.rpc("telegram_catalog_drafts"),
      db.rpc("telegram_weekly_count"),
    ])
    const text = telegramCopy.daily({
      reportDay,
      visitors: stats?.visitors || 0,
      purchases: stats?.purchases || 0,
      signups: stats?.signups || 0,
      drafts: drafts || 0,
      weekly: weekly || 0,
      sunday: weekday === "Sun",
    })

    const sent = await notifyAdmins(db, text)
    return NextResponse.json({ ok: true, sent, reportDay })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Daily report failed" }, { status: 500 })
  }
}
