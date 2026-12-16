/**
 * Narração com a Web Speech API (sem serviços externos).
 * Escolhe a voz mais natural instalada no aparelho, e os pais podem trocar na Área dos Pais.
 * Se o aparelho não tiver voz, tudo vira no-op silencioso.
 */
import { storage } from './storage'

export type Lang = 'pt-BR' | 'en-US'

export interface Utterance {
  text: string
  lang: Lang
}

export interface VoiceSettings {
  /** voiceURI escolhido pelos pais; vazio = automático. */
  ptVoice: string
  enVoice: string
  /** Multiplicador de velocidade (0.8 devagar, 1 normal, 1.15 rápido). */
  rate: number
  /** Tom da voz: mais alto soa mais animado. */
  pitch: number
}

const SETTINGS_KEY = 'voice-settings'
export const DEFAULT_VOICE_SETTINGS: VoiceSettings = { ptVoice: '', enVoice: '', rate: 1, pitch: 1.2 }

let settings: VoiceSettings = { ...DEFAULT_VOICE_SETTINGS, ...storage.get(SETTINGS_KEY, {}) }

export function getVoiceSettings(): VoiceSettings {
  return settings
}

export function setVoiceSettings(next: Partial<VoiceSettings>) {
  settings = { ...settings, ...next }
  storage.set(SETTINGS_KEY, settings)
}

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined

let voices: SpeechSynthesisVoice[] = []
const listeners = new Set<() => void>()

function loadVoices() {
  if (!synth) return
  voices = synth.getVoices()
  listeners.forEach((fn) => fn())
}

if (synth) {
  loadVoices()
  synth.addEventListener?.('voiceschanged', loadVoices)
}

/** Avisa quando a lista de vozes muda (no Android ela chega depois de um tempo). */
export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function hasSpeech(): boolean {
  return !!synth
}

const norm = (l: string) => l.replace('_', '-').toLowerCase()

/** Nota de "naturalidade" de uma voz, pelo nome. Vozes neurais/online soam bem melhores. */
export function voiceScore(v: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>, lang: Lang): number {
  let s = 0
  if (norm(v.lang) === lang.toLowerCase()) s += 20
  else if (norm(v.lang).startsWith(lang.slice(0, 2).toLowerCase())) s += 5
  else return -100
  if (/natural|neural|premium|enhanced|melhorad|aprimorad|wavenet|studio/i.test(v.name)) s += 12
  if (/online/i.test(v.name)) s += 6
  if (/google/i.test(v.name)) s += 8
  if (/francisca|thalita|antonio|luciana|fernanda|jenny|aria|samantha|ava|guy/i.test(v.name)) s += 3
  if (v.localService === false) s += 2
  if (/compact|espeak|eloquence|novelty|bad news|bells|whisper|zarvox|grandma|grandpa/i.test(v.name)) s -= 30
  return s
}

/** Vozes do idioma, da mais natural para a menos natural. */
export function listVoices(lang: Lang): SpeechSynthesisVoice[] {
  if (!voices.length) loadVoices()
  return voices
    .filter((v) => voiceScore(v, lang) > -100)
    .sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang))
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const chosen = lang === 'pt-BR' ? settings.ptVoice : settings.enVoice
  const list = listVoices(lang)
  return (chosen && list.find((v) => v.voiceURI === chosen)) || list[0]
}

let token = 0

/** Fala uma sequência de frases (pode misturar português e inglês). Interrompe a fala anterior. */
export function speak(parts: Utterance | Utterance[]): Promise<void> {
  const list = (Array.isArray(parts) ? parts : [parts]).filter((p) => p.text.trim())
  if (!synth || !list.length) return Promise.resolve()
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
      // Inglês um pouco mais devagar para quem está aprendendo.
      u.rate = settings.rate * (part.lang === 'en-US' ? 0.88 : 1.02)
      u.pitch = settings.pitch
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
