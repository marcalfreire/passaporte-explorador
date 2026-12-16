import { useEffect, useState } from 'react'
import { Caption } from './components/Caption'
import { GameProvider, useGame } from './game/GameContext'
import { setSpeechNames } from './lib/speech'
import { Collection } from './screens/Collection'
import { CountryStage } from './screens/CountryStage'
import { Home } from './screens/Home'
import { NewPlayer } from './screens/NewPlayer'
import { ParentsArea } from './screens/ParentsArea'
import { Passport } from './screens/Passport'
import { PlayerSelect } from './screens/PlayerSelect'
import { DevChallenge } from './screens/DevChallenge'
import { Start } from './screens/Start'
import { WorldMap } from './screens/WorldMap'

function Router() {
  const { screen, player } = useGame()
  const dev = import.meta.env.DEV && location.hash.startsWith('#desafio=') ? location.hash.slice(9) : null
  // O nome do jogador é separado do resto da frase na narração gravada.
  useEffect(() => setSpeechNames(player ? [player.name] : []), [player])
  if (dev) return <DevChallenge spec={dev} />
  if (screen.name === 'players') return <PlayerSelect />
  if (screen.name === 'new-player') return <NewPlayer />
  if (screen.name === 'parents') return <ParentsArea back={screen.back} />
  // Telas de jogo precisam de um jogador escolhido.
  if (!player) return <PlayerSelect />
  switch (screen.name) {
    case 'map':
      return <WorldMap key={screen.continent ?? 'world'} continent={screen.continent} />
    case 'collection':
      return <Collection />
    case 'passport':
      return <Passport />
    case 'stage':
      return <CountryStage key={screen.country} code={screen.country} />
    default:
      return <Home />
  }
}

export default function App() {
  const [started, setStarted] = useState(false)
  return (
    <GameProvider>
      {started ? <Router /> : <Start onStart={() => setStarted(true)} />}
      <Caption />
    </GameProvider>
  )
}
