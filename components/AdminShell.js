"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { signOutUser } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { Avatar } from "./Avatar"
import { useApp } from "./Providers"

const links = [
  { href: "/admin", key: "adminHome", match: (path) => path === "/admin", icon: DashIcon },
  { href: "/admin/maintenance", key: "adminMaintenance", match: (path) => path.startsWith("/admin/maintenance"), icon: WrenchIcon },
  { href: "/admin/books", key: "adminBooks", match: (path) => path.startsWith("/admin/books"), icon: BookIcon },
  { href: "/admin/paths", key: "adminPaths", match: (path) => path.startsWith("/admin/paths"), icon: PathIcon },
  { href: "/admin/for-you", key: "forYou", match: (path) => path.startsWith("/admin/for-you"), icon: HeartIcon },
  { href: "/admin/weekly", key: "weeklyNew", match: (path) => path.startsWith("/admin/weekly"), icon: StarIcon },
  { href: "/admin/full-books", key: "fullBooks", match: (path) => path.startsWith("/admin/full-books"), icon: BookIcon },
  { href: "/admin/rankings", key: "adminRankings", match: (path) => path.startsWith("/admin/rankings"), icon: RankIcon },
  { href: "/admin/collections", key: "adminCollections", match: (path) => path.startsWith("/admin/collections"), icon: StackIcon },
  { href: "/admin/quotes", key: "adminQuotes", match: (path) => path.startsWith("/admin/quotes"), icon: QuoteIcon },
  { href: "/admin/categories", key: "adminCategories", match: (path) => path.startsWith("/admin/categories"), icon: GridIcon },
  { href: "/admin/banners", key: "adminBanners", match: (path) => path.startsWith("/admin/banners"), icon: BannerIcon },
  { href: "/admin/telegram", key: "adminTelegram", match: (path) => path.startsWith("/admin/telegram"), icon: ChatIcon },
]

export function AdminShell({ children, requireAdmin = true, title, meta, action }) {
  const pathname = usePathname()
  const router = useRouter()
  const { lang, user, profile, authReady, isAdmin } = useApp()

  useEffect(() => {
    if (!requireAdmin || !authReady) return
    if (!user || !isAdmin) router.replace("/admin/login")
  }, [requireAdmin, authReady, user, isAdmin, router])

  if (requireAdmin && (!authReady || !user || !isAdmin)) {
    return (
      <div className="admin-desk">
        <p className="admin-loading">{t(lang, "loading")}</p>
      </div>
    )
  }

  const heading = title || t(lang, "admin")

  return (
    <div className={`admin-desk${lang === "my" ? " lang-my" : ""}`}>
      <div className="admin-card">
        <aside className="admin-side">
          <p className="admin-logo">Phat Hmat Tway</p>
          <nav className="admin-side-nav">
            {links.map((link) => {
              const Icon = link.icon
              const on = link.match(pathname)
              return (
                <Link key={link.href} href={link.href} className={on ? "on" : ""}>
                  <Icon />
                  {t(lang, link.key)}
                </Link>
              )
            })}
          </nav>
          <div className="admin-side-foot">
            <Link href="/">{t(lang, "backHome")}</Link>
            {user ? (
              <button type="button" onClick={() => signOutUser().then(() => router.replace("/admin/login"))}>
                {t(lang, "logOut")}
              </button>
            ) : null}
          </div>
        </aside>
        <section className="admin-main">
          <header className="admin-head">
            <div>
              <h1>{heading}</h1>
              {meta ? <p>{meta}</p> : null}
            </div>
            <div className="admin-head-tools">
              {action}
              <Avatar profile={profile} user={user} size={40} />
            </div>
          </header>
          {children}
        </section>
      </div>
    </div>
  )
}

function DashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4h7v7H4zm9 0h7v16h-7zM4 13h7v7H4z" />
    </svg>
  )
}
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4z" />
      <path d="M6 20a2 2 0 0 1 2-2h13" />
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
function BannerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16v12H4z" />
      <path d="M4 15l4-3 3 2 5-5 4 3" />
    </svg>
  )
}
function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 5h14v10H8l-3 3z" />
    </svg>
  )
}
function WrenchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.7 6.3a4.5 4.5 0 0 0-6.2 6.2L4 17l3 3 4.5-4.5a4.5 4.5 0 0 0 6.2-6.2L16 11l-3-3z" />
    </svg>
  )
}
function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 14.6 9l6 .7-4.5 4.1 1.3 5.9L12 16.8 6.6 19.7 7.9 13.8 3.4 9.7l6-.7z" />
    </svg>
  )
}
function PathIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm14-6a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8.5 13.5l7-5" />
    </svg>
  )
}
function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z" />
    </svg>
  )
}
function RankIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 17h4v4H4zm6-8h4v12h-4zm6-5h4v17h-4z" />
    </svg>
  )
}
function StackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8l8-4 8 4-8 4zm0 4 8 4 8-4M4 16l8 4 8-4" />
    </svg>
  )
}
function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7h5v6H8l-1 4H5l1-4H5V7zm9 0h5v6h-4l-1 4h-2l1-4h-1V7z" />
    </svg>
  )
}
