/**
 * Narração do jogo. Primeiro tenta os MP3 gravados (public/audio, gerados com edge-tts);
 * o que não tiver gravação é falado pela voz do navegador (Web Speech API), como reserva.
 * Se o aparelho não tiver voz nenhuma, tudo vira no-op silencioso.
 */
import { splitForAudio, type Idioma } from '../audio/split'
import { audioUrl, findName, findNumber, findText, falasCarregadas, getFala, playUrl, prefetch, stopAudio, type Fala } from './falas'
import { storage } from './storage'

export type Lang = 'pt-BR' | 'en-US'

export interface Utterance {
  text: string
  lang: Lang
  /** Tradução para a legenda (frases em inglês). */
  tr?: string
}

export interface VoiceSettings {
  /** voiceURI escolhido pelos pais; vazio = automático. */
  ptVoice: string
  enVoice: string
  /** Multiplicador de velocidade (0.8 devagar, 1 normal, 1.15 rápido). */
  rate: number
  /** Tom da voz: mais alto soa mais animado. */
  pitch: number
  /** 'recorded' = MP3 gravados (edge-tts); 'device' = só a voz do aparelho. */
  narration: 'recorded' | 'device'
}

const SETTINGS_KEY = 'voice-settings'
export const DEFAULT_VOICE_SETTINGS: VoiceSettings = { ptVoice: '', enVoice: '', rate: 1, pitch: 1.2, narration: 'recorded' }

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

/** Lê as vozes do aparelho; só avisa os ouvintes quando a lista muda de verdade. */
function loadVoices() {
  if (!synth) return
  const next = synth.getVoices()
  const changed = next.length !== voices.length || next.some((v, i) => v.voiceURI !== voices[i]?.voiceURI)
  voices = next
  if (changed) listeners.forEach((fn) => fn())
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

// ───────── Legenda: avisa quem está mostrando o texto falado ─────────

type CaptionListener = (u: Utterance | null) => void
const captionListeners = new Set<CaptionListener>()
function setCaption(u: Utterance | null) {
  captionListeners.forEach((fn) => fn(u))
}
export function onCaption(fn: CaptionListener): () => void {
  captionListeners.add(fn)
  return () => captionListeners.delete(fn)
}

// ───────── Voz do navegador (reserva) ─────────

function ttsOne(part: Utterance, my: number): Promise<void> {
  if (!synth || my !== token) return Promise.resolve()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(part.text)
    u.lang = part.lang
    const v = pickVoice(part.lang)
    if (v) u.voice = v
    // Inglês um pouco mais devagar para quem está aprendendo.
    u.rate = settings.rate * (part.lang === 'en-US' ? 0.88 : 1.02)
    u.pitch = settings.pitch
    u.onend = () => resolve()
    u.onerror = () => resolve()
    synth.speak(u)
  })
}

// ───────── Narração gravada (MP3) ─────────

const idiomaOf = (lang: Lang): Idioma => (lang === 'en-US' ? 'en' : 'pt')

/**
 * Converte uma frase em MP3s. Devolve null se faltar algum pedaço
 * (aí a frase inteira vai para a voz do navegador, para não misturar vozes no meio).
 * Nomes de jogadores sem gravação são pulados (o nome já aparece na tela).
 */
export function clipsFor(part: Utterance): Fala[] | null {
  const idioma = idiomaOf(part.lang)
  const whole = findText(idioma, part.text.trim())
  if (whole) return [whole]
  const clips: Fala[] = []
  for (const piece of splitForAudio(part.text, currentNames)) {
    if (piece.kind === 'name') {
      const f = findName(piece.name)
      if (f) clips.push(f)
      continue
    }
    const f = piece.kind === 'number' ? findNumber(idioma, piece.n) : findText(idioma, piece.text)
    if (!f) return null
    clips.push(f)
  }
  return clips
}

let currentNames: string[] = []

/** Nomes que podem aparecer nas falas (o jogador atual), para separar o nome do resto da frase. */
export function setSpeechNames(names: string[]) {
  currentNames = names.filter((n) => n.trim().length > 0)
}

/** Toca o MP3 de uma fala pelo id. Se o arquivo não existir, usa a voz do navegador. */
export async function tocarFala(id: string): Promise<void> {
  const f = getFala(id)
  if (!f) return
  const my = ++token
  stopAll()
  await playFala(f, my)
}

async function playFala(f: Fala, my: number) {
  if (my !== token) return
  const ok = await playUrl(audioUrl(f), settings.rate)
  if (!ok && my === token) await ttsOne({ text: f.texto, lang: f.idioma === 'en' ? 'en-US' : 'pt-BR' }, my)
}

function stopAll() {
  synth?.cancel()
  stopAudio()
}

/** Fala uma sequência de frases (pode misturar português e inglês). Interrompe a fala anterior. */
export async function speak(parts: Utterance | Utterance[]): Promise<void> {
  const list = (Array.isArray(parts) ? parts : [parts]).filter((p) => p.text.trim())
  if (!list.length) return
  const my = ++token
  stopAll()
  // O Chrome às vezes ignora um speak() logo depois de cancel().
  await new Promise((r) => setTimeout(r, 60))
  const recorded = settings.narration !== 'device'
  for (const part of list) {
    if (my !== token) return
    setCaption(part)
    const clips = recorded && falasCarregadas() ? clipsFor(part) : null
    if (clips) {
      prefetch(clips.map(audioUrl))
      for (const f of clips) await playFala(f, my)
    }
    else await ttsOne(part, my)
  }
  if (my === token) setCaption(null)
}

export function pt(text: string): Utterance {
  return { text, lang: 'pt-BR' }
}

/** Frase em inglês; `tr` é a legenda em português (opcional). */
export function en(text: string, tr?: string): Utterance {
  return { text, lang: 'en-US', tr }
}

/** Chamado no primeiro toque: alguns Android só liberam a voz do navegador depois de um speak() num toque. */
export function warmUpSpeech() {
  if (!synth) return
  const u = new SpeechSynthesisUtterance(' ')
  u.volume = 0
  synth.speak(u)
}

export function stop() {
  token++
  stopAll()
  setCaption(null)
}
