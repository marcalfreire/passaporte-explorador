import { useMemo, useState } from 'react'
import { generateChallenge, GENERATORS } from '../challenges'
import { createRng } from '../challenges/random'
import { ChallengeView } from '../components/challenges/ChallengeView'
import { COUNTRIES, getCountry } from '../data/countries'
import type { Level, Subject } from '../game/levels'

/**
 * Só em desenvolvimento: abre um desafio direto pela URL, para testar.
 * Ex.: http://localhost:5173/#desafio=logic:paint:br:2  (matéria:id:país:nível)
 */
export function DevChallenge({ spec }: { spec: string }) {
  const [subject, id, code, lv] = spec.split(':')
  const level = Number(lv || 1) as Level
  const [n, setN] = useState(0)
  const challenge = useMemo(() => {
    const country = getCountry(code || 'br')
    for (let seed = 1 + n * 1000; seed < 1000 + n * 1000; seed++) {
      for (const gen of GENERATORS[subject as Subject][level]) {
        const ch = gen({ country, level, rng: createRng(seed), all: COUNTRIES })
        if (ch && ch.id === `${subject}:${id}`) return ch
      }
    }
    return generateChallenge(country, subject as Subject, level, createRng(n + 1))
  }, [subject, id, code, level, n])
  return (
    <main className="screen stage-screen">
      <ChallengeView key={n} challenge={challenge} isLast={false} onAttempt={() => {}} onNext={() => setN(n + 1)} />
    </main>
  )
}
