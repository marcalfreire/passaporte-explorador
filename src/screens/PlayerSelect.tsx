import { FRASES, oi } from '../audio/frases'
import { useEffect } from 'react'
import { GAME_TITLE } from '../config'
import { Plane } from '../components/Plane'
import { SpeakButton } from '../components/SpeakButton'
import { useGame } from '../game/GameContext'
import { pt, speak } from '../lib/speech'

export function PlayerSelect() {
  const { players, selectPlayer, go } = useGame()
  const ask = pt(FRASES.quemJoga)

  useEffect(() => {
    speak(ask)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <main className="screen players-screen">
      <div className="players-top">
        <button
          type="button"
          className="parents-link"
          onClick={() => go({ name: 'parents', back: { name: 'players' } })}
        >
          ⚙️ Área dos Pais
        </button>
      </div>
      <div className="home-plane">
        <Plane size={110} angle={-12} />
      </div>
      <h1 className="home-title">{GAME_TITLE}</h1>
      <div className="prompt-row">
        <SpeakButton say={ask} />
        <p className="prompt-text">Quem vai jogar?</p>
      </div>

      <div className="player-grid">
        {players.map((p) => (
          <button
            key={p.id}
            type="button"
            className="player-card"
            onClick={() => {
              speak(pt(oi(p.name)))
              selectPlayer(p.id)
            }}
          >
            <span className="player-avatar">{p.avatar}</span>
            <span className="player-name">{p.name}</span>
          </button>
        ))}
        <button type="button" className="player-card player-new" onClick={() => go({ name: 'new-player' })}>
          <span className="player-avatar">➕</span>
          <span className="player-name">Novo jogador</span>
        </button>
      </div>
    </main>
  )
}
