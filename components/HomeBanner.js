"use client"

import { useEffect, useState } from "react"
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

  const current = index % banners.length

  function showNext() {
    if (banners.length < 2) return
    setIndex((value) => (value + 1) % banners.length)
  }

  return (
    <section className="home-banner" aria-label={t(lang, "banner")}>
      <button type="button" className="home-banner-track" onClick={showNext}>
        {banners.map((banner, i) => (
          <div key={banner.id} className={`home-banner-slide${i === current ? " on" : ""}`} aria-hidden={i !== current}>
            <img src={banner.image_url} alt={i === current ? banner.title || t(lang, "banner") : ""} />
            {banner.title || banner.subtitle ? (
              <span className="home-banner-copy">
                {banner.title ? <strong>{banner.title}</strong> : null}
                {banner.subtitle ? <em>{banner.subtitle}</em> : null}
              </span>
            ) : null}
          </div>
        ))}
      </button>
      {banners.length > 1 ? (
        <div className="home-banner-dots">
          {banners.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={i === current ? "on" : ""}
              aria-label={`${t(lang, "banner")} ${i + 1}`}
              onClick={(event) => {
                event.stopPropagation()
                setIndex(i)
              }}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
