import { NextResponse } from "next/server"
import { createUserClient, readAccessToken } from "@/lib/supabase-admin"
import { telegramCopy } from "@/lib/telegram-copy"
import { notifyAdmins } from "@/lib/telegram"

export async function POST(request) {
  try {
    const token = readAccessToken(request)
    if (!token) return NextResponse.json({ ok: true })
    const client = createUserClient(token)
    const { data } = await client.auth.getUser(token)
    const email = data.user?.email
    if (!email) return NextResponse.json({ ok: true })
    const created = data.user.created_at ? new Date(data.user.created_at).getTime() : 0
    if (Date.now() - created > 15 * 60 * 1000) return NextResponse.json({ ok: true, skipped: true })
    await notifyAdmins(client, telegramCopy.signup(email))
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Signup notify failed" }, { status: 500 })
  }
}
