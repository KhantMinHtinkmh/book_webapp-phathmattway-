import { Literata, Manrope, Noto_Sans_Myanmar, Padauk } from "next/font/google"
import { JsonLd } from "@/components/JsonLd"
import { Providers } from "@/components/Providers"
import { Shell } from "@/components/Shell"
import { DEFAULT_OG, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absUrl, websiteJsonLd } from "@/lib/seo"
import "./globals.css"

const ui = Manrope({ subsets: ["latin"], variable: "--font-ui" })
const read = Literata({ subsets: ["latin"], variable: "--font-read" })
const myanmarUi = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "600", "700"],
  variable: "--font-my-ui",
})
const myanmar = Padauk({
  subsets: ["myanmar"],
  weight: ["400", "700"],
  variable: "--font-my",
})

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  keywords: ["Phat Hmat Tway", "book summaries", "Burmese", "Myanmar", "English", "bilingual books"],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "books",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    alternateLocale: ["my_MM"],
    url: SITE_URL,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: absUrl(DEFAULT_OG), alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [absUrl(DEFAULT_OG)],
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#12122a",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${ui.variable} ${read.variable} ${myanmar.variable} ${myanmarUi.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('phm-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`,
          }}
        />
      </head>
      <body>
        <JsonLd data={websiteJsonLd()} />
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  )
}
