"use client"

import Link from "next/link"
import { Avatar } from "@/components/Avatar"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"]
const GOAL_PRESETS = [10, 15, 20, 30, 45, 60]

function yangonParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date)
  const get = (type) => parts.find((part) => part.type === type)?.value
  return {
    day: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday"),
  }
}

function weekdayIndex(date) {
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  return map[yangonParts(date).weekday] || 0
}

function streakFrom(usageDays) {
  let count = 0
  const now = new Date()
  for (let i = 0; i < 60; i += 1) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    const key = yangonParts(d).day
    if ((Number(usageDays[key]) || 0) > 0) count += 1
    else if (i > 0) break
  }
  return count
}

export default function ProfilePage() {
  const { lang, owned, user, profile, usageDays, dailyGoal, setDailyGoal } = useApp()
  const goal = dailyGoal || 15
  const today = yangonParts().day
  const minutes = Number(usageDays[today]) || 0
  const progress = Math.min(1, minutes / goal)
  const todayIndex = weekdayIndex()
  const week = WEEKDAYS.map((label, index) => {
    const offset = index - todayIndex
    const d = new Date()
    d.setDate(d.getDate() + offset)
    const key = yangonParts(d).day
    return { label, on: index === todayIndex, active: (Number(usageDays[key]) || 0) > 0 }
  })
  const streak = streakFrom(usageDays)
  const weekMinutes = week.reduce((sum, day, index) => {
    const offset = index - todayIndex
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return sum + (Number(usageDays[yangonParts(d).day]) || 0)
  }, 0)

  return (
    <div className="page me-page">
      <header className="me-top">
        <Link href={user ? "/profile/settings" : "/login?next=/profile"} className="me-user">
          <Avatar profile={profile} user={user} size={44} />
          <strong>{user ? profile?.display_name || user.email : t(lang, "logIn")}</strong>
        </Link>
        <Link href="/profile/settings" aria-label={t(lang, "appearance")}>
          <GearIcon />
        </Link>
      </header>

      <section className="me-card me-goal">
        <h2>{t(lang, "dailyGoals")}</h2>
        <p className="muted">{t(lang, "dailyGoalsHint")}</p>
        <div className="me-ring">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="46" />
            <circle cx="60" cy="60" r="46" style={{ strokeDasharray: `${progress * 289} 289` }} />
          </svg>
          <div>
            <strong>{minutes}</strong>
            <span>
              {t(lang, "ofGoal")} {goal} {t(lang, "minutes")}
            </span>
          </div>
        </div>
        <p className="me-goal-label">{t(lang, "dailyGoalSet")}</p>
        <div className="me-goal-presets">
          {GOAL_PRESETS.map((item) => (
            <button
              key={item}
              type="button"
              className={goal === item ? "on" : ""}
              onClick={() => setDailyGoal(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="me-goal-custom">
          {t(lang, "minutes")}
          <input
            type="number"
            min="1"
            max="240"
            value={goal}
            onChange={(event) => setDailyGoal(event.target.value)}
          />
        </label>
        <div className="me-week">
          {week.map((day, index) => (
            <span key={`${day.label}-${index}`} className={day.on ? "on" : ""}>
              {day.label}
              {day.active ? <i /> : null}
            </span>
          ))}
        </div>
        <p className="me-streak">
          🔥 {streak > 0 ? t(lang, "streakDays").replace("{n}", String(streak)) : t(lang, "startStreak")}
        </p>
      </section>

      <div className="me-pair">
        <div className="me-card">
          <span>{t(lang, "timeOfUse")}</span>
          <strong>
            {minutes} {t(lang, "minutes")}
          </strong>
        </div>
        <div className="me-card">
          <span>{t(lang, "finished")}</span>
          <strong>
            {owned.length} {t(lang, "libSummaries")}
          </strong>
        </div>
      </div>

      <Link href="/profile/settings" className="me-row">
        <span>📋 {t(lang, "weeklyReport")}</span>
        <em>
          {weekMinutes} {t(lang, "minutes")}
        </em>
        <b>›</b>
      </Link>
    </div>
  )
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3.5l1.2 2.2 2.5-.3 1 2.3 2.3 1-.3 2.5 2.2 1.2-2.2 1.2.3 2.5-2.3 1-1 2.3-2.5-.3L12 20.5l-1.2-2.2-2.5.3-1-2.3-2.3-1 .3-2.5L3.5 12l2.2-1.2-.3-2.5 2.3-1 1-2.3 2.5.3z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  )
}
