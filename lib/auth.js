import { supabase } from "@/src/lib/supabase"

const OTP_PENDING_KEY = "phm-otp"

export async function getProfile(userId) {
  const { data, error } = await supabase.from("profiles").select("id, display_name, avatar_url").eq("id", userId).maybeSingle()
  if (error) throw error
  return data
}

function emailRedirectTo(next) {
  if (typeof window === "undefined") return undefined
  const url = new URL("/auth/callback", window.location.origin)
  url.searchParams.set("next", safeNextPath(next))
  return url.toString()
}

export function maskEmail(email) {
  const [local, domain] = String(email || "").split("@")
  if (!domain) return email
  const shown = local.slice(0, 1) || "?"
  return `${shown}•••@${domain}`
}

export function saveOtpPending(payload) {
  if (typeof window === "undefined") return
  sessionStorage.setItem(OTP_PENDING_KEY, JSON.stringify({ ...payload, sentAt: Date.now() }))
}

export function readOtpPending() {
  if (typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(OTP_PENDING_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearOtpPending() {
  if (typeof window === "undefined") return
  sessionStorage.removeItem(OTP_PENDING_KEY)
}

export async function sendSignupOtp({ email, password, displayName, next, resend = false }) {
  saveOtpPending({ email, displayName, mode: "signup", next: safeNextPath(next) })
  if (resend) {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: emailRedirectTo(next) },
    })
    if (error) {
      clearOtpPending()
      throw error
    }
    return
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: emailRedirectTo(next),
    },
  })
  if (error) {
    clearOtpPending()
    throw error
  }
  if (data.session) await supabase.auth.signOut()
}

export async function sendLoginOtp(email, { password, next, resend = false } = {}) {
  if (!resend) {
    saveOtpPending({ email, mode: "login", next: safeNextPath(next) })
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      clearOtpPending()
      throw error
    }
    await supabase.auth.signOut()
  }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: emailRedirectTo(next),
    },
  })
  if (error) throw error
  saveOtpPending({ email, mode: "login", next: safeNextPath(next) })
}

export async function verifyEmailOtp(email, token, mode = "login") {
  const type = mode === "signup" ? "signup" : "email"
  const attempt = await supabase.auth.verifyOtp({
    email,
    token: String(token || "").trim(),
    type,
  })
  if (attempt.error && type === "signup") {
    const fallback = await supabase.auth.verifyOtp({
      email,
      token: String(token || "").trim(),
      type: "email",
    })
    if (fallback.error) throw fallback.error
    clearOtpPending()
    return fallback.data
  }
  if (attempt.error) throw attempt.error
  clearOtpPending()
  return attempt.data
}

export async function completeEmailLink({ tokenHash, type = "email", code }) {
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) throw error
    clearOtpPending()
    return data
  }
  if (tokenHash) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    })
    if (error) throw error
    clearOtpPending()
    return data
  }
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  if (data.session) clearOtpPending()
  return data
}

export async function signInUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function updateProfile(userId, fields) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select("id, display_name, avatar_url")
    .single()
  if (error) throw error
  return data
}

export async function uploadAvatar(userId, file) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")
  const path = `${userId}/avatar.${ext || "jpg"}`
  const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
    upsert: true,
    contentType: file.type,
  })
  if (uploadError) throw uploadError
  const { data } = supabase.storage.from("avatars").getPublicUrl(path)
  return `${data.publicUrl}?t=${Date.now()}`
}

export function safeNextPath(value) {
  if (typeof value !== "string") return "/profile"
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://")) return "/profile"
  return value
}

export function isAdminUser(user) {
  return user?.app_metadata?.role === "admin"
}

export async function signInAdmin({ email, password }) {
  const data = await signInUser({ email, password })
  if (!isAdminUser(data.user)) {
    await signOutUser()
    throw new Error("not-admin")
  }
  return data
}
