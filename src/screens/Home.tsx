import { Plane } from '../components/Plane'
import { SpeakButton } from '../components/SpeakButton'
import { COUNTRIES } from '../data/countries'
import { useGame } from '../game/GameContext'
import { g, passportTitle } from '../game/players'
import { pt, speak } from '../lib/speech'

export function Home() {
  const { go, progress, player } = useGame()
  if (!player) return null
  const n = progress.completed.length
  const greeting = pt(
    n
      ? `Oi, ${player.name}! Você já tem ${n} ${n === 1 ? 'carimbo' : 'carimbos'} no passaporte. ${g(player, 'Pronto', 'Pronta')} para a próxima viagem?`
      : `Oi, ${player.name}! ${g(player, 'Pronto', 'Pronta')} para viajar pelo mundo e colecionar bandeiras?`,
  )

  return (
    <main className="screen home">
      <div className="home-clouds" aria-hidden="true">
        <span>☁️</span>
        <span>☁️</span>
        <span>☁️</span>
      </div>
      <div className="players-top">
        <button type="button" className="parents-link" onClick={() => go({ name: 'players' })}>
          🔄 Trocar jogador
        </button>
      </div>
      <div className="home-plane">
        <Plane size={130} angle={-12} />
      </div>
      <h1 className="home-title">
        <span className="home-avatar">{player.avatar}</span> {passportTitle(player)}
      </h1>
      <div className="home-greeting">
        <SpeakButton say={greeting} />
        <p>
          Oi, {player.name}! {g(player, 'Pronto', 'Pronta')} para viajar?
        </p>
      </div>

      <button
        type="button"
        className="big-btn play-btn"
        onClick={() => {
          speak(pt('Escolha um continente no mapa!'))
          go({ name: 'map' })
        }}
      >
        ✈️ Viajar!
      </button>

      <p className="home-count">
        🛂 {n} de {COUNTRIES.length} carimbos
      </p>
    </main>
  )
}
