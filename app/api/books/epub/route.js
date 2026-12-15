import { NextResponse } from "next/server"
import { createUserClient, readAccessToken } from "@/lib/supabase-admin"
import { isAdminUser } from "@/lib/auth"

export async function GET(request) {
  try {
    const token = readAccessToken(request)
    if (!token) return NextResponse.json({ error: "Sign in required" }, { status: 401 })
    const client = createUserClient(token)
    const { data: auth } = await client.auth.getUser(token)
    if (!auth?.user) return NextResponse.json({ error: "Sign in required" }, { status: 401 })

    const slug = String(new URL(request.url).searchParams.get("slug") || "").trim()
    if (!slug) return NextResponse.json({ error: "Missing book" }, { status: 400 })

    const { data: book } = await client
      .from("books")
      .select("slug, title, epub_path, kind")
      .eq("slug", slug)
      .eq("kind", "full")
      .maybeSingle()
    if (!book?.epub_path) return NextResponse.json({ error: "No EPUB for this book" }, { status: 404 })

    const admin = isAdminUser(auth.user)
    if (!admin) {
      const { data: purchase } = await client
        .from("book_purchases")
        .select("book_slug")
        .eq("book_slug", slug)
        .eq("user_id", auth.user.id)
        .maybeSingle()
      if (!purchase) return NextResponse.json({ error: "Purchase required" }, { status: 403 })
    }

    const { data, error } = await client.storage.from("book-files").download(book.epub_path)
    if (error || !data) return NextResponse.json({ error: error?.message || "Download failed" }, { status: 404 })

    return new NextResponse(data, {
      headers: {
        "Content-Type": "application/epub+zip",
        "Content-Disposition": "inline",
        "Cache-Control": "private, max-age=600",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    return NextResponse.json({ error: error.message || "Download failed" }, { status: 500 })
  }
}
