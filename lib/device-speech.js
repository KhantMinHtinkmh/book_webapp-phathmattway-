export function waitForVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return Promise.resolve([])
  }
  const synth = window.speechSynthesis
  const existing = synth.getVoices()
  if (existing.length) return Promise.resolve(existing)
  return new Promise((resolve) => {
    const finish = () => resolve(synth.getVoices())
    synth.addEventListener("voiceschanged", finish, { once: true })
    setTimeout(finish, 800)
  })
}

export function pickVoice(voices, speechLang) {
  const list = voices || []
  const wanted = speechLang === "my" ? ["my-mm", "my_mm", "my", "burmese", "myanmar"] : ["en-us", "en_gb", "en-gb", "en"]
  const ranked = list
    .map((voice) => {
      const key = `${voice.lang} ${voice.name}`.toLowerCase()
      const score = wanted.findIndex((part) => key.includes(part))
      return { voice, score: score === -1 ? 99 : score }
    })
    .sort((a, b) => a.score - b.score)
  return ranked[0]?.score < 99 ? ranked[0].voice : list.find((voice) => voice.default) || list[0] || null
}

export function chunkSpeechText(text, max = 180) {
  const clean = String(text || "").replace(/\s+/g, " ").trim()
  if (!clean) return []
  const parts = clean.split(/(?<=[။!?။\.!?])\s+/)
  const chunks = []
  let current = ""
  for (const part of parts) {
    if ((current + " " + part).trim().length > max && current) {
      chunks.push(current.trim())
      current = part
    } else {
      current = current ? `${current} ${part}` : part
    }
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}
