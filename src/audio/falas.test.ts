import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GENERATORS } from '../challenges'
import { createRng } from '../challenges/random'
import { COUNTRIES } from '../data/countries'
import { SUBJECTS, type Level } from '../game/levels'
import { setFalas, type Fala } from '../lib/falas'
import { clipsFor, en, pt, setSpeechNames, type Utterance } from '../lib/speech'
import { boasVindas, FRASES, parabens, saudacao } from './frases'

const falas: Fala[] = JSON.parse(readFileSync(new URL('../../public/audio/falas.json', import.meta.url), 'utf8'))
setFalas(falas)

describe('falas.json (rode `npm run falas` se falhar)', () => {
  it('ids únicos', () => {
    expect(new Set(falas.map((f) => f.id)).size).toBe(falas.length)
  })

  it('cobre as frases das telas, com o nome gravado e com outro nome', () => {
    for (const name of ['Rique', 'Ana']) {
      setSpeechNames([name])
      const list = [
        ...Object.values(FRASES).map((t) => pt(t)),
        pt(saudacao(name, 'a', 7)),
        ...boasVindas(COUNTRIES[3], 'o', name, 4).map((t) => pt(t)),
        pt(parabens(COUNTRIES[5], name)),
      ]
      for (const u of list) if (u.text !== FRASES.testeVozEn) expect(clipsFor(u), u.text).not.toBeNull()
    }
    expect(clipsFor(en(FRASES.testeVozEn))).not.toBeNull()
  })

  it('cobre os desafios com sementes que o extrator não usou', () => {
    setSpeechNames(['Rique'])
    const missing: string[] = []
    for (const country of COUNTRIES)
      for (const s of SUBJECTS)
        for (const lv of [1, 2, 3] as Level[])
          for (const gen of GENERATORS[s][lv])
            for (let seed = 90001; seed <= 90010; seed++) {
              const ch = gen({ country, level: lv, rng: createRng(seed), all: COUNTRIES })
              if (!ch) continue
              const us: Utterance[] = [...ch.prompt, ...ch.hint, ...(ch.explain ?? [])]
              for (const o of ch.options) if (o.say) us.push(o.say)
              for (const u of us) if (!clipsFor(u)) missing.push(u.text)
            }
    expect(missing).toEqual([])
  })
})

describe('MP3 (rode `python scripts/gerar_audios.py` se falhar)', () => {
  it('toda fala tem o seu arquivo', async () => {
    const { existsSync } = await import('node:fs')
    const faltando = falas.filter(
      (f) => !existsSync(new URL(`../../public/audio/${f.idioma}/${f.id}.mp3`, import.meta.url)),
    )
    expect(faltando.map((f) => f.id)).toEqual([])
  })
})
