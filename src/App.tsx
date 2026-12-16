import { GameProvider, useGame } from './game/GameContext'
import { CountryStage } from './screens/CountryStage'
import { Home } from './screens/Home'
import { NewPlayer } from './screens/NewPlayer'
import { ParentsArea } from './screens/ParentsArea'
import { PlayerSelect } from './screens/PlayerSelect'
import { WorldMap } from './screens/WorldMap'

function Router() {
  const { screen, player } = useGame()
  if (screen.name === 'players') return <PlayerSelect />
  if (screen.name === 'new-player') return <NewPlayer />
  if (screen.name === 'parents') return <ParentsArea back={screen.back} />
  // Telas de jogo precisam de um jogador escolhido.
  if (!player) return <PlayerSelect />
  switch (screen.name) {
    case 'map':
      return <WorldMap key={screen.continent ?? 'world'} continent={screen.continent} />
    case 'stage':
      return <CountryStage key={screen.country} code={screen.country} />
    default:
      return <Home />
  }
}

export default function App() {
  return (
    <GameProvider>
      <Router />
    </GameProvider>
  )
}
