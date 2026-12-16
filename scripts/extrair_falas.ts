/**
 * Gera public/audio/falas.json com TODAS as falas do jogo (id, texto, idioma).
 *
 *   npm run falas
 *
 * Depois rode `python scripts/gerar_audios.py` para criar os MP3 que faltam.
 *
 * Frases com números ou com o nome do jogador são quebradas em pedaços
 * (src/audio/split.ts): "Você tinha 23 bandeirinhas" vira "Você tinha" + número 23 +
 * "bandeirinhas". Assim um número só de MP3s cobre todas as contas.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  boasVindas,
  carimboDe,
  colecaoContagem,
  continenteAberto,
  FRASES,
  oi,
  paisBloqueado,
  parabens,
  passaporteCriado,
  sabiaQue,
  saudacao,
  voandoPara,
} from '../src/audio/frases'
import { hashId, nameId, numberId, splitForAudio, type Idioma } from '../src/audio/split'
import { challengeUtterances, GENERATORS } from '../src/challenges'
import { createRng } from '../src/challenges/random'
import { NOMES_GRAVADOS } from '../src/config'
import { CONTINENTS } from '../src/data/continents'
import { COUNTRIES } from '../src/data/countries'
import { COLORS, ENCOURAGE, NUMBERS_EN, PRAISE, PRAISE_EN } from '../src/data/vocab'
import { SUBJECTS, type Level } from '../src/game/levels'
import type { Utterance } from '../src/lib/speech'

/** Quantas sementes por gerador. Mais sementes = mais variações gravadas. */
const SEEDS = Number(process.env.SEEDS ?? 300)

interface Fala {
  id: string
  texto: string
  idioma: Idioma
}

const falas: Fala[] = []
const seenText = new Set<string>()
const seenId = new Set<string>()
const numbers: Record<Idioma, Set<number>> = { pt: new Set(), en: new Set() }

function add(id: string, texto: string, idioma: Idioma) {
  const key = `${idioma}|${texto}`
  if (seenText.has(key) || seenId.has(id)) return
  seenText.add(key)
  seenId.add(id)
  falas.push({ id, texto, idioma })
}

const langOf = (u: Utterance): Idioma => (u.lang === 'en-US' ? 'en' : 'pt')

/** Registra uma frase dinâmica do jogo, já quebrada em pedaços. */
function addSentence(idioma: Idioma, text: string, readableId?: string) {
  const t = text.trim()
  // Frases sem número nem nome viram um MP3 inteiro (soa mais natural).
  const pieces = splitForAudio(t, [...NOMES_GRAVADOS])
  if (pieces.length === 1 && pieces[0].kind === 'text' && pieces[0].text === t) {
    add(readableId ?? hashId(idioma, t), t, idioma)
    return
  }
  for (const p of pieces) {
    if (p.kind === 'number') numbers[idioma].add(p.n)
    else if (p.kind === 'text') add(hashId(idioma, p.text), p.text, idioma)
  }
}

const addU = (u: Utterance) => addSentence(langOf(u), u.text)

// 1. Nomes gravados, números, países, cores.
for (const name of NOMES_GRAVADOS) add(nameId(name), name, 'pt')
for (let n = 0; n <= 100; n++) {
  numbers.pt.add(n)
  numbers.en.add(n)
}
for (const c of COUNTRIES) {
  add(`pais-pt-${c.code}`, c.name.pt, 'pt')
  add(`pais-en-${c.code}`, c.name.en, 'en')
}
for (const [id, col] of Object.entries(COLORS)) {
  add(`cor-pt-${id}`, capitalizeFirst(col.pt), 'pt')
  add(`cor-en-${id}`, col.en, 'en')
}
NUMBERS_EN.forEach((w, n) => add(`palavra-en-${n}`, w, 'en'))

// 2. Telas.
for (const [k, v] of Object.entries(FRASES)) addSentence(k.startsWith('testeVozEn') ? 'en' : 'pt', v, `tela-${k}`)
for (const name of NOMES_GRAVADOS) {
  addSentence('pt', oi(name))
  addSentence('pt', passaporteCriado(name))
  for (const gen of ['o', 'a'] as const) for (const n of [0, 1, 2]) addSentence('pt', saudacao(name, gen, n))
}
for (const k of CONTINENTS) addSentence('pt', continenteAberto(k.name.pt, 5))
addSentence('pt', colecaoContagem(3, 25))
for (const c of COUNTRIES) {
  addSentence('pt', paisBloqueado(c))
  addSentence('pt', voandoPara(c))
  addSentence('pt', sabiaQue(c))
  addSentence('pt', carimboDe(c))
  for (const name of NOMES_GRAVADOS) {
    addSentence('pt', parabens(c, name))
    for (const gen of ['o', 'a'] as const) for (const t of boasVindas(c, gen, name, 4)) addSentence('pt', t)
  }
}

// 3. Elogios e incentivos.
PRAISE.forEach((p, i) => {
  for (const name of NOMES_GRAVADOS) addSentence('pt', p.replace('{nome}', name), `elogio-${i}`)
})
ENCOURAGE.forEach((p, i) => addSentence('pt', p, `incentivo-${i}`))
PRAISE_EN.forEach((p, i) => addSentence('en', p, `elogio-en-${i}`))

// 4. Desafios: roda cada gerador com várias sementes.
for (const country of COUNTRIES)
  for (const s of SUBJECTS)
    for (const lv of [1, 2, 3] as Level[])
      for (const gen of GENERATORS[s][lv])
        for (let seed = 1; seed <= SEEDS; seed++) {
          const ch = gen({ country, level: lv, rng: createRng(seed * 7919), all: COUNTRIES })
          if (!ch) continue
          challengeUtterances(ch).forEach(addU)
          if (ch.translation) addSentence('pt', ch.translation)
          if (ch.kind === 'choice' && ch.visual?.read) addSentence('en', ch.visual.read.toLowerCase())
        }

// 5. Números que apareceram nas frases (e 0–100 sempre).
for (const idioma of ['pt', 'en'] as const)
  for (const n of [...numbers[idioma]].sort((a, b) => a - b)) add(numberId(idioma, n), String(n), idioma)

function capitalizeFirst(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'public/audio/falas.json')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(falas, null, 1) + '\n')
const chars = falas.reduce((a, f) => a + f.texto.length, 0)
console.log(`${falas.length} falas (${chars} caracteres) em ${out}`)
