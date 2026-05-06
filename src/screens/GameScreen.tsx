import { useEffect, useRef, useState } from 'react'
import { createPlayer, updatePlayer, type Player } from '../game/player'
import { createBubble, updateBubble, splitBubble, type Bubble, BUBBLE_SCORE } from '../game/bubble'
import { createWire, updateWire, isWireOffScreen, type Wire } from '../game/wire'
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  HUD_HEIGHT,
  FLOOR_Y,
  FLOOR_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  WIRE_WIDTH,
  INITIAL_LIVES,
  HIT_DURATION,
  INVINCIBLE_DURATION,
  BUBBLE_STAGE1_X,
  TIME_LIMIT_SECONDS,
  TIME_BONUS_PER_SECOND,
} from '../game/constants'
import './GameScreen.css'

type GameState = 'playing' | 'hit' | 'cleared' | 'gameover'

interface Props {
  onBack: () => void
}

function GameScreen({ onBack }: Props) {
  const canvasRef      = useRef<HTMLCanvasElement>(null)
  const playerRef      = useRef<Player>(createPlayer())
  const bubblesRef     = useRef<Bubble[]>([createBubble('large', BUBBLE_STAGE1_X, 1)])
  const wireRef        = useRef<Wire | null>(null)
  const keysRef        = useRef<Set<string>>(new Set())
  const livesRef         = useRef(INITIAL_LIVES)
  const scoreRef         = useRef(0)
  const timerRef         = useRef(TIME_LIMIT_SECONDS * 60)
  const gameStateRef     = useRef<GameState>('playing')
  const hitTimerRef      = useRef(0)
  const invincibleRef    = useRef(INVINCIBLE_DURATION)
  const respawnPlayerRef = useRef<() => void>(() => {})
  const resetStageRef    = useRef<() => void>(() => {})
  const resetGameRef     = useRef<() => void>(() => {})
  const onBackRef        = useRef(onBack)

  const [overlay, setOverlay] = useState<'gameover' | 'cleared' | null>(null)

  useEffect(() => {
    onBackRef.current = onBack
  }, [onBack])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctxOrNull = canvas.getContext('2d')
    if (!ctxOrNull) return
    const ctx: CanvasRenderingContext2D = ctxOrNull

    let rafId = 0

    function respawnPlayer() {
      playerRef.current     = createPlayer()
      wireRef.current       = null
      keysRef.current.clear()
      gameStateRef.current  = 'playing'
      hitTimerRef.current   = 0
      invincibleRef.current = INVINCIBLE_DURATION
    }

    function resetStage() {
      playerRef.current     = createPlayer()
      bubblesRef.current    = [createBubble('large', BUBBLE_STAGE1_X, 1)]
      wireRef.current       = null
      keysRef.current.clear()
      timerRef.current      = TIME_LIMIT_SECONDS * 60
      gameStateRef.current  = 'playing'
      hitTimerRef.current   = 0
      invincibleRef.current = INVINCIBLE_DURATION
      setOverlay(null)
    }

    function resetGame() {
      livesRef.current = INITIAL_LIVES
      scoreRef.current = 0
      resetStage()
    }

    respawnPlayerRef.current = respawnPlayer
    resetStageRef.current    = resetStage
    resetGameRef.current     = resetGame

    function playerHitsBubble(player: Player, bubble: Bubble): boolean {
      const closestX = Math.max(player.x, Math.min(bubble.x, player.x + PLAYER_WIDTH))
      const closestY = Math.max(player.y, Math.min(bubble.y, player.y + PLAYER_HEIGHT))
      const dx = bubble.x - closestX
      const dy = bubble.y - closestY
      return dx * dx + dy * dy < bubble.radius * bubble.radius
    }

    function wireHitsBubble(wire: Wire, bubble: Bubble): boolean {
      if (Math.abs(wire.x - bubble.x) > bubble.radius) return false
      return wire.top <= bubble.y + bubble.radius &&
             wire.bottom >= bubble.y - bubble.radius
    }

    function update() {
      const state = gameStateRef.current
      if (state === 'gameover' || state === 'cleared') return

      if (state === 'hit') {
        hitTimerRef.current -= 1
        bubblesRef.current.forEach(updateBubble)
        if (hitTimerRef.current <= 0) respawnPlayerRef.current()
        return
      }

      // playing
      updatePlayer(playerRef.current, keysRef.current)
      if (invincibleRef.current > 0) invincibleRef.current -= 1

      // 타이머 카운트다운
      timerRef.current -= 1
      if (timerRef.current <= 0) {
        timerRef.current = 0
        livesRef.current -= 1
        if (livesRef.current <= 0) {
          gameStateRef.current = 'gameover'
          setOverlay('gameover')
        } else {
          gameStateRef.current = 'hit'
          hitTimerRef.current  = HIT_DURATION
        }
        return
      }

      // 와이어
      const wire = wireRef.current
      if (wire !== null) {
        updateWire(wire)
        if (isWireOffScreen(wire)) {
          wireRef.current = null
        } else {
          const bubbles = bubblesRef.current
          const hitIndex = bubbles.findIndex(b => wireHitsBubble(wire, b))
          if (hitIndex >= 0) {
            const hit = bubbles[hitIndex]
            scoreRef.current += BUBBLE_SCORE[hit.size]
            bubblesRef.current = [
              ...bubbles.slice(0, hitIndex),
              ...bubbles.slice(hitIndex + 1),
              ...splitBubble(hit),
            ]
            wireRef.current = null
          }
        }
      }

      bubblesRef.current.forEach(updateBubble)

      if (invincibleRef.current > 0) return

      const isHit = bubblesRef.current.some(b => playerHitsBubble(playerRef.current, b))
      if (isHit) {
        livesRef.current -= 1
        if (livesRef.current <= 0) {
          gameStateRef.current = 'gameover'
          setOverlay('gameover')
        } else {
          gameStateRef.current = 'hit'
          hitTimerRef.current  = HIT_DURATION
        }
        return
      }

      if (bubblesRef.current.length === 0) {
        scoreRef.current += Math.ceil(timerRef.current / 60) * TIME_BONUS_PER_SECOND
        gameStateRef.current = 'cleared'
        setOverlay('cleared')
      }
    }

    function drawBubble(bubble: Bubble) {
      ctx.beginPath()
      ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 215, 0, 0.15)'
      ctx.fill()
      ctx.strokeStyle = '#FFD700'
      ctx.lineWidth = 3
      ctx.stroke()
    }

    function render() {
      const player = playerRef.current
      const state  = gameStateRef.current

      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT)
      ctx.fillStyle = '#888'
      ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, FLOOR_HEIGHT)

      const showPlayer =
        state === 'hit'
          ? Math.floor(hitTimerRef.current / 8) % 2 === 0
          : invincibleRef.current > 0
            ? Math.floor(invincibleRef.current / 4) % 2 === 0
            : true
      if (showPlayer) {
        ctx.fillStyle = '#fff'
        ctx.fillRect(player.x, player.y, PLAYER_WIDTH, PLAYER_HEIGHT)
      }

      if (wireRef.current !== null) {
        const wire = wireRef.current
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = WIRE_WIDTH
        ctx.beginPath()
        ctx.moveTo(wire.x, wire.bottom)
        ctx.lineTo(wire.x, wire.top)
        ctx.stroke()
      }

      bubblesRef.current.forEach(drawBubble)

      ctx.fillStyle = '#444'
      ctx.fillRect(0, HUD_HEIGHT - 1, CANVAS_WIDTH, 1)

      ctx.font = '18px "Courier New", monospace'
      ctx.textBaseline = 'middle'
      const hudMidY = HUD_HEIGHT / 2

      ctx.fillStyle = '#fff'
      ctx.textAlign = 'left'
      ctx.fillText('♥ '.repeat(livesRef.current).trimEnd(), 20, hudMidY)

      ctx.textAlign = 'center'
      ctx.fillText(`SCORE  ${String(scoreRef.current).padStart(6, '0')}`, CANVAS_WIDTH / 2, hudMidY)

      const seconds = Math.ceil(timerRef.current / 60)
      ctx.fillStyle = seconds <= 10 ? '#ff4444' : '#fff'
      ctx.textAlign = 'right'
      ctx.fillText(`TIME  ${String(seconds).padStart(2, '0')}`, CANVAS_WIDTH - 20, hudMidY)
    }

    function loop() {
      update()
      render()
      rafId = requestAnimationFrame(loop)
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault()
      }
      if (e.key === 'Escape') { onBackRef.current(); return }
      if (e.key === ' ') {
        if (gameStateRef.current === 'playing' && wireRef.current === null) {
          wireRef.current = createWire(playerRef.current)
        }
        return
      }
      keysRef.current.add(e.key)
    }

    function handleKeyUp(e: KeyboardEvent) { keysRef.current.delete(e.key) }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  return (
    <div className="game-screen">
      <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="game-canvas" />

      {overlay === 'gameover' && (
        <div className="game-overlay">
          <p className="game-overlay-title">GAME OVER</p>
          <button onClick={() => resetGameRef.current()}>다시 시작</button>
          <button onClick={onBack}>메인으로</button>
        </div>
      )}

      {overlay === 'cleared' && (
        <div className="game-overlay">
          <p className="game-overlay-title">STAGE CLEAR</p>
          <button onClick={() => resetStageRef.current()}>다시 하기</button>
        </div>
      )}
    </div>
  )
}

export default GameScreen
