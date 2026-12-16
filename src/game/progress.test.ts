import { describe, expect, it } from 'vitest'
import { createLocalStore, createMemoryStore } from '../lib/storage'
import { applyAttempt, INITIAL_LEVEL } from './levels'
import { newPlayer, passportTitle } from './players'
import { clearProgress, emptyProgress, loadProgress, saveProgress } from './progress'

describe('progresso por jogador', () => {
  it('cada jogador tem o seu progresso', () => {
    const store = createMemoryStore()
    const a = emptyProgress(1)
    a.completed = ['br']
    saveProgress('p1', a, store)
    expect(loadProgress('p1', 1, store).completed).toEqual(['br'])
    expect(loadProgress('p2', 1, store).completed).toEqual([])
    clearProgress('p1', store)
    expect(loadProgress('p1', 1, store).completed).toEqual([])
  })

  it('o nível inicial escolhido vale para todas as matérias', () => {
    const p = emptyProgress(3)
    expect(Object.values(p.levels).every((l) => l.level === 3)).toBe(true)
  })

  it('não quebra quando o localStorage falha', () => {
    const broken = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('cheio')
      },
      removeItem: () => {
        throw new Error('x')
      },
    } as unknown as Storage
    const store = createLocalStore('t:', broken)
    saveProgress('p1', emptyProgress(2), store)
    expect(loadProgress('p1', 1, store).levels.math.level).toBe(2)
  })

  it('título do passaporte respeita do/da', () => {
    expect(passportTitle(newPlayer('Rique', '🦁', 2, 'o'))).toBe('Passaporte do Rique')
    expect(passportTitle(newPlayer('Ana', '🦄', 1, 'a'))).toBe('Passaporte da Ana')
  })
})

describe('nível adaptativo', () => {
  it('sobe após 3 acertos de primeira e desce após 2 erros seguidos', () => {
    let s = INITIAL_LEVEL
    s = applyAttempt(s, true, true)
    s = applyAttempt(s, true, true)
    expect(s.level).toBe(1)
    s = applyAttempt(s, true, true)
    expect(s.level).toBe(2)
    s = applyAttempt(s, false, false)
    s = applyAttempt(s, false, false)
    expect(s.level).toBe(1)
  })

  it('acerto depois de errar não conta para subir', () => {
    let s = INITIAL_LEVEL
    for (let i = 0; i < 5; i++) s = applyAttempt(s, true, false)
    expect(s.level).toBe(1)
  })
})

describe('pontos', () => {
  it('progresso antigo sem pontos começa com 0, e pontos inválidos viram 0', () => {
    const store = createMemoryStore()
    store.set('progress:a', { completed: ['br'] })
    expect(loadProgress('a', 1, store).points).toBe(0)
    store.set('progress:b', { points: -5 })
    expect(loadProgress('b', 1, store).points).toBe(0)
    store.set('progress:c', { points: 120 })
    expect(loadProgress('c', 1, store).points).toBe(120)
  })
})
