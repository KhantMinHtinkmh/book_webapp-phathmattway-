const listeners = new Set()
let deferred = null
let started = false

function notify() {
  listeners.forEach((fn) => fn())
}

export function alreadyInstalled() {
  if (typeof window === "undefined") return true
  if (window.matchMedia("(display-mode: standalone)").matches) return true
  if (window.navigator.standalone) return true
  if (window.PhatHmat) return true
  return false
}

export function isIosSafari() {
  if (typeof window === "undefined") return false
  const ua = window.navigator.userAgent || ""
  const ios = /iPhone|iPad|iPod/i.test(ua)
  const webkit = /WebKit/i.test(ua)
  const crios = /CriOS|FxiOS|EdgiOS/i.test(ua)
  return ios && webkit && !crios
}

export function initPwaInstall() {
  if (typeof window === "undefined" || started) return
  started = true
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {})
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault()
    deferred = event
    notify()
  })
  window.addEventListener("appinstalled", () => {
    deferred = null
    notify()
  })
}

export function getDeferredPrompt() {
  return deferred
}

export function subscribePwa(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export async function promptInstall() {
  if (!deferred) return "unavailable"
  deferred.prompt()
  const choice = await deferred.userChoice
  deferred = null
  notify()
  return choice.outcome
}
