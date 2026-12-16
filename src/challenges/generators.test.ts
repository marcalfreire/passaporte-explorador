import { describe, expect, it } from 'vitest'
import { COUNTRIES } from '../data/countries'
import { SUBJECTS, type Level } from '../game/levels'
import { generateChallenge, GENERATORS } from '.'
import { createRng } from './random'

describe('geradores de desafio', () => {
  it('todo desafio tem a resposta entre as opções e opções sem repetição', () => {
    for (const country of COUNTRIES) {
      for (const subject of SUBJECTS) {
        for (const level of [1, 2, 3] as Level[]) {
          for (let seed = 1; seed <= 25; seed++) {
            const ch = generateChallenge(country, subject, level, createRng(seed))
            const ids = ch.options.map((o) => o.id)
            expect(ids, `${country.code} ${ch.id}`).toContain(ch.answer)
            expect(new Set(ids).size, `${country.code} ${ch.id} repetidas`).toBe(ids.length)
            expect(ch.options.length).toBeGreaterThanOrEqual(2)
            expect(ch.prompt.length).toBeGreaterThan(0)
          }
        }
      }
    }
  })

  it('cada gerador funciona ou devolve null, sem lançar erro', () => {
    for (const country of COUNTRIES)
      for (const subject of SUBJECTS)
        for (const level of [1, 2, 3] as Level[])
          for (const gen of GENERATORS[subject][level])
            for (let seed = 1; seed <= 10; seed++)
              expect(() => gen({ country, level, rng: createRng(seed), all: COUNTRIES })).not.toThrow()
  })
})
