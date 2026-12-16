/**
 * Narração com a Web Speech API (sem serviços externos).
 * Se o aparelho não tiver voz, tudo vira no-op silencioso.
 */
export type Lang = 'pt-BR' | 'en-US'

export interface Utterance {
  text: string
  lang: Lang
}

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined

let voices: SpeechSynthesisVoice[] = []
let muted = false

function loadVoices() {
  if (!synth) return
  voices = synth.getVoices()
}

if (synth) {
  loadVoices()
  synth.addEventListener?.('voiceschanged', loadVoices)
}

export function hasSpeech(): boolean {
  return !!synth
}

export function setMuted(value: boolean) {
  muted = value
  if (value) stop()
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices()
  const norm = (l: string) => l.replace('_', '-').toLowerCase()
  const exact = voices.filter((v) => norm(v.lang) === lang.toLowerCase())
  const prefix = voices.filter((v) => norm(v.lang).startsWith(lang.slice(0, 2).toLowerCase()))
  const pool = exact.length ? exact : prefix
  // Vozes "naturais"/Google costumam soar melhor que as antigas.
  return (
    pool.find((v) => /natural|google|luciana|francisca|samantha|neural/i.test(v.name)) ?? pool[0]
  )
}

let token = 0

/** Fala uma sequência de frases (pode misturar português e inglês). Interrompe a fala anterior. */
export function speak(parts: Utterance | Utterance[]): Promise<void> {
  const list = (Array.isArray(parts) ? parts : [parts]).filter((p) => p.text.trim())
  if (!synth || muted || !list.length) return Promise.resolve()
  const my = ++token
  synth.cancel()

  return new Promise((resolve) => {
    let i = 0
    const next = () => {
      if (my !== token || i >= list.length) return resolve()
      const part = list[i++]
      const u = new SpeechSynthesisUtterance(part.text)
      u.lang = part.lang
      const v = pickVoice(part.lang)
      if (v) u.voice = v
      u.rate = part.lang === 'en-US' ? 0.85 : 0.95
      u.pitch = 1.05
      u.onend = next
      u.onerror = next
      synth.speak(u)
    }
    // O Chrome às vezes ignora um speak() logo depois de cancel().
    setTimeout(next, 60)
  })
}

export function pt(text: string): Utterance {
  return { text, lang: 'pt-BR' }
}

export function en(text: string): Utterance {
  return { text, lang: 'en-US' }
}

export function stop() {
  token++
  synth?.cancel()
}
