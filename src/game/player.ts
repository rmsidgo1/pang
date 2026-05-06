import {
  CANVAS_WIDTH,
  PLAYER_SPEED,
  PLAYER_START_X,
  PLAYER_WIDTH,
  PLAYER_Y,
} from './constants'

export type Player = {
  x: number
  y: number
}

export function createPlayer(): Player {
  return { x: PLAYER_START_X, y: PLAYER_Y }
}

export function updatePlayer(player: Player, keys: Set<string>): void {
  if (keys.has('ArrowLeft')) player.x -= PLAYER_SPEED
  if (keys.has('ArrowRight')) player.x += PLAYER_SPEED
  player.x = Math.max(0, Math.min(player.x, CANVAS_WIDTH - PLAYER_WIDTH))
}
