"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Avatar } from "@/components/Avatar"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

const links = [
  { href: "/", key: "home", icon: HomeIcon },
  { href: "/categories", key: "categories", icon: GridIcon },
  { href: "/search", key: "search", icon: SearchIcon },
  { href: "/library", key: "library", icon: ShelfIcon },
  { href: "/profile", key: "profile", icon: PersonIcon },
]

export function Shell({ children }) {
  const pathname = usePathname()
  const { lang, setLang, player, stop, books, user, profile } = useApp()
  const showBrand =
    pathname === "/" ||
    pathname === "/categories" ||
    pathname === "/profile" ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/privacy" ||
    pathname === "/terms"
  const playing = player && player.status !== "idle" ? books.find((book) => book.slug === player.slug) : null

  if (pathname.startsWith("/admin")) {
    return children
  }

  return (
    <div className="stage">
      <div className={`app${lang === "my" ? " lang-my" : ""}`}>
        {showBrand ? (
          <header className="topbar">
            <div>
              <p className="brand">Phat Hmat Tway</p>
            </div>
            {pathname !== "/" ? (
              <div className="lang-switch" role="group" aria-label={t(lang, "language")}>
                <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>
                  EN
                </button>
                <button type="button" className={lang === "my" ? "on" : ""} onClick={() => setLang("my")}>
                  MY
                </button>
              </div>
            ) : null}
          </header>
        ) : null}

        <main className={playing ? "with-player" : ""}>{children}</main>

        {playing ? (
          <Link href={`/book/${playing.slug}`} className="mini-player">
            <span>
              <small>{t(lang, "nowPlaying")}</small>
              <strong>{player.title}</strong>
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault()
                stop()
              }}
              aria-label={t(lang, "pause")}
            >
              ■
            </button>
            <i style={{ width: `${Math.round(player.progress * 100)}%` }} />
          </Link>
        ) : null}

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
function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z" />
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
