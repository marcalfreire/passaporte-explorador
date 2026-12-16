import { useEffect, useMemo, useRef, useState } from 'react'
import { generateChallenge, planStage } from '../challenges'
import { createRng } from '../challenges/random'
import type { Challenge } from '../challenges/types'
import { capitalize, named, toCountry } from '../challenges/util'
import { ChoiceChallengeView } from '../components/challenges/ChoiceChallengeView'
import { Flag } from '../components/Flag'
import { SpeakButton } from '../components/SpeakButton'
import { TopBar } from '../components/TopBar'
import { getCountry } from '../data/countries'
import { CONTINENT_BY_ID } from '../data/continents'
import { useGame } from '../game/GameContext'
import { g } from '../game/players'
import { SUBJECT_ICONS, SUBJECT_NAMES } from '../game/levels'
import { celebrate } from '../lib/confetti'
import { pt, speak, stop } from '../lib/speech'

type Phase = 'intro' | 'play' | 'stamp'

export function CountryStage({ code }: { code: string }) {
  const country = getCountry(code)
  const { go, progress, recordAttempt, completeCountry, player } = useGame()
  const name = player?.name ?? 'explorador'
  const rng = useMemo(() => createRng(), [])
  const subjects = useMemo(() => planStage(rng), [rng])
  const used = useRef(new Set<string>())

  const [phase, setPhase] = useState<Phase>('intro')
  const [index, setIndex] = useState(0)
  const [challenge, setChallenge] = useState<Challenge | null>(null)

  const backToMap = () => {
    stop()
    go({ name: 'map', continent: country.continent })
  }

  const makeChallenge = (i: number) => {
    const subject = subjects[i]
    const ch = generateChallenge(country, subject, progress.levels[subject].level, rng, used.current)
    used.current.add(ch.id)
    setChallenge(ch)
  }

  const welcome = [
    pt(`${g(player, 'Bem-vindo', 'Bem-vinda')} ${toCountry(country)}, ${name}!`),
    pt(`Para ganhar o carimbo, você vai fazer ${subjects.length} desafios.`),
  ]

  useEffect(() => {
    speak(welcome)
    // só na chegada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const start = () => {
    setPhase('play')
    makeChallenge(0)
  }

  const next = () => {
    if (index + 1 < subjects.length) {
      setIndex(index + 1)
      makeChallenge(index + 1)
    } else {
      completeCountry(code)
      setPhase('stamp')
      celebrate(true)
      speak([
        pt(`Parabéns, ${name}! Você ganhou o carimbo ${country.of}!`),
        pt('E a bandeira entrou na sua coleção.'),
        pt(`Sabia que... ${country.flag.fact}`),
      ])
    }
  }

  return (
    <main className="screen stage-screen">
      <TopBar
        onBack={backToMap}
        backLabel="Voltar ao mapa"
        title={
          <span className="stage-title">
            <Flag code={code} width={44} /> {country.name.pt}
          </span>
        }
        right={
          phase === 'play' && (
            <div className="dots" aria-label={`Desafio ${index + 1} de ${subjects.length}`}>
              {subjects.map((s, i) => (
                <span key={i} className={`dot ${i < index ? 'dot-done' : ''} ${i === index ? 'dot-now' : ''}`}>
                  {SUBJECT_ICONS[s]}
                </span>
              ))}
            </div>
          )
        }
      />

      {phase === 'intro' && (
        <section className="stage-intro">
          <Flag code={code} className="intro-flag" />
          <div className="prompt-row">
            <SpeakButton say={welcome} />
            <p className="prompt-text">{g(player, 'Bem-vindo', 'Bem-vinda')}! 👋</p>
          </div>
          <p className="intro-sub">
            {capitalize(named(country))} fica na {CONTINENT_BY_ID[country.continent].name.pt}.
          </p>
          <div className="intro-subjects">
            {subjects.map((s, i) => (
              <span key={i} className="subject-chip">
                {SUBJECT_ICONS[s]} {SUBJECT_NAMES[s]}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="big-btn play-btn"
            onClick={start}
          >
            Começar! 🚀
          </button>
        </section>
      )}

      {phase === 'play' && challenge && (
        <ChoiceChallengeView
          key={`${index}-${challenge.id}`}
          challenge={challenge}
          isLast={index === subjects.length - 1}
          onAttempt={(correct, firstTry) => recordAttempt(challenge.subject, correct, firstTry)}
          onNext={next}
        />
      )}

      {phase === 'stamp' && (
        <section className="stage-stamp">
          <div className="stamp stamp-earned" style={{ borderColor: CONTINENT_BY_ID[country.continent].color }}>
            <Flag code={code} className="stamp-flag" />
            <span className="stamp-name">{country.name.pt.toUpperCase()}</span>
            <span className="stamp-date">{progress.stampDates[code] ? new Date(progress.stampDates[code]).toLocaleDateString('pt-BR') : ''}</span>
          </div>
          <div className="prompt-row">
            <SpeakButton say={[pt(`Sabia que... ${country.flag.fact}`)]} />
            <p className="fact">💡 {country.flag.fact}</p>
          </div>
          <button type="button" className="big-btn play-btn" onClick={backToMap}>
            Voltar ao mapa 🗺️
          </button>
        </section>
      )}
    </main>
  )
}
