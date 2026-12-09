import en from "../locales/en.json"
import my from "../locales/my.json"

const copy = { en, my }

export function t(lang, key) {
  return copy[lang]?.[key] ?? copy.en[key] ?? key
}
