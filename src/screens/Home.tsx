import { GAME_TITLE, PLAYER_NAME } from '../config'
import { Plane } from '../components/Plane'
import { SpeakButton } from '../components/SpeakButton'
import { useGame } from '../game/GameContext'
import { pt, speak } from '../lib/speech'
import { COUNTRIES } from '../data/countries'

export function Home() {
  const { go, progress } = useGame()
  const greeting = pt(
    progress.completed.length
      ? `Olá, ${PLAYER_NAME}! Você já tem ${progress.completed.length} ${
          progress.completed.length === 1 ? 'carimbo' : 'carimbos'
        } no passaporte. Pronto para a próxima viagem?`
      : `Olá, ${PLAYER_NAME}! Pronto para viajar pelo mundo e colecionar bandeiras?`,
  )

  return (
    <main className="screen home">
      <div className="home-clouds" aria-hidden="true">
        <span>☁️</span>
        <span>☁️</span>
        <span>☁️</span>
      </div>
      <div className="home-plane">
        <Plane size={140} angle={-12} />
      </div>
      <h1 className="home-title">{GAME_TITLE}</h1>
      <div className="home-greeting">
        <SpeakButton say={greeting} />
        <p>Olá, {PLAYER_NAME}! Pronto para viajar?</p>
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
        🛂 {progress.completed.length} de {COUNTRIES.length} carimbos
      </p>
    </main>
  )
}
