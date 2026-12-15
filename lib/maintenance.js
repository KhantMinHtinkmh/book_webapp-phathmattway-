import { supabase } from "@/src/lib/supabase"

export const FEATURES = [
  { id: "app", key: "maintApp" },
  { id: "browse", key: "maintBrowse" },
  { id: "summaries", key: "maintSummaries" },
  { id: "checkout", key: "maintCheckout" },
  { id: "library", key: "maintLibrary" },
  { id: "search", key: "maintSearch" },
  { id: "signup", key: "maintSignup" },
]

const OPEN_PREFIXES = ["/admin", "/login", "/privacy", "/terms", "/auth/", "/maintenance"]

export function featureForPath(pathname) {
  if (!pathname) return "browse"
  if (OPEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix))) return null
  if (pathname.startsWith("/signup") || pathname.startsWith("/verify")) return "signup"
  if (pathname.startsWith("/search")) return "search"
  if (pathname.startsWith("/library")) return "library"
  if (pathname.startsWith("/book/") && pathname.includes("/buy")) return "checkout"
  if (pathname.startsWith("/full-books/") && pathname !== "/full-books") return "checkout"
  if (pathname.startsWith("/book/")) return "summaries"
  if (pathname.startsWith("/category") || pathname === "/categories" || pathname === "/full-books") return "browse"
  if (pathname === "/profile") return "app"
  if (pathname === "/") return "browse"
  return "browse"
}

export function canBypass(status, featureId) {
  if (!status?.onAllowList) return false
  const allowed = status.allowedFeatures
  if (!allowed || allowed.length === 0) return true
  return allowed.includes(featureId)
}

export function isFeatureBlocked(status, featureId) {
  if (!status || !featureId) return false
  const flags = status.flags || {}
  if (flags.app && !canBypass(status, "app")) return true
  if (featureId === "app") return Boolean(flags.app) && !canBypass(status, "app")
  if (!flags[featureId]) return false
  return !canBypass(status, featureId)
}

export async function loadMaintenanceStatus(userId) {
  const { data: rows, error } = await supabase
    .from("maintenance_features")
    .select("id, maintenance_on")
  if (error) throw error
  const flags = {}
  for (const row of rows || []) flags[row.id] = Boolean(row.maintenance_on)

  if (!userId) {
    return { flags, onAllowList: false, allowedFeatures: [] }
  }

  const [{ data: allow }, { data: access }] = await Promise.all([
    supabase.from("maintenance_allow_list").select("user_id").eq("user_id", userId).maybeSingle(),
    supabase.from("maintenance_access").select("feature_id").eq("user_id", userId),
  ])
  return {
    flags,
    onAllowList: Boolean(allow?.user_id),
    allowedFeatures: (access || []).map((row) => row.feature_id),
  }
}
