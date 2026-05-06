import { useEffect, useRef } from 'react'
import { createPlayer, updatePlayer, type Player } from '../game/player'
import { createBubble, updateBubble, splitBubble, type Bubble } from '../game/bubble'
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
} from '../game/constants'
import './GameScreen.css'

interface Props {
  onBack: () => void
}

function GameScreen({ onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playerRef = useRef<Player>(createPlayer())
  const bubblesRef = useRef<Bubble[]>([createBubble('large', CANVAS_WIDTH / 2, 1)])
  const wireRef = useRef<Wire | null>(null)
  const keysRef = useRef<Set<string>>(new Set())
  const onBackRef = useRef(onBack)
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

    function wireHitsBubble(wire: Wire, bubble: Bubble): boolean {
      if (Math.abs(wire.x - bubble.x) > bubble.radius) return false
      return wire.top <= bubble.y + bubble.radius &&
             wire.bottom >= bubble.y - bubble.radius
    }

    function update() {
      updatePlayer(playerRef.current, keysRef.current)

      const wire = wireRef.current
      if (wire !== null) {
        updateWire(wire)

        if (isWireOffScreen(wire)) {
          wireRef.current = null
        } else {
          const bubbles = bubblesRef.current
          const hitIndex = bubbles.findIndex(b => wireHitsBubble(wire, b))

          if (hitIndex >= 0) {
            const newBubbles = splitBubble(bubbles[hitIndex])
            bubblesRef.current = [
              ...bubbles.slice(0, hitIndex),
              ...bubbles.slice(hitIndex + 1),
              ...newBubbles,
            ]
            wireRef.current = null
          }
        }
      }

      bubblesRef.current.forEach(updateBubble)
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

      // HUD 배경
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // 게임 플레이 영역 배경
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT)

      // 바닥
      ctx.fillStyle = '#888'
      ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, FLOOR_HEIGHT)

      // 플레이어
      ctx.fillStyle = '#fff'
      ctx.fillRect(player.x, player.y, PLAYER_WIDTH, PLAYER_HEIGHT)

      // 와이어
      if (wireRef.current !== null) {
        const wire = wireRef.current
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = WIRE_WIDTH
        ctx.beginPath()
        ctx.moveTo(wire.x, wire.bottom)
        ctx.lineTo(wire.x, wire.top)
        ctx.stroke()
      }

      // 버블 (플레이어·와이어 앞)
      bubblesRef.current.forEach(drawBubble)

      // HUD 구분선
      ctx.fillStyle = '#444'
      ctx.fillRect(0, HUD_HEIGHT - 1, CANVAS_WIDTH, 1)

      // HUD 텍스트
      ctx.fillStyle = '#fff'
      ctx.font = '18px "Courier New", monospace'
      ctx.textBaseline = 'middle'
      const hudMidY = HUD_HEIGHT / 2
      ctx.textAlign = 'left'
      ctx.fillText('♥ ♥ ♥', 20, hudMidY)
      ctx.textAlign = 'center'
      ctx.fillText('SCORE  000000', CANVAS_WIDTH / 2, hudMidY)
      ctx.textAlign = 'right'
      ctx.fillText('TIME  60', CANVAS_WIDTH - 20, hudMidY)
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
      if (e.key === 'Escape') {
        onBackRef.current()
        return
      }
      if (e.key === ' ') {
        if (wireRef.current === null) {
          wireRef.current = createWire(playerRef.current)
        }
        return
      }
      keysRef.current.add(e.key)
    }

    function handleKeyUp(e: KeyboardEvent) {
      keysRef.current.delete(e.key)
    }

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
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="game-canvas"
      />
    </div>
  )
}

export default GameScreen
