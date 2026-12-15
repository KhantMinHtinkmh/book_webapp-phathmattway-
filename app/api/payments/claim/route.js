import { NextResponse } from "next/server"
import { createUserClient, readAccessToken } from "@/lib/supabase-admin"
import { telegramCopy } from "@/lib/telegram-copy"
import { connectTelegramWebhook, notifyAdminsPhoto } from "@/lib/telegram"

const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic"])

export async function GET(request) {
  try {
    const token = readAccessToken(request)
    if (!token) return NextResponse.json({ error: "Sign in required" }, { status: 401 })
    const client = createUserClient(token)
    const { data: auth } = await client.auth.getUser(token)
    if (!auth?.user) return NextResponse.json({ error: "Sign in required" }, { status: 401 })

    const slug = String(new URL(request.url).searchParams.get("slug") || "").trim()
    if (!slug) {
      const [{ data: claims }, { data: purchases }] = await Promise.all([
        client
          .from("payment_claims")
          .select("book_slug, book_title, status, created_at")
          .order("created_at", { ascending: false }),
        client.from("book_purchases").select("book_slug").eq("user_id", auth.user.id),
      ])
      return NextResponse.json({
        claims: claims || [],
        purchases: (purchases || []).map((row) => row.book_slug),
      })
    }

    const { data: purchase } = await client
      .from("book_purchases")
      .select("book_slug")
      .eq("book_slug", slug)
      .eq("user_id", auth.user.id)
      .maybeSingle()
    if (purchase) return NextResponse.json({ status: "approved", purchased: true })

    const { data: claim } = await client
      .from("payment_claims")
      .select("id, status")
      .eq("book_slug", slug)
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    return NextResponse.json({
      status: claim?.status || "none",
      purchased: claim?.status === "approved",
    })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Claim status failed" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const token = readAccessToken(request)
    if (!token) return NextResponse.json({ error: "Sign in required" }, { status: 401 })
    const client = createUserClient(token)
    const { data: auth } = await client.auth.getUser(token)
    if (!auth?.user) return NextResponse.json({ error: "Sign in required" }, { status: 401 })

    const form = await request.formData()
    const slug = String(form.get("slug") || "").trim()
    const file = form.get("receipt")
    if (!slug) return NextResponse.json({ error: "Missing book" }, { status: 400 })
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "Upload a payment screenshot" }, { status: 400 })
    }
    if (!TYPES.has(file.type) && !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Use a JPG or PNG screenshot" }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Screenshot must be under 5 MB" }, { status: 400 })
    }

    const { data: book, error: bookError } = await client
      .from("books")
      .select("id, slug, title, price_mmk, kind")
      .eq("slug", slug)
      .eq("kind", "full")
      .maybeSingle()
    if (bookError) throw bookError
    if (!book) return NextResponse.json({ error: "Book not found" }, { status: 404 })

    const { data: owned } = await client
      .from("book_purchases")
      .select("book_slug")
      .eq("book_slug", slug)
      .eq("user_id", auth.user.id)
      .maybeSingle()
    if (owned) return NextResponse.json({ status: "approved", purchased: true })

    const { data: pending } = await client
      .from("payment_claims")
      .select("id, status")
      .eq("book_slug", slug)
      .eq("user_id", auth.user.id)
      .eq("status", "pending")
      .maybeSingle()
    if (pending) return NextResponse.json({ status: "pending", purchased: false })

    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg"
    const claimId = crypto.randomUUID()
    const path = `${auth.user.id}/${claimId}.${ext}`
    const bytes = Buffer.from(await file.arrayBuffer())

    const { error: uploadError } = await client.storage.from("payment-receipts").upload(path, bytes, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    })
    if (uploadError) throw uploadError

    const email = auth.user.email || auth.user.phone || auth.user.id
    const { error: insertError } = await client.from("payment_claims").insert({
      id: claimId,
      user_id: auth.user.id,
      book_id: book.id,
      book_slug: book.slug,
      book_title: book.title,
      price_mmk: book.price_mmk,
      buyer_email: email,
      receipt_path: path,
      status: "pending",
    })
    if (insertError) {
      await client.storage.from("payment-receipts").remove([path])
      throw insertError
    }

    const amount = Number(book.price_mmk || 0).toLocaleString("en-US")
    try {
      await connectTelegramWebhook()
      await notifyAdminsPhoto(client, {
        buffer: bytes,
        filename: `receipt.${ext}`,
        contentType: file.type || "image/jpeg",
        caption: telegramCopy.paymentReview({
          title: book.title,
          amount,
          email,
        }),
        replyMarkup: {
          inline_keyboard: [
            [
              { text: "Approve", callback_data: `pay:ok:${claimId}` },
              { text: "Decline", callback_data: `pay:no:${claimId}` },
            ],
          ],
        },
      })
    } catch (notifyError) {
      await client.from("payment_claims").delete().eq("id", claimId)
      await client.storage.from("payment-receipts").remove([path])
      throw notifyError
    }

    return NextResponse.json({ status: "pending", purchased: false })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not send receipt" }, { status: 500 })
  }
}
