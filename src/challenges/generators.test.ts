import { describe, expect, it } from 'vitest'
import { COUNTRIES } from '../data/countries'
import { CONTINENT_BY_ID } from '../data/continents'
import { PAINT_LAYOUTS } from '../data/paintLayouts'
import { SUBJECTS, type Level } from '../game/levels'
import { generateChallenge, GENERATORS } from '.'
import { createRng } from './random'
import type { Challenge } from './types'

function check(ch: Challenge, label: string) {
  expect(ch.prompt.length, label).toBeGreaterThan(0)
  switch (ch.kind) {
    case 'choice': {
      const ids = ch.options.map((o) => o.id)
      expect(ids, label).toContain(ch.answer)
      expect(new Set(ids).size, `${label} repetidas`).toBe(ids.length)
      expect(ch.options.length).toBeGreaterThanOrEqual(2)
      break
    }
    case 'paint': {
      const layout = PAINT_LAYOUTS[ch.flag]
      expect(layout, label).toBeDefined()
      for (const r of layout.regions) expect(ch.palette, label).toContain(r.color)
      expect(new Set(ch.palette).size).toBe(ch.palette.length)
      break
    }
    case 'puzzle': {
      expect([...ch.start].sort((a, b) => a - b), label).toEqual(Array.from({ length: ch.rows * ch.cols }, (_, i) => i))
      expect(ch.start.some((p, i) => p !== i), `${label} já começa montado`).toBe(true)
      break
    }
    case 'map': {
      if (ch.mode === 'continent') expect(CONTINENT_BY_ID[ch.answer as keyof typeof CONTINENT_BY_ID], label).toBeDefined()
      else {
        expect(ch.points, label).toContain(ch.answer)
        expect(new Set(ch.points).size).toBe(ch.points!.length)
      }
      break
    }
  }
}

describe('geradores de desafio', () => {
  it('todo desafio tem exatamente uma resposta certa possível', () => {
    for (const country of COUNTRIES)
      for (const subject of SUBJECTS)
        for (const level of [1, 2, 3] as Level[])
          for (let seed = 1; seed <= 25; seed++) {
            const ch = generateChallenge(country, subject, level, createRng(seed))
            check(ch, `${country.code} ${ch.id}`)
          }
  })

  it('cada gerador funciona ou devolve null, sem lançar erro', () => {
    for (const country of COUNTRIES)
      for (const subject of SUBJECTS)
        for (const level of [1, 2, 3] as Level[])
          for (const gen of GENERATORS[subject][level])
            for (let seed = 1; seed <= 10; seed++) {
              const ch = gen({ country, level, rng: createRng(seed), all: COUNTRIES })
              if (ch) check(ch, `${country.code} ${ch.id} nível ${level}`)
            }
  })
})
