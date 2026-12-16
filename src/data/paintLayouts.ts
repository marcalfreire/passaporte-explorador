/**
 * Desenhos simplificados das bandeiras para o desafio "pinte a bandeira".
 * Cada parte (região) tem a cor certa; a criança escolhe a cor e toca na parte.
 * Brasões e detalhes muito pequenos ficam de fora (a bandeira de verdade aparece como modelo).
 * Só entram bandeiras em que o desenho simplificado continua reconhecível.
 */
import type { FlagColor } from './types'

export interface PaintRegion {
  id: string
  color: FlagColor
  /** Caminho SVG da região (pode ter vários pedaços). */
  d: string
  /** Desenha o caminho como linha grossa (ex.: o X da Jamaica). */
  stroke?: number
  /** Regra de preenchimento para recortes (ex.: lua crescente). */
  evenOdd?: boolean
}

export interface PaintLayout {
  width: number
  height: number
  regions: PaintRegion[]
}

const W = 300
const H = 200

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

/** Estrela de `points` pontas, com a primeira ponta para cima (ou girada `rot` graus). */
export function star(cx: number, cy: number, r: number, points = 5, rot = 0, inner = 0.4): string {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const rr = i % 2 === 0 ? r : r * inner
    const a = ((rot - 90 + (i * 180) / points) * Math.PI) / 180
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}

/** Retângulo girado (para os trigramas da Coreia). */
function rotRect(cx: number, cy: number, w: number, h: number, deg: number): string {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const corners = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]) => `${(cx + x * c - y * s).toFixed(1)} ${(cy + x * s + y * c).toFixed(1)}`)
  return `M${corners.join('L')}Z`
}

function vertical(colors: FlagColor[], weights = colors.map(() => 1)): PaintRegion[] {
  const total = weights.reduce((a, b) => a + b, 0)
  let x = 0
  return colors.map((color, i) => {
    const w = (W * weights[i]) / total
    const r = { id: `v${i}`, color, d: rect(x, 0, w, H) }
    x += w
    return r
  })
}

function horizontal(colors: FlagColor[], weights = colors.map(() => 1)): PaintRegion[] {
  const total = weights.reduce((a, b) => a + b, 0)
  let y = 0
  return colors.map((color, i) => {
    const h = (H * weights[i]) / total
    const r = { id: `h${i}`, color, d: rect(0, y, W, h) }
    y += h
    return r
  })
}

/** Faixas alternadas: junta as faixas da mesma cor numa região só. */
function alternating(n: number, a: FlagColor, b: FlagColor, x = 0, width = W): PaintRegion[] {
  const h = H / n
  const da: string[] = []
  const db: string[] = []
  for (let i = 0; i < n; i++) (i % 2 === 0 ? da : db).push(rect(x, i * h, width, h))
  return [
    { id: `faixas-${a}`, color: a, d: da.join('') },
    { id: `faixas-${b}`, color: b, d: db.join('') },
  ]
}

function koreaTrigrams(): string {
  // Quatro trigramas nos cantos, cada um com 3 barras, girados na diagonal.
  const out: string[] = []
  const spots: [number, number, number][] = [
    [62, 42, -56],
    [238, 158, -56],
    [238, 42, 56],
    [62, 158, 56],
  ]
  for (const [cx, cy, deg] of spots) {
    const a = ((deg + 90) * Math.PI) / 180
    for (const k of [-1, 0, 1]) out.push(rotRect(cx + k * 11 * Math.cos(a), cy + k * 11 * Math.sin(a), 44, 7, deg))
  }
  return out.join('')
}

function usStars(): string {
  const out: string[] = []
  const cw = 120
  const ch = (H * 7) / 13
  for (let row = 0; row < 9; row++) {
    const cols = row % 2 === 0 ? 6 : 5
    for (let col = 0; col < cols; col++) {
      const x = (cw / 12) * (row % 2 === 0 ? 1 + col * 2 : 2 + col * 2)
      const y = (ch / 10) * (row + 1)
      out.push(star(x, y, 4.2))
    }
  }
  return out.join('')
}

export const PAINT_LAYOUTS: Record<string, PaintLayout> = {
  br: {
    width: W,
    height: H,
    regions: [
      { id: 'fundo', color: 'green', d: rect(0, 0, W, H) },
      { id: 'losango', color: 'yellow', d: 'M150 17L283 100L150 183L17 100Z' },
      { id: 'circulo', color: 'blue', d: circle(150, 100, 52) },
      { id: 'faixa', color: 'white', d: 'M100 88Q150 72 201 108', stroke: 10 },
    ],
  },
  fr: { width: W, height: H, regions: vertical(['blue', 'white', 'red']) },
  it: { width: W, height: H, regions: vertical(['green', 'white', 'red']) },
  mx: { width: W, height: H, regions: vertical(['green', 'white', 'red']) },
  ng: { width: W, height: H, regions: vertical(['green', 'white', 'green']) },
  de: { width: W, height: H, regions: horizontal(['black', 'red', 'yellow']) },
  eg: { width: W, height: H, regions: horizontal(['red', 'white', 'black']) },
  in: {
    width: W,
    height: H,
    regions: [
      ...horizontal(['orange', 'white', 'green']),
      { id: 'roda', color: 'blue', d: circle(150, 100, 24), stroke: 5 },
    ],
  },
  ar: {
    width: W,
    height: H,
    regions: [...horizontal(['lightblue', 'white', 'lightblue']), { id: 'sol', color: 'yellow', d: circle(150, 100, 20) }],
  },
  es: { width: W, height: H, regions: horizontal(['red', 'yellow', 'red'], [1, 2, 1]) },
  pt: {
    width: W,
    height: H,
    regions: [...vertical(['green', 'red'], [2, 3]), { id: 'esfera', color: 'yellow', d: circle(120, 100, 32) }],
  },
  jp: {
    width: W,
    height: H,
    regions: [
      { id: 'fundo', color: 'white', d: rect(0, 0, W, H) },
      { id: 'sol', color: 'red', d: circle(150, 100, 60) },
    ],
  },
  ch: {
    width: 200,
    height: 200,
    regions: [
      { id: 'fundo', color: 'red', d: rect(0, 0, 200, 200) },
      { id: 'cruz', color: 'white', d: `${rect(81, 38, 38, 124)}${rect(38, 81, 124, 38)}` },
    ],
  },
  cn: {
    width: W,
    height: H,
    regions: [
      { id: 'fundo', color: 'red', d: rect(0, 0, W, H) },
      {
        id: 'estrelas',
        color: 'yellow',
        d: [star(50, 50, 30), star(100, 20, 10, 5, 23), star(120, 40, 10, 5, 45), star(120, 70, 10, 5, 0), star(100, 90, 10, 5, 21)].join(''),
      },
    ],
  },
  tr: {
    width: W,
    height: H,
    regions: [
      { id: 'fundo', color: 'red', d: rect(0, 0, W, H) },
      { id: 'lua', color: 'white', d: `${circle(110, 100, 50)}${circle(122, 100, 40)}`, evenOdd: true },
      { id: 'estrela', color: 'white', d: star(185, 100, 25, 5, -18) },
    ],
  },
  kr: {
    width: W,
    height: H,
    regions: [
      { id: 'fundo', color: 'white', d: rect(0, 0, W, H) },
      // Taegeuk: vermelho em cima e azul embaixo, com a curva em "S", inclinado como na bandeira.
      { id: 'vermelho', color: 'red', d: 'M108.4 127.7A50 50 0 0 1 191.6 72.3A25 25 0 0 0 150 100A25 25 0 0 1 108.4 127.7Z' },
      { id: 'azul', color: 'blue', d: 'M108.4 127.7A50 50 0 0 0 191.6 72.3A25 25 0 0 0 150 100A25 25 0 0 1 108.4 127.7Z' },
      { id: 'trigramas', color: 'black', d: koreaTrigrams() },
    ],
  },
  jm: {
    width: W,
    height: H,
    regions: [
      { id: 'verde', color: 'green', d: `M0 0L300 0L150 100Z M0 200L300 200L150 100Z` },
      { id: 'preto', color: 'black', d: `M0 0L150 100L0 200Z M300 0L150 100L300 200Z` },
      { id: 'cruz', color: 'yellow', d: 'M0 0L300 200M300 0L0 200', stroke: 30 },
    ],
  },
  gr: {
    width: W,
    height: H,
    regions: [
      ...alternating(9, 'blue', 'white'),
      { id: 'quadrado', color: 'blue', d: rect(0, 0, (H * 5) / 9, (H * 5) / 9) },
      {
        id: 'cruz',
        color: 'white',
        d: `${rect((H * 2) / 9, 0, H / 9, (H * 5) / 9)}${rect(0, (H * 2) / 9, (H * 5) / 9, H / 9)}`,
      },
    ],
  },
  us: {
    width: W,
    height: H,
    regions: [
      ...alternating(13, 'red', 'white'),
      { id: 'canto', color: 'blue', d: rect(0, 0, 120, (H * 7) / 13) },
      { id: 'estrelas', color: 'white', d: usStars() },
    ],
  },
}

export const PAINTABLE = Object.keys(PAINT_LAYOUTS)
