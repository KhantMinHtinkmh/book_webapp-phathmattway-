import { supabase } from "@/src/lib/supabase"

export async function getProfile(userId) {
  const { data, error } = await supabase.from("profiles").select("id, display_name, avatar_url").eq("id", userId).maybeSingle()
  if (error) throw error
  return data
}

export async function sendSignupOtp({ email, displayName }) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: { display_name: displayName },
    },
  })
  if (error) throw error
}

export async function sendLoginOtp(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  })
  if (error) throw error
}

export async function verifyEmailOtp(email, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token: String(token || "").trim(),
    type: "email",
  })
  if (error) throw error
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
