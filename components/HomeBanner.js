"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { safeBannerHref } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

export function HomeBanner() {
  const { lang, banners } = useApp()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!banners || banners.length < 2) return undefined
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % banners.length)
    }, 15000)
    return () => window.clearInterval(timer)
  }, [banners, index])

  if (!banners?.length) return null

  const banner = banners[index % banners.length]
  const href = safeBannerHref(banner.href)
  const inner = (
    <>
      <img src={banner.image_url} alt={banner.title || t(lang, "banner")} />
      {banner.title || banner.subtitle ? (
        <span className="home-banner-copy">
          {banner.title ? <strong>{banner.title}</strong> : null}
          {banner.subtitle ? <em>{banner.subtitle}</em> : null}
        </span>
      ) : null}
    </>
  )

  return (
    <section className="home-banner" aria-label={t(lang, "banner")}>
      {href ? (
        href.startsWith("/") ? (
          <Link href={href} className="home-banner-slide">
            {inner}
          </Link>
        ) : (
          <a href={href} className="home-banner-slide" target="_blank" rel="noreferrer">
            {inner}
          </a>
        )
      ) : (
        <div className="home-banner-slide">{inner}</div>
      )}
      {banners.length > 1 ? (
        <div className="home-banner-dots">
          {banners.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={i === index % banners.length ? "on" : ""}
              aria-label={`${t(lang, "banner")} ${i + 1}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
