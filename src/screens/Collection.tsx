import { useEffect } from 'react'
import { colecaoContagem, FRASES, sabiaQue } from '../audio/frases'
import { Flag } from '../components/Flag'
import { SpeakButton } from '../components/SpeakButton'
import { TopBar } from '../components/TopBar'
import { CONTINENTS } from '../data/continents'
import { COUNTRIES } from '../data/countries'
import { useGame } from '../game/GameContext'
import { pt, speak } from '../lib/speech'

/** Minha Coleção: as bandeiras conquistadas; as que faltam aparecem em silhueta. */
export function Collection() {
  const { go, progress } = useGame()
  const n = progress.completed.length
  const intro = [pt(FRASES.colecao), pt(colecaoContagem(n, COUNTRIES.length))]

  useEffect(() => {
    speak(intro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <main className="screen collection-screen">
      <TopBar
        onBack={() => go({ name: 'home' })}
        title={`🏳️ Minha Coleção (${n}/${COUNTRIES.length})`}
        right={<SpeakButton say={intro} />}
      />
      {CONTINENTS.map((k) => {
        const list = COUNTRIES.filter((c) => c.continent === k.id)
        if (!list.length) return null
        return (
          <section key={k.id} className="collection-group">
            <h2 className="collection-continent" style={{ background: k.color }}>
              {k.name.pt}
            </h2>
            <div className="collection-grid">
              {list.map((c) => {
                const has = progress.completed.includes(c.code)
                return (
                  <button
                    key={c.code}
                    type="button"
                    className={`collection-item ${has ? '' : 'collection-missing'}`}
                    aria-label={has ? c.name.pt : 'Bandeira ainda não descoberta'}
                    onClick={() => speak(has ? [pt(c.name.pt), pt(sabiaQue(c))] : pt(FRASES.bandeiraFaltando))}
                  >
                    <Flag code={c.code} silhouette={!has} className="collection-flag" />
                    <span className="collection-name">{has ? c.name.pt : '?'}</span>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </main>
  )
}
