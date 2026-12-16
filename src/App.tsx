import { GameProvider, useGame } from './game/GameContext'
import { CountryStage } from './screens/CountryStage'
import { Home } from './screens/Home'
import { WorldMap } from './screens/WorldMap'

function Router() {
  const { screen } = useGame()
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
