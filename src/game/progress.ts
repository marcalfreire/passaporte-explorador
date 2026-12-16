import { storage, type KeyValueStore } from '../lib/storage'
import { SUBJECTS, type Level, type LevelState, type Subject } from './levels'

export interface Progress {
  version: 1
  levels: Record<Subject, LevelState>
  stats: Record<Subject, { correct: number; wrong: number }>
  /** Países concluídos, na ordem em que foram conquistados. */
  completed: string[]
  /** Data (ISO) do primeiro carimbo de cada país. */
  stampDates: Record<string, string>
  playSeconds: number
  /** Pontos ganhos (acertos e carimbos). */
  points: number
  /** Último país visitado: onde o aviãozinho fica parado. */
  lastCountry: string | null
}

const keyOf = (playerId: string) => `progress:${playerId}`

function bySubject<T>(make: () => T): Record<Subject, T> {
  return Object.fromEntries(SUBJECTS.map((s) => [s, make()])) as Record<Subject, T>
}

export function emptyProgress(startLevel: Level = 1): Progress {
  return {
    version: 1,
    levels: bySubject(() => ({ level: startLevel, streak: 0, misses: 0 })),
    stats: bySubject(() => ({ correct: 0, wrong: 0 })),
    completed: [],
    stampDates: {},
    playSeconds: 0,
    points: 0,
    lastCountry: null,
  }
}

/** Lê o progresso salvo do jogador, completando campos que faltem (dados antigos ou corrompidos). */
export function loadProgress(playerId: string, startLevel: Level = 1, store: KeyValueStore = storage): Progress {
  const empty = emptyProgress(startLevel)
  const saved = store.get<Partial<Progress> | null>(keyOf(playerId), null)
  if (!saved || typeof saved !== 'object') return empty
  return {
    ...empty,
    ...saved,
    levels: { ...empty.levels, ...(saved.levels ?? {}) },
    stats: { ...empty.stats, ...(saved.stats ?? {}) },
    completed: Array.isArray(saved.completed) ? saved.completed : [],
    stampDates: saved.stampDates ?? {},
    points: typeof saved.points === 'number' && saved.points >= 0 ? saved.points : 0,
    version: 1,
  }
}

export function saveProgress(playerId: string, p: Progress, store: KeyValueStore = storage) {
  store.set(keyOf(playerId), p)
}

export function clearProgress(playerId: string, store: KeyValueStore = storage) {
  store.remove(keyOf(playerId))
}
