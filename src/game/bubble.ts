import {
  CANVAS_WIDTH,
  FLOOR_Y,
  GRAVITY,
  PLAY_TOP,
} from './constants'

export type BubbleSize = 'large' | 'medium' | 'small' | 'tiny'

export type Bubble = {
  x: number
  y: number
  vx: number
  vy: number
  size: BubbleSize
  radius: number
}

type BubbleProp = { radius: number; bounceVy: number; speed: number }

const BUBBLE_PROPS: Record<BubbleSize, BubbleProp> = {
  large:  { radius: 40, bounceVy: -12, speed: 2   },
  medium: { radius: 28, bounceVy:  -9, speed: 2.5 },
  small:  { radius: 18, bounceVy:  -7, speed: 3   },
  tiny:   { radius: 10, bounceVy:  -5, speed: 4   },
}

export function createBubble(size: BubbleSize, x: number, vxDir: 1 | -1): Bubble {
  const props = BUBBLE_PROPS[size]
  return {
    x,
    y: FLOOR_Y - props.radius,
    vx: props.speed * vxDir,
    vy: props.bounceVy,
    size,
    radius: props.radius,
  }
}

export function updateBubble(bubble: Bubble): void {
  bubble.vy += GRAVITY
  bubble.x += bubble.vx
  bubble.y += bubble.vy

  // 바닥 충돌
  if (bubble.y + bubble.radius >= FLOOR_Y) {
    bubble.y = FLOOR_Y - bubble.radius
    bubble.vy = BUBBLE_PROPS[bubble.size].bounceVy
  }

  // 천장 충돌
  if (bubble.y - bubble.radius <= PLAY_TOP) {
    bubble.y = PLAY_TOP + bubble.radius
    bubble.vy = Math.abs(bubble.vy)
  }

  // 좌 벽 충돌
  if (bubble.x - bubble.radius <= 0) {
    bubble.x = bubble.radius
    bubble.vx = Math.abs(bubble.vx)
  }

  // 우 벽 충돌
  if (bubble.x + bubble.radius >= CANVAS_WIDTH) {
    bubble.x = CANVAS_WIDTH - bubble.radius
    bubble.vx = -Math.abs(bubble.vx)
  }
}
