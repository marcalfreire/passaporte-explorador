/**
 * Divide uma frase em pedaços que têm MP3 próprio: trechos de texto, números e nomes.
 * Ex.: "Você tinha 23 bandeirinhas do Brasil, Rique!" →
 *   [texto "Você tinha"] [número 23] [texto "bandeirinhas do Brasil,"] [nome "Rique"]
 * O extrator de falas e o jogo usam a MESMA função, então os ids sempre batem.
 */
export type Idioma = 'pt' | 'en'

export type Piece =
  | { kind: 'text'; text: string }
  | { kind: 'number'; n: number }
  | { kind: 'name'; name: string }

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Limpa um trecho: tira pontuação solta do começo; descarta trechos sem letras. */
export function normalizeFragment(s: string): string | null {
  const t = s.replace(/^[\s.,;:!?…—–-]+/, '').replace(/\s+/g, ' ').trim()
  return /\p{L}/u.test(t) ? t : null
}

export function splitForAudio(text: string, names: string[] = []): Piece[] {
  const parts = names.filter(Boolean).map(escape)
  // Nomes só contam como palavra inteira ("Ana" não corta "Banana").
  const nameRe = parts.map((p) => `(?<![\\p{L}])${p}(?![\\p{L}])`)
  const re = new RegExp(`(\\d+${nameRe.length ? '|' + nameRe.join('|') : ''})`, 'u')
  const out: Piece[] = []
  for (const raw of text.split(re)) {
    if (!raw) continue
    if (/^\d+$/.test(raw)) out.push({ kind: 'number', n: Number(raw) })
    else if (names.includes(raw)) out.push({ kind: 'name', name: raw })
    else {
      const t = normalizeFragment(raw)
      if (t) out.push({ kind: 'text', text: t })
    }
  }
  return out
}

/** Hash curto e estável (FNV-1a) para dar id às falas montadas. */
export function hashId(idioma: Idioma, text: string): string {
  let h = 0x811c9dc5
  const s = `${idioma}|${text}`
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return `${idioma}-${(h >>> 0).toString(36)}`
}

export function nameId(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
  return `nome-${slug}`
}

export const numberId = (idioma: Idioma, n: number) => `numero-${idioma}-${n}`
