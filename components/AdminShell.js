"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { signOutUser } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

export function AdminShell({ children, requireAdmin = true }) {
  const pathname = usePathname()
  const router = useRouter()
  const { lang, user, authReady, isAdmin } = useApp()

  useEffect(() => {
    if (!requireAdmin || !authReady) return
    if (!user || !isAdmin) router.replace("/admin/login")
  }, [requireAdmin, authReady, user, isAdmin, router])

  if (requireAdmin && (!authReady || !user || !isAdmin)) {
    return (
      <div className="admin-root">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  return (
    <div className="admin-root">
      <header className="admin-bar">
        <div>
          <p className="brand">Phat Hmat Tway</p>
          <p className="muted">{t(lang, "admin")}</p>
        </div>
        <nav className="admin-nav">
          <Link href="/admin" className={pathname === "/admin" ? "on" : ""}>
            {t(lang, "adminHome")}
          </Link>
          <Link href="/admin/books" className={pathname.startsWith("/admin/books") ? "on" : ""}>
            {t(lang, "adminBooks")}
          </Link>
          <Link href="/admin/categories" className={pathname.startsWith("/admin/categories") ? "on" : ""}>
            {t(lang, "adminCategories")}
          </Link>
          <Link href="/admin/banners" className={pathname.startsWith("/admin/banners") ? "on" : ""}>
            {t(lang, "adminBanners")}
          </Link>
          <Link href="/">{t(lang, "backHome")}</Link>
          {user ? (
            <button type="button" className="choice" onClick={() => signOutUser().then(() => router.replace("/admin/login"))}>
              {t(lang, "logOut")}
            </button>
          ) : null}
        </nav>
      </header>
      {children}
    </div>
  )
}
