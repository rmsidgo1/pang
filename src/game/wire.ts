import { PLAY_TOP, PLAYER_WIDTH, WIRE_SPEED } from './constants'
import type { Player } from './player'

export type Wire = {
  x: number      // 발사 위치 x (고정)
  top: number    // 와이어 위 끝 y (매 프레임 위로 이동)
  bottom: number // 와이어 아래 끝 y (고정)
}

export function createWire(player: Player): Wire {
  return {
    x: player.x + PLAYER_WIDTH / 2,
    top: player.y,
    bottom: player.y,
  }
}

export function updateWire(wire: Wire): void {
  wire.top -= WIRE_SPEED
}

export function isWireOffScreen(wire: Wire): boolean {
  return wire.top <= PLAY_TOP
}
