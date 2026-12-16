import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CONTINENT_BY_ID, MAP } from './continents'
import { COUNTRIES } from './countries'
import { FLAG_RECT, FLAG_SQUARE } from './flagAssets'
import { FLIP_DIFFERS, MIRROR_DIFFERS } from './flagVariants'
import { PAINT_LAYOUTS } from './paintLayouts'
import { COLORS } from './vocab'

const codes = new Set(COUNTRIES.map((c) => c.code))
const svg = (dir: string, code: string) =>
  new URL(`../../node_modules/flag-icons/flags/${dir}/${code}.svg`, import.meta.url)

describe('dados dos países', () => {
  it('códigos únicos, com bandeira do flag-icons nos dois formatos', () => {
    expect(codes.size).toBe(COUNTRIES.length)
    for (const c of COUNTRIES) {
      expect(c.code, c.code).toMatch(/^[a-z]{2}$/)
      expect(existsSync(svg('4x3', c.code)), `${c.code} 4x3`).toBe(true)
      expect(existsSync(svg('1x1', c.code)), `${c.code} 1x1`).toBe(true)
      expect(FLAG_RECT[c.code], `${c.code} em flagAssets`).toBeTruthy()
      expect(FLAG_SQUARE[c.code], `${c.code} em flagAssets`).toBeTruthy()
    }
  })

  it('os 6 continentes têm países', () => {
    for (const c of COUNTRIES) expect(CONTINENT_BY_ID[c.continent], c.code).toBeDefined()
    expect(new Set(COUNTRIES.map((c) => c.continent)).size).toBe(6)
  })

  it('vizinhos: códigos válidos e de mão dupla entre os países do jogo', () => {
    for (const c of COUNTRIES) {
      for (const n of c.neighbors) {
        expect(n, `${c.code} → ${n}`).toMatch(/^[a-z]{2}$/)
        expect(n).not.toBe(c.code)
        const other = COUNTRIES.find((o) => o.code === n)
        if (other) expect(other.neighbors, `${n} também deveria ter ${c.code}`).toContain(c.code)
      }
      expect(new Set(c.neighbors).size, `${c.code} vizinho repetido`).toBe(c.neighbors.length)
    }
  })

  it('bandeira: cores conhecidas, sem repetição; contagens coerentes', () => {
    for (const c of COUNTRIES) {
      const f = c.flag
      for (const col of f.colors) expect(COLORS[col], `${c.code} cor ${col}`).toBeDefined()
      expect(new Set(f.colors).size, `${c.code} cor repetida`).toBe(f.colors.length)
      expect(f.colors.length).toBeGreaterThanOrEqual(2)
      expect(f.stars).toBeGreaterThanOrEqual(0)
      expect(f.stripes).toBeGreaterThanOrEqual(0)
      if (f.starPoints !== undefined) expect(f.stars, `${c.code}: pontas sem estrelas`).toBeGreaterThan(0)
      if (f.stars > 0) expect(f.shapes, `${c.code}: tem estrela mas não a forma`).toContain('star')
      expect(f.fact.length, `${c.code} curiosidade`).toBeGreaterThan(10)
    }
  })

  it('posição dentro do mapa', () => {
    for (const c of COUNTRIES) {
      expect(c.geo.lon, c.code).toBeGreaterThan(MAP.lonMin)
      expect(c.geo.lon, c.code).toBeLessThan(MAP.lonMax)
      expect(c.geo.lat, c.code).toBeGreaterThan(MAP.latMin)
      expect(c.geo.lat, c.code).toBeLessThan(MAP.latMax)
    }
  })

  it('desenhos para pintar usam só cores da bandeira de verdade', () => {
    for (const [code, layout] of Object.entries(PAINT_LAYOUTS)) {
      const c = COUNTRIES.find((x) => x.code === code)
      expect(c, `${code} não está no jogo`).toBeDefined()
      for (const r of layout.regions) expect(c!.flag.colors, `${code}/${r.id}`).toContain(r.color)
      expect(new Set(layout.regions.map((r) => r.id)).size, `${code}: id repetido`).toBe(layout.regions.length)
    }
  })

  it('variantes de erro só para países do jogo', () => {
    for (const code of [...MIRROR_DIFFERS, ...FLIP_DIFFERS]) expect(codes.has(code), code).toBe(true)
  })
})
