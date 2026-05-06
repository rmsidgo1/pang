import { useCallback, useState } from 'react'
import MainScreen from './components/MainScreen/MainScreen'
import HighScoreScreen from './screens/HighScoreScreen'
import GameScreen from './screens/GameScreen'

type Screen = 'main' | 'highscore' | 'game'

function App() {
  const [screen, setScreen] = useState<Screen>('main')

  const handleStart = useCallback(() => setScreen('game'), [])
  const handleHighScore = useCallback(() => setScreen('highscore'), [])
  const handleBack = useCallback(() => setScreen('main'), [])

  if (screen === 'highscore') {
    return <HighScoreScreen onBack={handleBack} />
  }

  if (screen === 'game') {
    return <GameScreen onBack={handleBack} />
  }

  return <MainScreen onStart={handleStart} onHighScore={handleHighScore} />
}

export default App
