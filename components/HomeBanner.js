"use client"

import { useEffect, useMemo, useState } from "react"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

export function HomeBanner() {
  const { lang, banners } = useApp()
  const slides = useMemo(() => {
    if (banners?.length) return banners
    return [
      {
        id: "welcome",
        image_url: "",
        title: t(lang, "bannerWelcome"),
        subtitle: t(lang, "bannerWelcomeSub"),
      },
    ]
  }, [banners, lang])
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return undefined
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 15000)
    return () => window.clearInterval(timer)
  }, [slides, index])

  const current = index % slides.length

  function showNext() {
    if (slides.length < 2) return
    setIndex((value) => (value + 1) % slides.length)
  }

  return (
    <section className="home-banner" aria-label={t(lang, "banner")}>
      <button type="button" className="home-banner-track" onClick={showNext}>
        {slides.map((banner, i) => (
          <div key={banner.id} className={`home-banner-slide${i === current ? " on" : ""}`} aria-hidden={i !== current}>
            {banner.image_url ? (
              <img src={banner.image_url} alt={i === current ? banner.title || t(lang, "banner") : ""} />
            ) : (
              <div className="home-banner-fallback" aria-hidden="true" />
            )}
            {banner.title || banner.subtitle ? (
              <span className="home-banner-copy">
                {banner.title ? <strong>{banner.title}</strong> : null}
                {banner.subtitle ? <em>{banner.subtitle}</em> : null}
              </span>
            ) : null}
          </div>
        ))}
      </button>
      {slides.length > 1 ? (
        <div className="home-banner-dots">
          {slides.map((item, i) => (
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
