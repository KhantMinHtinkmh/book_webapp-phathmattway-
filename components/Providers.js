"use client"

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react"

const AppContext = createContext(null)

const LANG_KEY = "phm-lang"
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
  const [library, setLibrary] = useState([])
  const [owned, setOwned] = useState([])
  const [ready, setReady] = useState(false)
  const [player, setPlayer] = useState(null)
  const [voiceNote, setVoiceNote] = useState(false)
  const utteranceRef = useRef(null)

  useEffect(() => {
    const stored = localStorage.getItem(LANG_KEY)
    if (stored === "my" || stored === "en") setLangState(stored)
    setLibrary(readList(LIBRARY_KEY))
    setOwned(readList(OWNED_KEY))
    setReady(true)
  }, [])

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis?.cancel()
    }
  }, [])

  function setLang(next) {
    setLangState(next)
    localStorage.setItem(LANG_KEY, next)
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

  function stop() {
    window.speechSynthesis?.cancel()
    utteranceRef.current = null
    setPlayer((current) => (current ? { ...current, status: "idle", progress: 0 } : null))
  }

  function speak(book, speechLang) {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setVoiceNote(true)
      return
    }
    window.speechSynthesis.cancel()
    const text = book[speechLang].summary.join(" ")
    const utterance = new SpeechSynthesisUtterance(text)
    const voices = window.speechSynthesis.getVoices()
    const wanted = speechLang === "my" ? "my" : "en"
    const match = voices.find((voice) => voice.lang.toLowerCase().startsWith(wanted))
    if (match) utterance.voice = match
    utterance.lang = speechLang === "my" ? "my-MM" : "en-US"
    utterance.rate = speechLang === "my" ? 0.92 : 1
    setVoiceNote(!match && voices.length > 0 && speechLang === "my")
    utterance.onboundary = (event) => {
      if (!text.length) return
      const progress = Math.min(1, (event.charIndex || 0) / text.length)
      setPlayer((current) => (current ? { ...current, progress } : current))
    }
    utterance.onend = () => {
      setPlayer((current) =>
        current && current.slug === book.slug ? { ...current, status: "idle", progress: 1 } : current
      )
    }
    utteranceRef.current = utterance
    setPlayer({
      slug: book.slug,
      lang: speechLang,
      title: book[speechLang].title,
      status: "playing",
      progress: 0,
    })
    window.speechSynthesis.speak(utterance)
  }

  function togglePlay(book, speechLang) {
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

  const value = useMemo(
    () => ({
      lang,
      setLang,
      ready,
      library,
      owned,
      toggleSaved,
      ownBook,
      player,
      voiceNote,
      togglePlay,
      stop,
    }),
    [lang, ready, library, owned, player, voiceNote]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error("useApp must be used inside Providers")
  return value
}
