import { getAllRulesZ2U } from "./vendor-z2u-rules.js"

const MYANMAR = /[\u1000-\u109F\uAA60-\uAA7B]/
const ZAWGYI_EXCLUSIVE = /[\u1033\u1034\u105A\u1060-\u1097\u109A-\u109D]/
const ZAWGYI_ASAT = /[\u1000-\u1021]\u1039([^\u1000-\u102A]|$)/

export function looksLikeZawgyi(value) {
  const text = String(value || "")
  if (!MYANMAR.test(text)) return false
  return ZAWGYI_EXCLUSIVE.test(text) || ZAWGYI_ASAT.test(text)
}

function runPhase(rules, inString) {
  let outString = ""
  let midString = inString
  let startOfString = true
  while (midString.length > 0) {
    let foundRule = false
    for (const rule of rules) {
      if (rule.matchOnStart == null || startOfString) {
        const match = midString.match(rule.p)
        if (match != null) {
          foundRule = true
          const rightPartSize = midString.length - match[0].length
          midString = midString.replace(rule.p, rule.s)
          const newStart = midString.length - rightPartSize
          if (rule.revisit == null) {
            outString += midString.substring(0, newStart)
            midString = midString.substring(newStart)
          }
        }
      }
    }
    if (!foundRule) {
      outString += midString[0]
      midString = midString.substring(1)
    }
    startOfString = false
  }
  return outString
}

function zawgyiToUnicode(text) {
  let out = text
  for (const rules of getAllRulesZ2U()) {
    out = runPhase(rules, out)
  }
  return out
}

export function toUnicode(value) {
  if (typeof value !== "string" || !value) return value || ""
  if (!looksLikeZawgyi(value)) return value
  return zawgyiToUnicode(value)
}

export function toUnicodeTree(value) {
  if (typeof value === "string") return toUnicode(value)
  if (Array.isArray(value)) return value.map(toUnicodeTree)
  if (value && typeof value === "object") {
    const next = {}
    for (const [key, item] of Object.entries(value)) next[key] = toUnicodeTree(item)
    return next
  }
  return value
}
