import { describe, expect, it } from 'vitest'
import { LEVEL_DOWN_MISSES, LEVEL_UP_STREAK } from '../config'
import { applyAttempt, type LevelState } from './levels'

const run = (start: LevelState, attempts: [boolean, boolean][]) =>
  attempts.reduce((s, [correct, firstTry]) => applyAttempt(s, correct, firstTry), start)

const right = (n: number): [boolean, boolean][] => Array.from({ length: n }, () => [true, true])
const wrong = (n: number): [boolean, boolean][] => Array.from({ length: n }, () => [false, false])

describe('applyAttempt', () => {
  it('não passa do nível 3 nem desce do nível 1', () => {
    expect(run({ level: 3, streak: 0, misses: 0 }, right(10)).level).toBe(3)
    expect(run({ level: 1, streak: 0, misses: 0 }, wrong(10)).level).toBe(1)
  })

  it('sobe exatamente no acerto que completa a sequência e zera a contagem', () => {
    const almost = run({ level: 1, streak: 0, misses: 0 }, right(LEVEL_UP_STREAK - 1))
    expect(almost.level).toBe(1)
    const up = applyAttempt(almost, true, true)
    expect(up).toEqual({ level: 2, streak: 0, misses: 0 })
  })

  it('um erro no meio quebra a sequência de acertos', () => {
    const s = run({ level: 1, streak: 0, misses: 0 }, [...right(LEVEL_UP_STREAK - 1), [false, false], ...right(LEVEL_UP_STREAK - 1)])
    expect(s.level).toBe(1)
  })

  it('acertar depois de errar zera os erros (não desce)', () => {
    const s = run({ level: 2, streak: 0, misses: 0 }, [...wrong(LEVEL_DOWN_MISSES - 1), [true, false], ...wrong(LEVEL_DOWN_MISSES - 1)])
    expect(s.level).toBe(2)
  })

  it('desce depois de erros seguidos e recomeça a contagem', () => {
    const s = run({ level: 3, streak: 2, misses: 0 }, wrong(LEVEL_DOWN_MISSES))
    expect(s).toEqual({ level: 2, streak: 0, misses: 0 })
  })
})
