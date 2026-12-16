import { COLORS, NUMBERS_EN } from '../data/vocab'
import type { Country, FlagColor } from '../data/types'
import { en, pt } from '../lib/speech'
import type { Option } from './types'
import type { Rng } from './random'

/** "do Brasil" → "no Brasil"; "de Portugal" → "em Portugal". */
export function inOf(c: Country): string {
  const [art, ...rest] = c.of.split(' ')
  const map: Record<string, string> = { do: 'no', da: 'na', dos: 'nos', das: 'nas', de: 'em' }
  return `${map[art] ?? 'em'} ${rest.join(' ')}`
}

/** "do Brasil" → "o Brasil"; "de Portugal" → "Portugal". */
export function named(c: Country): string {
  const [art, ...rest] = c.of.split(' ')
  const map: Record<string, string> = { do: 'o ', da: 'a ', dos: 'os ', das: 'as ', de: '' }
  return `${map[art] ?? ''}${rest.join(' ')}`
}

/** "do Brasil" → "ao Brasil"; "da Itália" → "à Itália"; "de Portugal" → "a Portugal". */
export function toCountry(c: Country): string {
  const [art, ...rest] = c.of.split(' ')
  const map: Record<string, string> = { do: 'ao', da: 'à', dos: 'aos', das: 'às', de: 'a' }
  return `${map[art] ?? 'a'} ${rest.join(' ')}`
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Lista em português: "verde, amarelo e azul". */
export function listPt(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`
}

export function listEn(items: string[]): string {
  if (items.length <= 1) return items.join('')
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function colorNamesPt(colors: FlagColor[]): string {
  return listPt(colors.map((c) => COLORS[c].pt))
}

export function colorNamesEn(colors: FlagColor[]): string {
  return listEn(colors.map((c) => COLORS[c].en))
}

export function numberEn(n: number): string {
  return NUMBERS_EN[n] ?? String(n)
}

/** Opções numéricas perto da resposta, sem negativos, embaralhadas. */
export function numberOptions(
  answer: number,
  count: number,
  rng: Rng,
  opts: { lang?: 'pt' | 'en'; min?: number } = {},
): Option[] {
  const min = opts.min ?? 0
  const values = new Set<number>([answer])
  // Para números maiores, inclui erros comuns de dezena (±10).
  const deltas = answer >= 15 ? [...rng.shuffle([-10, 10]).slice(0, 1), ...rng.shuffle([-2, -1, 1, 2, 3, -3])] : rng.shuffle([-2, -1, 1, 2, 3, -3])
  for (const d of deltas) {
    if (values.size >= count) break
    const v = answer + d
    if (v >= min) values.add(v)
  }
  let extra = answer + 4
  while (values.size < count) values.add(extra++)
  return rng.shuffle([...values]).map((v) => numberOption(v, opts.lang))
}

export function numberOption(v: number, lang: 'pt' | 'en' = 'pt'): Option {
  return {
    id: `n${v}`,
    text: String(v),
    say: lang === 'en' ? en(numberEn(v)) : pt(String(v)),
  }
}

export function flagOption(c: Country, withName = false): Option {
  return {
    id: c.code,
    flag: c.code,
    caption: withName ? c.name.pt : undefined,
    say: pt(c.name.pt),
  }
}

/** Sorteia `n` países que passem no filtro, sem repetir e sem o país excluído. */
export function otherCountries(
  all: Country[],
  exclude: Country,
  n: number,
  rng: Rng,
  filter: (c: Country) => boolean = () => true,
): Country[] {
  return rng.sample(
    all.filter((c) => c.code !== exclude.code && filter(c)),
    n,
  )
}

export function sameSet<T>(a: T[], b: T[]): boolean {
  return a.length === b.length && a.every((x) => b.includes(x))
}

/** Sempre 4 opções: com 3, chutar acerta demais. */
export function optionCount(_level?: number): number {
  return 4
}
