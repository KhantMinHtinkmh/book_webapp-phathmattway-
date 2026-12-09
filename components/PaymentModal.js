"use client"

import { useEffect, useState } from "react"
import QRCode from "qrcode"
import { downloadPurchasedBook, formatKs } from "@/lib/download-book"
import { purchasePayload } from "@/lib/payment"
import { t } from "@/lib/i18n"

export function PaymentModal({ lang, book, purchased = false, onClose, onPaid }) {
  const [qr, setQr] = useState("")
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(purchased)

  useEffect(() => {
    setDone(purchased)
  }, [purchased])

  useEffect(() => {
    if (done) return undefined
    let current = true
    QRCode.toDataURL(purchasePayload(book, lang), {
      margin: 1,
      width: 280,
      color: { dark: "#14142c", light: "#ffffff" },
    }).then((url) => {
      if (current) setQr(url)
    })
    return () => {
      current = false
    }
  }, [book, lang, done])

  async function paid() {
    if (busy) return
    setBusy(true)
    try {
      const latest = await onPaid()
      downloadPurchasedBook(latest || book, lang)
      setDone(true)
    } finally {
      setBusy(false)
    }
  }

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
        ) : (
          <>
            <h2 id="pay-title">{t(lang, "payment")}</h2>
            <p className="pay-sub">{t(lang, "paymentSub")}</p>
            <div className="pay-qr">{qr ? <img src={qr} alt={t(lang, "scanToPay")} /> : null}</div>
            <p className="pay-scan">{t(lang, "scanQrShort")}</p>
            <p className="pay-amount">{formatKs(book.price)}</p>
            <p className="pay-hint">{t(lang, "paymentAfter")}</p>
            <button type="button" className="pay-paid" onClick={paid} disabled={busy}>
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
