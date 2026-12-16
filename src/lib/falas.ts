/**
 * Narração gravada: lê public/audio/falas.json e toca os MP3 de public/audio/pt e public/audio/en.
 * Os MP3 são gerados por scripts/gerar_audios.py (edge-tts). Se algum faltar, quem chama
 * (speech.ts) usa a voz do navegador como reserva.
 */
import { hashId, nameId, numberId, type Idioma } from '../audio/split'

export interface Fala {
  id: string
  texto: string
  idioma: Idioma
}

const base = (import.meta.env?.BASE_URL as string | undefined) ?? '/'
let byId = new Map<string, Fala>()
let byText = new Map<string, Fala>()
let loading: Promise<void> | null = null

export function falasCarregadas(): boolean {
  return byId.size > 0
}

/** Carrega o índice de falas (uma vez). Nunca lança erro: sem índice, tudo cai na voz do navegador. */
export function loadFalas(): Promise<void> {
  if (loading) return loading
  loading = fetch(`${base}audio/falas.json`)
    .then((r) => (r.ok ? r.json() : []))
    .then((list: Fala[]) => setFalas(list))
    .catch(() => {
      loading = null
    })
  return loading
}

export function setFalas(list: Fala[]) {
  byId = new Map(list.map((f) => [f.id, f]))
  byText = new Map(list.map((f) => [`${f.idioma}|${f.texto}`, f]))
}

export function getFala(id: string): Fala | undefined {
  return byId.get(id)
}

export function findText(idioma: Idioma, texto: string): Fala | undefined {
  return byText.get(`${idioma}|${texto}`) ?? byId.get(hashId(idioma, texto))
}

export const findNumber = (idioma: Idioma, n: number) => byId.get(numberId(idioma, n))
export const findName = (name: string) => byId.get(nameId(name))

export function audioUrl(f: Fala): string {
  return `${base}audio/${f.idioma}/${f.id}.mp3`
}

// ───────── Tocador ─────────

let player: HTMLAudioElement | null = null

function getPlayer(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null
  player ??= new Audio()
  return player
}

/** Toca um MP3. Resolve true se tocou até o fim, false se deu erro (arquivo faltando etc.). */
export function playUrl(url: string, rate = 1): Promise<boolean> {
  const a = getPlayer()
  if (!a) return Promise.resolve(false)
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      a.onended = null
      a.onerror = null
      a.onpause = null
      resolve(ok)
    }
    a.onended = () => done(true)
    a.onerror = () => done(false)
    // pause() vindo de stopAudio() encerra a espera.
    a.onpause = () => {
      if (!a.ended) done(true)
    }
    a.src = url
    a.playbackRate = rate
    a.play().catch(() => done(false))
  })
}

export function stopAudio() {
  if (player && !player.paused) player.pause()
}

/** Som mudo de 0,1 s: tocado no primeiro toque para o tablet liberar o áudio. */
const SILENCE =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='

export function unlockAudio() {
  const a = getPlayer()
  if (!a) return
  a.src = SILENCE
  a.play().catch(() => {})
}
