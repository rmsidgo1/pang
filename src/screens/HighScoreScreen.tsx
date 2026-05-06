import { useEffect } from 'react'
import './HighScoreScreen.css'

interface Props {
  onBack: () => void
}

function HighScoreScreen({ onBack }: Props) {
  const raw = localStorage.getItem('pang-highscore') ?? '0'
  const score = String(parseInt(raw, 10) || 0).padStart(6, '0')

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onBack])

  return (
    <div className="highscore-screen">
      <h2 className="highscore-title">HIGH SCORE</h2>
      <p className="highscore-value">{score}</p>
      <p className="highscore-hint">Esc&nbsp;&nbsp;돌아가기</p>
    </div>
  )
}

export default HighScoreScreen
