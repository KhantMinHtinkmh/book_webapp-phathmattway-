const FALLBACK_SITE = "https://www.phathmattway.com"

export const SITE_URL = String(process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE).replace(/\/$/, "")

export const SITE_NAME = "Phat Hmat Tway"

export const SITE_DESCRIPTION =
  "Bilingual book summaries in English and Burmese. Read a short chaptered summary, then buy the full book."

export const DEFAULT_OG = "/icons/icon-512.png"

export function absUrl(path = "/") {
  if (!path) return SITE_URL
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}

export function clip(text, max = 160) {
  const value = String(text || "").replace(/\s+/g, " ").trim()
  if (value.length <= max) return value
  return `${value.slice(0, max - 1).trim()}…`
}

export function pageMeta({ title, description, path, index = true, image, type = "website" }) {
  const desc = clip(description || SITE_DESCRIPTION)
  const images = [{ url: absUrl(image || DEFAULT_OG), alt: title || SITE_NAME }]
  return {
    title,
    description: desc,
    alternates: path ? { canonical: path } : undefined,
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false, googleBot: { index: false, follow: false } },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      alternateLocale: ["my_MM"],
      url: path ? absUrl(path) : SITE_URL,
      title: title ? `${title} · ${SITE_NAME}` : SITE_NAME,
      description: desc,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: title ? `${title} · ${SITE_NAME}` : SITE_NAME,
      description: desc,
      images: images.map((item) => item.url),
    },
  }
}

export function bookMeta(book) {
  const title = book.en.title
  const author = book.en.author
  const description =
    book.en.blurb || `${title} by ${author}. ${book.minutes} min bilingual summary on Phat Hmat Tway.`
  return pageMeta({
    title,
    description,
    path: `/book/${book.slug}`,
    image: book.coverUrl || DEFAULT_OG,
    type: "article",
  })
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absUrl(DEFAULT_OG),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#site`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: ["en", "my"],
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#org` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  }
}

export function bookJsonLd(book) {
  const title = book.en.title
  const author = book.en.author
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${title} — summary`,
    description: `${title} by ${author}. Bilingual book summary on Phat Hmat Tway.`,
    inLanguage: ["en", "my"],
    url: absUrl(`/book/${book.slug}`),
    image: book.coverUrl ? absUrl(book.coverUrl) : absUrl(DEFAULT_OG),
    isAccessibleForFree: false,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      "@type": "Book",
      name: title,
      author: { "@type": "Person", name: author },
      inLanguage: ["en", "my"],
    },
  }
}
