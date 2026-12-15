"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { loadBook, loadCatalog } from "@/lib/catalog"
import { getProfile, isAdminUser, updateProfile } from "@/lib/auth"
import { loadMaintenanceStatus } from "@/lib/maintenance"
import { supabase } from "@/src/lib/supabase"

const AppContext = createContext(null)

const LANG_KEY = "phm-lang"
const THEME_KEY = "phm-theme"
const LIBRARY_KEY = "phm-library"
const OWNED_KEY = "phm-owned"
const PENDING_KEY = "phm-pending"
const HISTORY_KEY = "phm-history"
const USAGE_KEY = "phm-usage-days"
const GOAL_KEY = "phm-daily-goal"

function clampGoal(value) {
  const minutes = Math.round(Number(value) || 15)
  return Math.max(1, Math.min(240, minutes))
}

function yangonDay() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
}

function readUsageMap() {
  try {
    const value = JSON.parse(localStorage.getItem(USAGE_KEY) || "{}")
    return value && typeof value === "object" && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]")
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function readPending() {
  try {
    const value = JSON.parse(localStorage.getItem(PENDING_KEY) || "[]")
    if (!Array.isArray(value)) return []
    return value
      .map((item) => (typeof item === "string" ? { slug: item, title: item } : item))
      .filter((item) => item?.slug)
  } catch {
    return []
  }
}

function writePending(next) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(next))
  return next
}

export function Providers({ children }) {
  const [lang, setLangState] = useState("en")
  const [theme, setThemeState] = useState("dark")
  const [library, setLibrary] = useState([])
  const [owned, setOwned] = useState([])
  const [pending, setPending] = useState([])
  const [history, setHistory] = useState([])
  const [usageDays, setUsageDays] = useState({})
  const [dailyGoal, setDailyGoalState] = useState(15)
  const [approval, setApproval] = useState(null)
  const pendingRef = useRef([])
  const goalTimer = useRef(0)
  const [ready, setReady] = useState(false)
  const [categories, setCategories] = useState([])
  const [books, setBooks] = useState([])
  const [fullBooks, setFullBooks] = useState([])
  const [banners, setBanners] = useState([])
  const [discover, setDiscover] = useState({
    paths: [],
    forYou: [],
    weeklyNew: [],
    fullBooks: [],
    rankings: [],
    collections: [],
    quotes: [],
  })
  const [catalogError, setCatalogError] = useState("")
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [maintenance, setMaintenance] = useState({ flags: {}, onAllowList: false, allowedFeatures: [] })
  const booksRef = useRef([])
  const fullBooksRef = useRef([])
  const ownedRef = useRef([])
  booksRef.current = books
  fullBooksRef.current = fullBooks
  ownedRef.current = owned

  useEffect(() => {
    const stored = localStorage.getItem(LANG_KEY)
    if (stored === "my" || stored === "en") setLangState(stored)
    const storedTheme = localStorage.getItem(THEME_KEY)
    if (storedTheme === "light" || storedTheme === "dark") setThemeState(storedTheme)
    setLibrary(readList(LIBRARY_KEY))
    setOwned(readList(OWNED_KEY))
    setPending(readPending())
    setHistory(readList(HISTORY_KEY))
    setUsageDays(readUsageMap())
    const storedGoal = clampGoal(localStorage.getItem(GOAL_KEY) || 15)
    setDailyGoalState(storedGoal)
    let visitorKey = localStorage.getItem("phm-vid")
    if (!visitorKey) {
      visitorKey = crypto.randomUUID().replace(/-/g, "").slice(0, 32)
      localStorage.setItem("phm-vid", visitorKey)
    }
    function ping(minutes = 1) {
      const map = readUsageMap()
      const day = yangonDay()
      map[day] = Math.min(180, (Number(map[day]) || 0) + minutes)
      localStorage.setItem(USAGE_KEY, JSON.stringify(map))
      setUsageDays(map)
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorKey, minutes }),
      }).catch(() => {})
    }
    ping(1)
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") ping(1)
    }, 60000)
    const onVis = () => {
      if (document.visibilityState === "visible") ping(1)
    }
    document.addEventListener("visibilitychange", onVis)
    loadCatalog()
      .then(({ categories: nextCategories, books: nextBooks, fullBooks: nextFullBooks, banners: nextBanners, discover: nextDiscover }) => {
        setCategories(nextCategories)
        setBooks(nextBooks)
        setFullBooks(nextFullBooks || [])
        setBanners(nextBanners)
        if (nextDiscover) setDiscover(nextDiscover)
        setCatalogError("")
      })
      .catch(() => {
        setCatalogError("catalog")
      })
      .finally(() => setReady(true))

    let ignore = false
    function refreshMaintenance(nextUser) {
      loadMaintenanceStatus(nextUser?.id)
        .then((status) => {
          if (!ignore) setMaintenance(status)
        })
        .catch(() => {
          if (!ignore) setMaintenance({ flags: {}, onAllowList: false, allowedFeatures: [] })
        })
    }
    refreshMaintenance(null)
    supabase.auth.getSession().then(({ data }) => {
      if (ignore) return
      const nextUser = data.session?.user || null
      setUser(nextUser)
      setAuthReady(true)
      refreshMaintenance(nextUser)
      if (nextUser) {
        getProfile(nextUser.id)
          .then((row) => {
            if (!ignore) {
              setProfile(row)
              if (row?.daily_goal_minutes) {
                const minutes = clampGoal(row.daily_goal_minutes)
                setDailyGoalState(minutes)
                localStorage.setItem(GOAL_KEY, String(minutes))
              }
            }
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
      refreshMaintenance(nextUser)
      if (!nextUser) {
        setPending(writePending([]))
        pendingRef.current = []
        setApproval(null)
        setProfile(null)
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
        .then((row) => {
          setProfile(row)
          if (row?.daily_goal_minutes) {
            const minutes = clampGoal(row.daily_goal_minutes)
            setDailyGoalState(minutes)
            localStorage.setItem(GOAL_KEY, String(minutes))
          }
        })
        .catch(() => setProfile(null))
    })
    return () => {
      ignore = true
      listener.subscription.unsubscribe()
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [])

  const ensureBook = useCallback(async (slug, { withSummary = false } = {}) => {
    const current =
      booksRef.current.find((book) => book.slug === slug) || fullBooksRef.current.find((book) => book.slug === slug)
    if (withSummary && current?.en?.summary?.length) return current
    if (!withSummary && current) return current
    const full = await loadBook(slug, { withSummary })
    if (!full) return current || null
    const setter = full.kind === "full" ? setFullBooks : setBooks
    setter((list) => {
      const index = list.findIndex((book) => book.slug === slug)
      if (index === -1) return [...list, full]
      const next = list.slice()
      next[index] = full
      return next
    })
    return full
  }, [])

  const ownBook = useCallback((slug) => {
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
  }, [])

  useEffect(() => {
    pendingRef.current = pending
  }, [pending])

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
  }, [theme])

  useEffect(() => {
    if (!user) return undefined
    let ignore = false

    async function syncClaims() {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (!token) return
      const response = await fetch("/api/payments/claim", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const body = await response.json().catch(() => ({}))
      if (ignore || !response.ok) return

      const purchased = [...new Set(body.purchases || [])]
      const purchasedSet = new Set(purchased)
      const latest = new Map()
      for (const row of body.claims || []) {
        if (!latest.has(row.book_slug)) latest.set(row.book_slug, row)
      }

      const waiting = []
      for (const row of latest.values()) {
        if (row.status === "pending" && !purchasedSet.has(row.book_slug)) {
          waiting.push({ slug: row.book_slug, title: row.book_title || row.book_slug })
        }
      }

      const wasPending = new Set(pendingRef.current.map((item) => item.slug))
      setOwned(() => {
        localStorage.setItem(OWNED_KEY, JSON.stringify(purchased))
        return purchased
      })

      for (const slug of purchased) {
        if (!wasPending.has(slug)) continue
        ensureBook(slug, { withSummary: true }).catch(() => {})
        const claim = latest.get(slug)
        setApproval({ slug, title: claim?.book_title || slug })
      }

      pendingRef.current = waiting
      setPending(writePending(waiting))
    }

    syncClaims().catch(() => {})
    const timer = setInterval(() => {
      if (pendingRef.current.length) syncClaims().catch(() => {})
    }, 4000)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [user, ensureBook])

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

  function markPending(slug, title) {
    setPending((current) => {
      const next = [{ slug, title: title || slug }, ...current.filter((item) => item.slug !== slug)]
      pendingRef.current = next
      return writePending(next)
    })
  }

  function dismissApproval() {
    setApproval(null)
  }

  function claimStatus(slug) {
    if (owned.includes(slug)) return "approved"
    if (pending.some((item) => item.slug === slug)) return "pending"
    return "none"
  }

  const setDailyGoal = useCallback(
    (minutes) => {
      const value = clampGoal(minutes)
      setDailyGoalState(value)
      localStorage.setItem(GOAL_KEY, String(value))
      if (!user) return
      window.clearTimeout(goalTimer.current)
      goalTimer.current = window.setTimeout(() => {
        updateProfile(user.id, { daily_goal_minutes: value })
          .then(setProfile)
          .catch(() => {})
      }, 400)
    },
    [user]
  )

  const rememberBook = useCallback((slug) => {
    if (!slug) return
    setHistory((current) => {
      const next = [slug, ...current.filter((item) => item !== slug)].slice(0, 40)
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
      return next
    })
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
      pending,
      history,
      usageDays,
      dailyGoal,
      setDailyGoal,
      approval,
      toggleSaved,
      ownBook,
      markPending,
      dismissApproval,
      claimStatus,
      categories,
      books,
      fullBooks,
      banners,
      discover,
      catalogError,
      ensureBook,
      rememberBook,
      user,
      profile,
      setProfile,
      authReady,
      isAdmin: isAdminUser(user),
      maintenance,
      refreshMaintenance: () => loadMaintenanceStatus(user?.id).then(setMaintenance),
    }),
    [
      lang,
      theme,
      ready,
      library,
      owned,
      pending,
      history,
      usageDays,
      dailyGoal,
      setDailyGoal,
      approval,
      categories,
      books,
      fullBooks,
      banners,
      discover,
      catalogError,
      ensureBook,
      rememberBook,
      ownBook,
      user,
      profile,
      authReady,
      maintenance,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error("useApp must be used inside Providers")
  return value
}
