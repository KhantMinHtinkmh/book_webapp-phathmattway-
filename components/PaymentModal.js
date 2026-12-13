"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { downloadPurchasedBook, formatKs } from "@/lib/download-book"
import { PAYEE } from "@/lib/payment-info"
import { t } from "@/lib/i18n"
import { supabase } from "@/src/lib/supabase"

export function PaymentModal({ lang, book, purchased = false, user, onClose, onApproved }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState("")
  const [status, setStatus] = useState(purchased ? "approved" : "none")
  const statusRef = useRef(status)
  const inputRef = useRef(null)
  statusRef.current = status

  useEffect(() => {
    if (purchased) setStatus("approved")
  }, [purchased])

  useEffect(() => {
    if (!file) {
      setPreview("")
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!user || purchased) return undefined
    let ignore = false
    async function load() {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (!token) return
      const response = await fetch(`/api/payments/claim?slug=${encodeURIComponent(book.slug)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const body = await response.json().catch(() => ({}))
      if (ignore) return
      if (body.purchased || body.status === "approved") {
        if (statusRef.current !== "approved") {
          setStatus("approved")
          const latest = await onApproved?.()
          downloadPurchasedBook(latest || book, lang)
        }
      } else if (body.status === "pending" || body.status === "declined") {
        setStatus(body.status)
      }
    }
    load().catch(() => {})
    const timer = setInterval(() => {
      if (statusRef.current === "pending") load().catch(() => {})
    }, 4000)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [user, purchased, book.slug, book, lang, onApproved])

  function pick(next) {
    if (!next || !next.type.startsWith("image/")) {
      setError(t(lang, "payNeedImage"))
      return
    }
    setError("")
    setFile(next)
  }

  async function submit() {
    if (busy || !file || !user) return
    setBusy(true)
    setError("")
    try {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      const form = new FormData()
      form.append("slug", book.slug)
      form.append("receipt", file)
      const response = await fetch("/api/payments/claim", {
        method: "POST",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
        body: form,
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error || t(lang, "paySendFailed"))
      if (body.purchased) {
        setStatus("approved")
        const latest = await onApproved?.()
        downloadPurchasedBook(latest || book, lang)
      } else setStatus(body.status || "pending")
    } catch (next) {
      setError(next.message || t(lang, "paySendFailed"))
    } finally {
      setBusy(false)
    }
  }

  const waiting = status === "pending"
  const declined = status === "declined"
  const done = status === "approved"

  return (
    <div className="pay-overlay" role="dialog" aria-modal="true" aria-labelledby="pay-title">
      <button type="button" className="pay-backdrop" onClick={onClose} aria-label={t(lang, "cancel")} />
      <div className={`pay-card${done ? " is-success" : ""}`}>
        <button type="button" className="pay-close" onClick={onClose} aria-label={t(lang, "cancel")}>
          ×
        </button>
        {done ? (
          <>
            <span className="pay-check" aria-hidden="true">
              ✓
            </span>
            <h2 id="pay-title">{t(lang, "purchaseSuccess")}</h2>
            <p className="pay-sub">{t(lang, "purchaseSuccessHint")}</p>
            <p className="pay-amount">{formatKs(book.price)}</p>
            <button type="button" className="pay-paid is-ok" onClick={onClose}>
              {t(lang, "done")}
            </button>
          </>
        ) : waiting ? (
          <>
            <h2 id="pay-title">{t(lang, "payWaitingTitle")}</h2>
            <p className="pay-sub">{t(lang, "payWaitingBody")}</p>
            <p className="pay-amount">{formatKs(book.price)}</p>
            <button type="button" className="pay-cancel" onClick={onClose}>
              {t(lang, "done")}
            </button>
          </>
        ) : !user ? (
          <>
            <h2 id="pay-title">{t(lang, "payment")}</h2>
            <p className="pay-sub">{t(lang, "payNeedLogin")}</p>
            <Link href={`/login?next=${encodeURIComponent(`/book/${book.slug}`)}`} className="pay-paid">
              {t(lang, "logIn")}
            </Link>
            <button type="button" className="pay-cancel" onClick={onClose}>
              {t(lang, "cancel")}
            </button>
          </>
        ) : (
          <>
            <h2 id="pay-title">{t(lang, "payment")}</h2>
            <p className="pay-sub">{t(lang, "paymentSub")}</p>
            <dl className="pay-info">
              <div>
                <dt>{t(lang, "payName")}</dt>
                <dd>{PAYEE.name}</dd>
              </div>
              <div>
                <dt>KPay</dt>
                <dd>{PAYEE.kpay}</dd>
              </div>
              <div>
                <dt>KBZ Pay</dt>
                <dd>{PAYEE.kbzpay}</dd>
              </div>
            </dl>
            <p className="pay-amount">{formatKs(book.price)}</p>
            {declined ? <p className="pay-error">{t(lang, "payDeclined")}</p> : null}
            <label
              className="pay-drop"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                pick(event.dataTransfer.files?.[0])
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => pick(event.target.files?.[0])}
              />
              {preview ? (
                <img src={preview} alt="" />
              ) : (
                <span>
                  {t(lang, "payDrop")}
                  <em>{t(lang, "payDropHint")}</em>
                </span>
              )}
            </label>
            {error ? <p className="pay-error">{error}</p> : null}
            <p className="pay-hint">{t(lang, "paymentAfter")}</p>
            <button type="button" className="pay-paid" onClick={submit} disabled={busy || !file}>
              {busy ? t(lang, "pleaseWait") : t(lang, "iHavePaid")}
            </button>
            <button type="button" className="pay-cancel" onClick={onClose}>
              {t(lang, "cancel")}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
