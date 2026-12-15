"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { Avatar } from "@/components/Avatar"
import { InstallBanner } from "@/components/InstallBanner"
import { t } from "@/lib/i18n"
import { FEATURES, featureForPath, isFeatureBlocked } from "@/lib/maintenance"
import { ApprovalPopup } from "./ApprovalPopup"
import { MaintenanceScreen } from "./MaintenanceScreen"
import { useApp } from "./Providers"

const links = [
  { href: "/", key: "home", icon: HomeIcon },
  { href: "/full-books", key: "fullBooks", icon: BookNavIcon },
  { href: "/search", key: "search", icon: SearchIcon },
  { href: "/library", key: "library", icon: ShelfIcon },
  { href: "/profile", key: "profile", icon: PersonIcon },
]

const deskLinks = [
  { href: "/", key: "discover" },
  { href: "/library", key: "library" },
  { href: "/full-books", key: "fullBooks" },
  { href: "/quotes", key: "quotes" },
]

export function Shell({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { lang, setLang, user, profile, maintenance } = useApp()
  const [query, setQuery] = useState("")
  if (pathname.startsWith("/admin")) {
    return children
  }

  const featureId = featureForPath(pathname)
  const blocked = featureId ? isFeatureBlocked(maintenance, featureId) : false
  const featureKey = FEATURES.find((item) => item.id === featureId)?.key

  function searchDesk(event) {
    event.preventDefault()
    const needle = query.trim()
    router.push(needle ? `/search?q=${encodeURIComponent(needle)}` : "/search")
  }

  return (
    <div className="stage">
      <div className={`app${lang === "my" ? " lang-my" : ""}`}>
        <header className="site-head">
          <Link href="/" className="brand">
            Phat Hmat Tway
          </Link>
          <nav className="desk-nav">
            {deskLinks.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)
              return (
                <Link key={link.href} href={link.href} className={active ? "active" : ""}>
                  {t(lang, link.key)}
                </Link>
              )
            })}
          </nav>
          <form className="desk-search" onSubmit={searchDesk}>
            <input
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(lang, "searchPlaceholder")}
              aria-label={t(lang, "search")}
            />
            <button type="submit" aria-label={t(lang, "search")}>
              <SearchIcon />
            </button>
          </form>
          <div className="lang-switch" role="group" aria-label={t(lang, "language")}>
            <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>
              EN
            </button>
            <button type="button" className={lang === "my" ? "on" : ""} onClick={() => setLang("my")}>
              MY
            </button>
          </div>
          <Link href={user ? "/profile" : "/login"} className="desk-account">
            {user ? <Avatar profile={profile} user={user} size={28} /> : null}
            {user ? t(lang, "profile") : t(lang, "logIn")}
          </Link>
        </header>

        <InstallBanner />

        <main>{blocked ? <MaintenanceScreen lang={lang} featureKey={featureKey} /> : children}</main>
        <footer className="site-foot">
          <p>Phat Hmat Tway</p>
          <nav>
            <Link href="/privacy">{t(lang, "privacyPolicy")}</Link>
            <Link href="/terms">{t(lang, "termsOfService")}</Link>
            <Link href="/quotes">{t(lang, "quotes")}</Link>
          </nav>
        </footer>
        <nav className="tabbar">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)
            const Icon = link.icon
            return (
              <Link key={link.href} href={link.href} className={active ? "active" : ""}>
                {link.href === "/profile" && user ? <Avatar profile={profile} user={user} size={22} /> : <Icon />}
                <span>{t(lang, link.key)}</span>
              </Link>
            )
          })}
        </nav>
        <ApprovalPopup />
      </div>
    </div>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
    </svg>
  )
}
function BookNavIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4z" />
      <path d="M6 20a2 2 0 0 1 2-2h13" />
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" />
    </svg>
  )
}
function ShelfIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 4h4v16H5zm6 3h3v13h-3zm5-2h3v15h-3z" />
    </svg>
  )
}
function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19" />
    </svg>
  )
}
