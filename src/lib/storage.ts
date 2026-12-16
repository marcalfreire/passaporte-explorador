/**
 * Camada de armazenamento. Hoje usa localStorage; para trocar (IndexedDB, nuvem...)
 * basta criar outra implementação de KeyValueStore e exportá-la como `storage`.
 *
 * Nunca lança erro: se o localStorage estiver bloqueado (modo privado, cota cheia),
 * cai para memória e o jogo continua funcionando, só sem salvar.
 */
export interface KeyValueStore {
  get<T>(key: string, fallback: T): T
  set<T>(key: string, value: T): void
  remove(key: string): void
}

export function createMemoryStore(): KeyValueStore {
  const data = new Map<string, string>()
  return {
    get(key, fallback) {
      const raw = data.get(key)
      if (raw === undefined) return fallback
      try {
        return JSON.parse(raw)
      } catch {
        return fallback
      }
    },
    set(key, value) {
      data.set(key, JSON.stringify(value))
    },
    remove(key) {
      data.delete(key)
    },
  }
}

export function createLocalStore(prefix: string, backend?: Storage): KeyValueStore {
  const memory = createMemoryStore()
  let ls: Storage | undefined
  try {
    ls = backend ?? globalThis.localStorage
  } catch {
    ls = undefined
  }

  return {
    get(key, fallback) {
      try {
        if (!ls) return memory.get(key, fallback)
        const raw = ls.getItem(prefix + key)
        if (raw === null) return memory.get(key, fallback)
        return JSON.parse(raw)
      } catch {
        return memory.get(key, fallback)
      }
    },
    set(key, value) {
      memory.set(key, value)
      try {
        ls?.setItem(prefix + key, JSON.stringify(value))
      } catch {
        // sem espaço ou bloqueado: fica só na memória
      }
    },
    remove(key) {
      memory.remove(key)
      try {
        ls?.removeItem(prefix + key)
      } catch {
        // ignora
      }
    },
  }
}

export const storage: KeyValueStore = createLocalStore('passaporte-rique:')
