import { supabase } from "@/src/lib/supabase"

export async function notifyBookPurchase(slug) {
  try {
    const { data } = await supabase.auth.getSession()
    await fetch("/api/telegram/purchase", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: data.session?.access_token ? `Bearer ${data.session.access_token}` : "",
      },
      body: JSON.stringify({ slug }),
    })
  } catch {
    // Alerts are best-effort.
  }
}
