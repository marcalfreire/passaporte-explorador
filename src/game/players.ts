import { storage, type KeyValueStore } from '../lib/storage'
import type { Level } from './levels'

export interface Player {
  id: string
  name: string
  avatar: string
  /** Nível com que todas as matérias começam. */
  startLevel: Level
  /** 'o' = explorador, 'a' = exploradora (para "do/da", "bem-vindo/bem-vinda"). */
  gender: 'o' | 'a'
  createdAt: string
}

export const AVATARS = ['🦁', '🐼', '🦊', '🐯', '🐨', '🐸', '🦄', '🐙', '🦖', '🐧', '🐬', '🦉']

const KEY = 'players'
const CURRENT = 'current-player'

export function loadPlayers(store: KeyValueStore = storage): Player[] {
  const list = store.get<Player[]>(KEY, [])
  return Array.isArray(list)
    ? list.filter((p) => p && p.id && p.name).map((p) => ({ ...p, gender: p.gender ?? 'o' }))
    : []
}

export function savePlayers(list: Player[], store: KeyValueStore = storage) {
  store.set(KEY, list)
}

export function loadCurrentPlayerId(store: KeyValueStore = storage): string | null {
  return store.get<string | null>(CURRENT, null)
}

export function saveCurrentPlayerId(id: string | null, store: KeyValueStore = storage) {
  if (id) store.set(CURRENT, id)
  else store.remove(CURRENT)
}

export function newPlayer(name: string, avatar: string, startLevel: Level, gender: 'o' | 'a'): Player {
  const id = `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`
  return { id, name: name.trim(), avatar, startLevel, gender, createdAt: new Date().toISOString() }
}

/** "Passaporte do Rique" / "Passaporte da Ana". */
export function passportTitle(p: Pick<Player, 'name' | 'gender'>): string {
  return `Passaporte ${p.gender === 'a' ? 'da' : 'do'} ${p.name}`
}

/** Escolhe a forma masculina ou feminina: g(player, 'Bem-vindo', 'Bem-vinda'). */
export function g(p: Pick<Player, 'gender'> | null, masc: string, fem: string): string {
  return p?.gender === 'a' ? fem : masc
}
