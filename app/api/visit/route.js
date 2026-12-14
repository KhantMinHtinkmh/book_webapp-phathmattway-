import { NextResponse } from "next/server"
import { createUserClient } from "@/lib/supabase-admin"

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}))
    const key = String(body.visitorKey || "").slice(0, 64)
    if (key.length < 8) return NextResponse.json({ ok: true })
    const db = createUserClient()
    await db.rpc("record_site_visit", { p_visitor_key: key })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: true })
  }
}
