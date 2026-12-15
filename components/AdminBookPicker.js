"use client"

import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export function AdminBookPicker({ books, selected, onChange }) {
  const { lang } = useApp()

  function toggle(id) {
    if (selected.includes(id)) onChange(selected.filter((item) => item !== id))
    else onChange([...selected, id])
  }

  function move(id, dir) {
    const index = selected.indexOf(id)
    const next = selected.slice()
    const swap = index + dir
    if (index < 0 || swap < 0 || swap >= next.length) return
    ;[next[index], next[swap]] = [next[swap], next[index]]
    onChange(next)
  }

  return (
    <div className="admin-picker">
      <p className="muted">{t(lang, "adminPickBooks")}</p>
      <div className="admin-rows">
        {books.map((book) => {
          const on = selected.includes(book.id)
          const order = selected.indexOf(book.id)
          return (
            <div key={book.id} className={`admin-row admin-weekly-row${on ? " is-on" : ""}`}>
              <input type="checkbox" checked={on} onChange={() => toggle(book.id)} />
              <span>
                {book.title}
                {book.epub_path ? ` · ${t(lang, "epubAttached")}` : ""}
              </span>
              <span>{book.author}</span>
              {on ? (
                <span className="admin-order">
                  {order + 1}
                  <button type="button" onClick={() => move(book.id, -1)}>
                    ↑
                  </button>
                  <button type="button" onClick={() => move(book.id, 1)}>
                    ↓
                  </button>
                </span>
              ) : (
                <span />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
