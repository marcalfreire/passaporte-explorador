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
// Os MP3 são baixados com fetch (e não direto pelo <audio>) para o service worker
// guardá-los no cache: assim a narração funciona sem internet.
const blobUrls = new Map<string, Promise<string | null>>()
const MAX_BLOBS = 120

function loadSrc(url: string): Promise<string | null> {
  const hit = blobUrls.get(url)
  if (hit) return hit
  const p = fetch(url)
    .then((r) => (r.ok ? r.blob() : null))
    .then((b) => (b ? URL.createObjectURL(b) : null))
    .catch(() => null)
  blobUrls.set(url, p)
  p.then((src) => {
    if (!src) blobUrls.delete(url)
  })
  if (blobUrls.size > MAX_BLOBS) {
    const [oldUrl, old] = blobUrls.entries().next().value!
    blobUrls.delete(oldUrl)
    old.then((src) => src && URL.revokeObjectURL(src))
  }
  return p
}

/** Começa a baixar os pedaços de uma frase antes de tocar, para não ter pausa entre eles. */
export function prefetch(urls: string[]) {
  for (const u of urls) void loadSrc(u)
}

/** Aumenta a cada stopAudio(): um play que ainda estava baixando desiste. */
let playId = 0

export async function playUrl(url: string, rate = 1): Promise<boolean> {
  const a = getPlayer()
  if (!a) return false
  const my = playId
  const src = await loadSrc(url)
  if (my !== playId) return true
  if (!src) return false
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
    a.src = src
    a.playbackRate = rate
    a.play().catch(() => done(false))
  })
}

export function stopAudio() {
  playId++
  if (player && !player.paused) player.pause()
}

/** Todas as falas (para baixar tudo e jogar sem internet). */
export function allFalas(): Fala[] {
  return [...byId.values()]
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
