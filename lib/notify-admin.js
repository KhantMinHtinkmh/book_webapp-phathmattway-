import { supabase } from "@/src/lib/supabase"

async function postEvent(path, body) {
  try {
    const { data } = await supabase.auth.getSession()
    await fetch(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: data.session?.access_token ? `Bearer ${data.session.access_token}` : "",
      },
      body: JSON.stringify(body || {}),
    })
  } catch {
    // Alerts are best-effort.
  }
}

export function notifySignup() {
  return postEvent("/api/telegram/signup", {})
}

export function notifyCatalogChange(payload) {
  return postEvent("/api/telegram/catalog", payload)
}
