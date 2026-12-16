import { storage, type KeyValueStore } from '../lib/storage'
import { INITIAL_LEVEL, SUBJECTS, type LevelState, type Subject } from './levels'

export interface Progress {
  version: 1
  levels: Record<Subject, LevelState>
  stats: Record<Subject, { correct: number; wrong: number }>
  /** Países concluídos, na ordem em que foram conquistados. */
  completed: string[]
  /** Data (ISO) do primeiro carimbo de cada país. */
  stampDates: Record<string, string>
  playSeconds: number
  /** Último país visitado: onde o aviãozinho fica parado. */
  lastCountry: string | null
}

const KEY = 'progress'

function bySubject<T>(make: () => T): Record<Subject, T> {
  return Object.fromEntries(SUBJECTS.map((s) => [s, make()])) as Record<Subject, T>
}

export function emptyProgress(): Progress {
  return {
    version: 1,
    levels: bySubject(() => ({ ...INITIAL_LEVEL })),
    stats: bySubject(() => ({ correct: 0, wrong: 0 })),
    completed: [],
    stampDates: {},
    playSeconds: 0,
    lastCountry: null,
  }
}

/** Lê o progresso salvo, completando campos que faltem (dados antigos ou corrompidos). */
export function loadProgress(store: KeyValueStore = storage): Progress {
  const empty = emptyProgress()
  const saved = store.get<Partial<Progress> | null>(KEY, null)
  if (!saved || typeof saved !== 'object') return empty
  return {
    ...empty,
    ...saved,
    levels: { ...empty.levels, ...(saved.levels ?? {}) },
    stats: { ...empty.stats, ...(saved.stats ?? {}) },
    completed: Array.isArray(saved.completed) ? saved.completed : [],
    stampDates: saved.stampDates ?? {},
    version: 1,
  }
}

export function saveProgress(p: Progress, store: KeyValueStore = storage) {
  store.set(KEY, p)
}

export function clearProgress(store: KeyValueStore = storage) {
  store.remove(KEY)
}
