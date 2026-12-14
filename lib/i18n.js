import en from "../locales/en.json"
import my from "../locales/my.json"
import { toUnicode } from "./myanmar"

const copy = { en, my }

export function t(lang, key) {
  return toUnicode(copy[lang]?.[key] ?? copy.en[key] ?? key)
}
