"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { loadBook, loadCatalog } from "@/lib/catalog"
import { chunkSpeechText, pickVoice, waitForVoices } from "@/lib/device-speech"
import { getProfile, isAdminUser } from "@/lib/auth"
import { supabase } from "@/src/lib/supabase"

const AppContext = createContext(null)

const LANG_KEY = "phm-lang"
const THEME_KEY = "phm-theme"
const LIBRARY_KEY = "phm-library"
const OWNED_KEY = "phm-owned"

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]")
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function Providers({ children }) {
  const [lang, setLangState] = useState("en")
  const [theme, setThemeState] = useState("dark")
  const [library, setLibrary] = useState([])
  const [owned, setOwned] = useState([])
  const [ready, setReady] = useState(false)
  const [player, setPlayer] = useState(null)
  const [voiceNote, setVoiceNote] = useState(false)
  const [categories, setCategories] = useState([])
  const [books, setBooks] = useState([])
  const [banners, setBanners] = useState([])
  const [catalogError, setCatalogError] = useState("")
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const utteranceRef = useRef(null)
  const speechKeepAlive = useRef(null)
  const speechQueue = useRef([])
  const booksRef = useRef([])
  booksRef.current = books

  useEffect(() => {
    const stored = localStorage.getItem(LANG_KEY)
    if (stored === "my" || stored === "en") setLangState(stored)
    const storedTheme = localStorage.getItem(THEME_KEY)
    if (storedTheme === "light" || storedTheme === "dark") setThemeState(storedTheme)
    setLibrary(readList(LIBRARY_KEY))
    setOwned(readList(OWNED_KEY))
    let visitorKey = localStorage.getItem("phm-vid")
    if (!visitorKey) {
      visitorKey = crypto.randomUUID().replace(/-/g, "").slice(0, 32)
      localStorage.setItem("phm-vid", visitorKey)
    }
    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorKey }),
    }).catch(() => {})
    loadCatalog()
      .then(({ categories: nextCategories, books: nextBooks, banners: nextBanners }) => {
        setCategories(nextCategories)
        setBooks(nextBooks)
        setBanners(nextBanners)
        setCatalogError("")
      })
      .catch(() => {
        setCatalogError("catalog")
      })
      .finally(() => setReady(true))

    let ignore = false
    supabase.auth.getSession().then(({ data }) => {
      if (ignore) return
      const nextUser = data.session?.user || null
      setUser(nextUser)
      setAuthReady(true)
      if (nextUser) {
        getProfile(nextUser.id)
          .then((row) => {
            if (!ignore) setProfile(row)
          })
          .catch(() => {
            if (!ignore) setProfile(null)
          })
      }
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null
      setUser(nextUser)
      setAuthReady(true)
      if (!nextUser) {
        setProfile(null)
        window.speechSynthesis?.cancel()
        utteranceRef.current = null
        setPlayer(null)
        setBooks((list) =>
          list.map((book) => ({
            ...book,
            en: { ...book.en, summary: [] },
            my: { ...book.my, summary: [] },
          }))
        )
        return
      }
      getProfile(nextUser.id)
        .then(setProfile)
        .catch(() => setProfile(null))
    })
    return () => {
      ignore = true
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (speechKeepAlive.current) clearInterval(speechKeepAlive.current)
      speechQueue.current = []
      if (typeof window !== "undefined") window.speechSynthesis?.cancel()
    }
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
  }, [theme])

  function setLang(next) {
    setLangState(next)
    localStorage.setItem(LANG_KEY, next)
  }

  function setTheme(next) {
    setThemeState(next)
    localStorage.setItem(THEME_KEY, next)
    document.documentElement.setAttribute("data-theme", next)
  }

  function toggleSaved(slug) {
    setLibrary((current) => {
      const next = current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [slug, ...current]
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(next))
      return next
    })
  }

  function ownBook(slug) {
    setOwned((current) => {
      const next = current.includes(slug) ? current : [slug, ...current]
      localStorage.setItem(OWNED_KEY, JSON.stringify(next))
      return next
    })
    setLibrary((current) => {
      if (current.includes(slug)) return current
      const next = [slug, ...current]
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(next))
      return next
    })
  }

  function clearSpeechKeepAlive() {
    if (speechKeepAlive.current) {
      clearInterval(speechKeepAlive.current)
      speechKeepAlive.current = null
    }
  }

  function stop() {
    speechQueue.current = []
    clearSpeechKeepAlive()
    window.speechSynthesis?.cancel()
    utteranceRef.current = null
    setPlayer((current) => (current ? { ...current, status: "idle", progress: 0 } : null))
  }

  function speakNextChunk(book, speechLang, voice, totalChars, spoken) {
    const next = speechQueue.current.shift()
    if (!next) {
      clearSpeechKeepAlive()
      setPlayer((current) =>
        current && current.slug === book.slug ? { ...current, status: "idle", progress: 1 } : current
      )
      return
    }
    const utterance = new SpeechSynthesisUtterance(next)
    if (voice) utterance.voice = voice
    utterance.lang = speechLang === "my" ? "my-MM" : "en-US"
    utterance.rate = speechLang === "my" ? 0.92 : 1
    utterance.onboundary = (event) => {
      if (!totalChars) return
      const progress = Math.min(1, (spoken + (event.charIndex || 0)) / totalChars)
      setPlayer((current) => (current ? { ...current, progress } : current))
    }
    utterance.onend = () => speakNextChunk(book, speechLang, voice, totalChars, spoken + next.length)
    utterance.onerror = () => speakNextChunk(book, speechLang, voice, totalChars, spoken + next.length)
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  async function speak(book, speechLang) {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setVoiceNote(true)
      return
    }
    const text = book[speechLang]?.summaryPlain || ""
    const chunks = chunkSpeechText(text)
    if (!chunks.length) {
      setVoiceNote(true)
      return
    }
    window.speechSynthesis.cancel()
    const voices = await waitForVoices()
    const voice = pickVoice(voices, speechLang)
    setVoiceNote(speechLang === "my" && (!voice || !/my|burm|myanmar/i.test(`${voice.lang} ${voice.name}`)))
    speechQueue.current = chunks
    const totalChars = chunks.join(" ").length
    setPlayer({
      slug: book.slug,
      lang: speechLang,
      title: book[speechLang].title,
      status: "playing",
      progress: 0,
    })
    clearSpeechKeepAlive()
    speechKeepAlive.current = setInterval(() => {
      if (!window.speechSynthesis.speaking) return
      window.speechSynthesis.pause()
      window.speechSynthesis.resume()
    }, 12000)
    speakNextChunk(book, speechLang, voice, totalChars, 0)
  }

  function togglePlay(book, speechLang) {
    const hasText = book?.[speechLang]?.summaryPlain || book?.[speechLang]?.summary?.length
    if (!hasText) return
    if (player?.slug === book.slug && player.status === "playing") {
      window.speechSynthesis?.pause()
      setPlayer({ ...player, status: "paused" })
      return
    }
    if (player?.slug === book.slug && player.status === "paused") {
      window.speechSynthesis?.resume()
      setPlayer({ ...player, status: "playing" })
      return
    }
    speak(book, speechLang)
  }

  const ensureBook = useCallback(async (slug, { withSummary = false } = {}) => {
    const current = booksRef.current.find((book) => book.slug === slug)
    if (withSummary && current?.en?.summary?.length) return current
    if (!withSummary && current) return current
    const full = await loadBook(slug, { withSummary })
    if (!full) return current || null
    setBooks((list) => {
      const index = list.findIndex((book) => book.slug === slug)
      if (index === -1) return [...list, full]
      const next = list.slice()
      next[index] = full
      return next
    })
    return full
  }, [])

  const value = useMemo(
    () => ({
      lang,
      setLang,
      theme,
      setTheme,
      ready,
      library,
      owned,
      toggleSaved,
      ownBook,
      player,
      voiceNote,
      togglePlay,
      stop,
      categories,
      books,
      banners,
      catalogError,
      ensureBook,
      user,
      profile,
      setProfile,
      authReady,
      isAdmin: isAdminUser(user),
    }),
    [lang, theme, ready, library, owned, player, voiceNote, categories, books, banners, catalogError, user, profile, authReady]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error("useApp must be used inside Providers")
  return value
}
