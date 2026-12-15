"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { formatKs } from "@/lib/download-book"
import { PAYEE } from "@/lib/payment-info"
import { t } from "@/lib/i18n"
import { supabase } from "@/src/lib/supabase"
import { useApp } from "./Providers"

export function PaymentModal({ lang, book, purchased = false, user, onClose, onApproved }) {
  const { claimStatus, markPending } = useApp()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState("")
  const inputRef = useRef(null)
  const waiting = claimStatus(book.slug) === "pending"
  const approved = purchased || claimStatus(book.slug) === "approved"

  useEffect(() => {
    if (!file) {
      setPreview("")
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function submit() {
    if (!file) {
      setError(t(lang, "payNeedImage"))
      return
    }
    setBusy(true)
    setError("")
    try {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (!token) throw new Error(t(lang, "signIn"))
      const body = new FormData()
      body.set("slug", book.slug)
      body.set("title", book[lang].title)
      body.set("amount", String(book.price ?? book.priceKs ?? 0))
      body.set("receipt", file)
      const response = await fetch("/api/payments/claim", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(
          /telegram|admin/i.test(payload.error || "") ? t(lang, "payNotifyFailed") : payload.error || t(lang, "paySendFailed")
        )
      }
      if (payload.status === "pending") markPending(book.slug, book[lang].title)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pay-overlay">
      <button type="button" className="pay-backdrop" onClick={onClose} aria-label={t(lang, "cancel")} />
      <div className="pay-card">
        <button type="button" className="pay-close" onClick={onClose} aria-label={t(lang, "cancel")}>
          ×
        </button>
        {approved ? (
          <Approved lang={lang} book={book} onApproved={onApproved} onClose={onClose} />
        ) : waiting ? (
          <Waiting lang={lang} book={book} onClose={onClose} />
        ) : (
          <>
            <p className="pay-kicker">{t(lang, "payment")}</p>
            <h2>{book[lang].title}</h2>
            <p className="pay-amount">{formatKs(book.price ?? book.priceKs)}</p>
            <p className="pay-hint">{t(lang, "payCopy")}</p>
            <div className="pay-accounts">
              <Account lang={lang} label={t(lang, "payKbz")} phone={PAYEE.kbz} />
              <Account lang={lang} label={t(lang, "payAya")} phone={PAYEE.aya} />
            </div>
            <p className="pay-name">
              {t(lang, "payName")} <strong>{PAYEE.name}</strong>
            </p>
            <button type="button" className="pay-drop" onClick={() => inputRef.current?.click()}>
              {preview ? <img src={preview} alt="" /> : <span>{t(lang, "payDrop")}</span>}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic"
              hidden
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
            {error ? <p className="pay-error">{error}</p> : null}
            <button type="button" className="pay-paid" disabled={busy} onClick={submit}>
              {busy ? t(lang, "pleaseWait") : t(lang, "iHavePaid")}
            </button>
            <p className="pay-hint">
              {t(lang, "legalLead")} <Link href="/terms">{t(lang, "termsOfService")}</Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}

function Waiting({ lang, book, onClose }) {
  return (
    <div className="pay-wait">
      <div className="pay-pulse" aria-hidden="true" />
      <h2>{t(lang, "payWaitingTitle")}</h2>
      <p>{t(lang, "payWaitingBody")}</p>
      <p className="muted">{book[lang].title}</p>
      <p className="muted">{t(lang, "payWaitingBg")}</p>
      <button type="button" className="pay-cancel" onClick={onClose}>
        {t(lang, "done")}
      </button>
    </div>
  )
}

function Approved({ lang, book, onApproved, onClose }) {
  return (
    <div className="pay-wait">
      <h2>{t(lang, "payApprovedTitle")}</h2>
      <p>{t(lang, "payApprovedBody")}</p>
      {book.hasEpub ? (
        <Link
          href={`/library/read/${book.slug}`}
          className="pay-paid is-ok"
          onClick={() => {
            onApproved?.()
            onClose?.()
          }}
        >
          {t(lang, "readInApp")}
        </Link>
      ) : (
        <button
          type="button"
          className="pay-paid is-ok"
          onClick={() => {
            onApproved?.()
            onClose?.()
          }}
        >
          {t(lang, "done")}
        </button>
      )}
    </div>
  )
}

function Account({ lang, label, phone }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    await navigator.clipboard.writeText(phone)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="pay-account">
      <span>{label}</span>
      <strong>{phone}</strong>
      <button type="button" onClick={copy}>
        {copied ? t(lang, "copied") : t(lang, "copy")}
      </button>
    </div>
  )
}
