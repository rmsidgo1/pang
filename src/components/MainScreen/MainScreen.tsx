import { useEffect, useState } from 'react'
import MenuItem from './MenuItem'
import Controls from './Controls'
import ExitOverlay from './ExitOverlay'
import './MainScreen.css'

const MENU_ITEMS = ['GAME START', 'HIGH SCORE', 'GAME EXIT'] as const

interface Props {
  onStart: () => void
  onHighScore: () => void
}

function MainScreen({ onStart, onHighScore }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showExitOverlay, setShowExitOverlay] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showExitOverlay) {
        if (e.key === 'Escape' || e.key === 'Enter') setShowExitOverlay(false)
        return
      }

      switch (e.key) {
        case 'ArrowUp':
          setSelectedIndex(i => (i - 1 + MENU_ITEMS.length) % MENU_ITEMS.length)
          break
        case 'ArrowDown':
          setSelectedIndex(i => (i + 1) % MENU_ITEMS.length)
          break
        case 'Enter':
          if (selectedIndex === 0) onStart()
          else if (selectedIndex === 1) onHighScore()
          else setShowExitOverlay(true)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, showExitOverlay, onStart, onHighScore])

  return (
    <div className="main-screen">
      <h1 className="main-screen-title">PANG</h1>
      <ul className="main-screen-menu">
        {MENU_ITEMS.map((item, index) => (
          <MenuItem key={item} label={item} selected={selectedIndex === index} />
        ))}
      </ul>
      <Controls />
      {showExitOverlay && <ExitOverlay onClose={() => setShowExitOverlay(false)} />}
    </div>
  )
}

export default MainScreen
