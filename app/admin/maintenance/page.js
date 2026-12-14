"use client"

import { useEffect, useMemo, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { useApp } from "@/components/Providers"
import { FEATURES } from "@/lib/maintenance"
import { t } from "@/lib/i18n"
import { supabase } from "@/src/lib/supabase"

export default function AdminMaintenancePage() {
  const { lang, isAdmin, authReady } = useApp()
  const [features, setFeatures] = useState([])
  const [accounts, setAccounts] = useState([])
  const [allow, setAllow] = useState([])
  const [access, setAccess] = useState([])
  const [query, setQuery] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function load() {
    const [{ data: featureRows, error: featureError }, { data: accountRows, error: accountError }, { data: allowRows, error: allowError }, { data: accessRows, error: accessError }] =
      await Promise.all([
        supabase.from("maintenance_features").select("id, label, sort_order, maintenance_on").order("sort_order"),
        supabase.rpc("admin_list_accounts"),
        supabase.from("maintenance_allow_list").select("user_id, created_at").order("created_at", { ascending: false }),
        supabase.from("maintenance_access").select("user_id, feature_id"),
      ])
    if (featureError) throw featureError
    if (accountError) throw accountError
    if (allowError) throw allowError
    if (accessError) throw accessError
    setFeatures(featureRows || [])
    setAccounts(accountRows || [])
    setAllow(allowRows || [])
    setAccess(accessRows || [])
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    load().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  const accountById = useMemo(() => {
    const map = new Map()
    for (const row of accounts) map.set(row.id, row)
    return map
  }, [accounts])

  const accessByUser = useMemo(() => {
    const map = new Map()
    for (const row of access) {
      const list = map.get(row.user_id) || []
      list.push(row.feature_id)
      map.set(row.user_id, list)
    }
    return map
  }, [access])

  const filteredAccounts = useMemo(() => {
    const term = query.trim().toLowerCase()
    const listed = new Set(allow.map((row) => row.user_id))
    return accounts.filter((row) => {
      if (listed.has(row.id)) return false
      if (!term) return true
      return `${row.email || ""} ${row.display_name || ""}`.toLowerCase().includes(term)
    })
  }, [accounts, allow, query])

  async function toggleFeature(id, nextOn) {
    setBusy(true)
    setError("")
    const { error: saveError } = await supabase
      .from("maintenance_features")
      .update({ maintenance_on: nextOn, updated_at: new Date().toISOString() })
      .eq("id", id)
    setBusy(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
    setFeatures((rows) => rows.map((row) => (row.id === id ? { ...row, maintenance_on: nextOn } : row)))
  }

  async function addAllow(userId) {
    setBusy(true)
    setError("")
    const { error: saveError } = await supabase.from("maintenance_allow_list").insert({ user_id: userId })
    setBusy(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
    setAllow((rows) => [{ user_id: userId, created_at: new Date().toISOString() }, ...rows])
    setQuery("")
  }

  async function removeAllow(userId) {
    setBusy(true)
    setError("")
    const { error: saveError } = await supabase.from("maintenance_allow_list").delete().eq("user_id", userId)
    setBusy(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
    setAllow((rows) => rows.filter((row) => row.user_id !== userId))
    setAccess((rows) => rows.filter((row) => row.user_id !== userId))
  }

  async function setUserAccess(userId, nextIds) {
    setBusy(true)
    setError("")
    const { error: deleteError } = await supabase.from("maintenance_access").delete().eq("user_id", userId)
    if (deleteError) {
      setBusy(false)
      setError(deleteError.message)
      return
    }
    if (nextIds.length) {
      const { error: insertError } = await supabase
        .from("maintenance_access")
        .insert(nextIds.map((feature_id) => ({ user_id: userId, feature_id })))
      if (insertError) {
        setBusy(false)
        setError(insertError.message)
        return
      }
    }
    setBusy(false)
    setAccess((rows) => [...rows.filter((row) => row.user_id !== userId), ...nextIds.map((feature_id) => ({ user_id: userId, feature_id }))])
  }

  return (
    <AdminShell title={t(lang, "adminMaintenance")} meta={t(lang, "adminMaintenanceHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}

      <section className="admin-panel">
        <h2>{t(lang, "maintPreview")}</h2>
        <div className="maint-preview-frame">
          <MaintenanceScreen lang={lang} featureKey="maintBrowse" />
        </div>
      </section>

      <section className="admin-panel">
        <h2>{t(lang, "maintToggles")}</h2>
        <p className="muted">{t(lang, "maintTogglesHint")}</p>
        <ul className="maint-toggles">
          {features.map((feature) => {
            const key = FEATURES.find((item) => item.id === feature.id)?.key
            return (
              <li key={feature.id}>
                <div>
                  <strong>{key ? t(lang, key) : feature.label}</strong>
                  <span>{feature.maintenance_on ? t(lang, "maintOn") : t(lang, "maintOff")}</span>
                </div>
                <button
                  type="button"
                  className={feature.maintenance_on ? "on" : ""}
                  disabled={busy}
                  onClick={() => toggleFeature(feature.id, !feature.maintenance_on)}
                >
                  {feature.maintenance_on ? t(lang, "maintOn") : t(lang, "maintOff")}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="admin-panel">
        <h2>{t(lang, "maintAllow")}</h2>
        <p className="muted">{t(lang, "maintAllowHint")}</p>
        <input
          className="admin-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t(lang, "maintSearchUsers")}
        />
        {query.trim() ? (
          <ul className="maint-picker">
            {filteredAccounts.slice(0, 20).map((row) => (
              <li key={row.id}>
                <span>
                  {row.display_name || row.email || row.id}
                  {row.email && row.display_name ? <em> {row.email}</em> : null}
                </span>
                <button type="button" disabled={busy} onClick={() => addAllow(row.id)}>
                  {t(lang, "maintAdd")}
                </button>
              </li>
            ))}
            {filteredAccounts.length === 0 ? <li className="muted">{t(lang, "maintNoUsers")}</li> : null}
          </ul>
        ) : (
          <p className="muted">{t(lang, "maintSearchUsers")}</p>
        )}
      </section>

      <section className="admin-panel">
        <h2>{t(lang, "maintAccess")}</h2>
        <p className="muted">{t(lang, "maintAccessHint")}</p>
        {allow.length === 0 ? <p className="muted">{t(lang, "maintAllowEmpty")}</p> : null}
        {allow.map((row) => {
          const account = accountById.get(row.user_id)
          const selected = accessByUser.get(row.user_id) || []
          const unrestricted = selected.length === 0
          return (
            <article key={row.user_id} className="maint-user">
              <header>
                <div>
                  <strong>{account?.display_name || account?.email || row.user_id}</strong>
                  {account?.email && account?.display_name ? <p className="muted">{account.email}</p> : null}
                  <p className="muted">{unrestricted ? t(lang, "maintUnrestricted") : t(lang, "maintRestricted")}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => removeAllow(row.user_id)}>
                  {t(lang, "maintRemove")}
                </button>
              </header>
              <fieldset>
                <legend>{t(lang, "maintAccess")}</legend>
                {FEATURES.map((feature) => {
                  const checked = unrestricted || selected.includes(feature.id)
                  return (
                    <label key={feature.id}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={busy}
                        onChange={() => {
                          let next
                          if (unrestricted) {
                            next = FEATURES.map((item) => item.id).filter((id) => id !== feature.id)
                          } else if (selected.includes(feature.id)) {
                            next = selected.filter((id) => id !== feature.id)
                          } else {
                            next = [...selected, feature.id]
                          }
                          if (next.length === FEATURES.length) next = []
                          setUserAccess(row.user_id, next)
                        }}
                      />
                      {t(lang, feature.key)}
                    </label>
                  )
                })}
              </fieldset>
            </article>
          )
        })}
      </section>
    </AdminShell>
  )
}
