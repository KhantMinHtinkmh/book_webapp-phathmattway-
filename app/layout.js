import { Literata, Manrope, Noto_Sans_Myanmar, Padauk } from "next/font/google"
import { Providers } from "@/components/Providers"
import { Shell } from "@/components/Shell"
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
  title: "Phat Hmat Tway",
  description: "Read book summaries in English and Burmese, then buy the full book.",
  manifest: "/manifest.webmanifest",
  applicationName: "Phat Hmat Tway",
  appleWebApp: {
    capable: true,
    title: "Phat Hmat Tway",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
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
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  )
}
