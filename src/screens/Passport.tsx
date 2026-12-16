import { useEffect } from 'react'
import { carimboDe, FRASES } from '../audio/frases'
import { Flag } from '../components/Flag'
import { SpeakButton } from '../components/SpeakButton'
import { TopBar } from '../components/TopBar'
import { CONTINENT_BY_ID } from '../data/continents'
import { COUNTRIES } from '../data/countries'
import { useGame } from '../game/GameContext'
import { passportTitle } from '../game/players'
import { pt, speak } from '../lib/speech'

/** Passaporte: um carimbo por país visitado, na ordem em que foram conquistados. */
export function Passport() {
  const { go, progress, player } = useGame()
  const intro = pt(FRASES.passaporte)

  useEffect(() => {
    speak(intro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const done = progress.completed.map((code) => COUNTRIES.find((c) => c.code === code)!).filter(Boolean)
  const missing = COUNTRIES.filter((c) => !progress.completed.includes(c.code))

  return (
    <main className="screen passport-screen">
      <TopBar onBack={() => go({ name: 'home' })} title="🛂 Passaporte" right={<SpeakButton say={intro} />} />
      <div className="passport-book">
        <header className="passport-cover">
          <span className="passport-avatar">{player?.avatar}</span>
          <div>
            <p className="passport-name">{player ? passportTitle(player) : ''}</p>
            <p className="passport-count">
              {done.length} de {COUNTRIES.length} carimbos
            </p>
          </div>
        </header>
        <div className="passport-pages">
          {done.map((c, i) => {
            const k = CONTINENT_BY_ID[c.continent]
            const date = progress.stampDates[c.code]
            // Cada carimbo um pouco torto, como de verdade.
            const tilt = ((i * 37) % 17) - 8
            return (
              <button
                key={c.code}
                type="button"
                className="stamp passport-stamp"
                style={{ borderColor: k.color, color: k.color, transform: `rotate(${tilt}deg)` }}
                onClick={() => speak(pt(carimboDe(c)))}
                aria-label={`Carimbo ${c.of}`}
              >
                <Flag code={c.code} className="stamp-flag" />
                <span className="stamp-name">{c.name.pt.toUpperCase()}</span>
                <span className="stamp-date">{date ? new Date(date).toLocaleDateString('pt-BR') : ''}</span>
              </button>
            )
          })}
          {missing.map((c) => (
            <button
              key={c.code}
              type="button"
              className="stamp stamp-empty"
              onClick={() => speak(pt(FRASES.carimboFaltando))}
              aria-label="Carimbo que falta"
            >
              ?
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}
