"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Avatar } from "@/components/Avatar"
import { InstallPanel } from "@/components/InstallPanel"
import { signOutUser, updateProfile, uploadAvatar } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
import { useApp } from "@/components/Providers"

export default function ProfilePage() {
  const { lang, setLang, theme, setTheme, library, owned, user, profile, setProfile } = useApp()
  const fileRef = useRef(null)
  const [name, setName] = useState("")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (profile?.display_name) setName(profile.display_name)
  }, [profile])

  const displayName = profile?.display_name || ""

  async function saveName(event) {
    event.preventDefault()
    if (!user) return
    setBusy(true)
    setError("")
    try {
      const next = await updateProfile(user.id, { display_name: name.trim() })
      setProfile(next)
      setNotice(t(lang, "profileSaved"))
    } catch (nextError) {
      setError(nextError.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function changeAvatar(event) {
    const file = event.target.files?.[0]
    if (!file || !user) return
    setBusy(true)
    setError("")
    try {
      const avatarUrl = await uploadAvatar(user.id, file)
      const next = await updateProfile(user.id, { avatar_url: avatarUrl })
      setProfile(next)
      setNotice(t(lang, "profileSaved"))
    } catch (nextError) {
      setError(nextError.message || t(lang, "authError"))
    } finally {
      setBusy(false)
      event.target.value = ""
    }
  }

  async function logout() {
    await signOutUser()
  }

  return (
    <div className="page">
      <h1>{t(lang, "profile")}</h1>
      {user ? (
        <section className="panel profile-card">
          <Avatar profile={profile} user={user} size={88} />
          <div>
            <p className="profile-name">{displayName || user.email}</p>
            <p className="muted">{user.email}</p>
            <button type="button" className="choice" onClick={() => fileRef.current?.click()} disabled={busy}>
              {t(lang, "changePhoto")}
            </button>
            <input ref={fileRef} className="file-hidden" type="file" accept="image/*" onChange={changeAvatar} />
          </div>
        </section>
      ) : (
        <section className="panel">
          <p>{t(lang, "needLogin")}</p>
          <div className="choice-row">
            <Link href="/login" className="choice on">
              {t(lang, "logIn")}
            </Link>
            <Link href="/signup" className="choice">
              {t(lang, "signUp")}
            </Link>
          </div>
        </section>
      )}

      {user ? (
        <form className="auth-form" onSubmit={saveName}>
          <label>
            {t(lang, "displayName")}
            <input
              value={name}
              onChange={(event) => setName(toUnicode(event.target.value))}
              placeholder={displayName}
            />
          </label>
          {error ? <p className="voice-note">{error}</p> : null}
          {notice ? <p className="muted">{notice}</p> : null}
          <button type="submit" className="choice on" disabled={busy}>
            {t(lang, "saveProfile")}
          </button>
          <button type="button" className="choice" onClick={logout}>
            {t(lang, "logOut")}
          </button>
        </form>
      ) : null}

      <InstallPanel />

      <section className="panel">
        <h2>{t(lang, "appearance")}</h2>
        <div className="choice-row">
          <button type="button" className={theme === "light" ? "choice on" : "choice"} onClick={() => setTheme("light")}>
            {t(lang, "lightMode")}
          </button>
          <button type="button" className={theme === "dark" ? "choice on" : "choice"} onClick={() => setTheme("dark")}>
            {t(lang, "darkMode")}
          </button>
        </div>
      </section>
      <section className="panel">
        <h2>{t(lang, "language")}</h2>
        <div className="choice-row">
          <button type="button" className={lang === "en" ? "choice on" : "choice"} onClick={() => setLang("en")}>
            {t(lang, "english")}
          </button>
          <button type="button" className={lang === "my" ? "choice on" : "choice"} onClick={() => setLang("my")}>
            {t(lang, "burmese")}
          </button>
        </div>
      </section>
      <section className="stats">
        <div>
          <strong>{library.length}</strong>
          <span>{t(lang, "savedSection")}</span>
        </div>
        <div>
          <strong>{owned.length}</strong>
          <span>{t(lang, "owned")}</span>
        </div>
      </section>
      <p className="about">{t(lang, "about")}</p>
    </div>
  )
}
