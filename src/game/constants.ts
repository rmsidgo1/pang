export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 560
export const HUD_HEIGHT = 60
export const FLOOR_HEIGHT = 20
export const FLOOR_Y = CANVAS_HEIGHT - FLOOR_HEIGHT   // 540
export const PLAY_TOP = HUD_HEIGHT                    // 60

export const PLAYER_WIDTH = 30
export const PLAYER_HEIGHT = 40
export const PLAYER_SPEED = 4
export const PLAYER_START_X = (CANVAS_WIDTH - PLAYER_WIDTH) / 2
export const PLAYER_Y = FLOOR_Y - PLAYER_HEIGHT       // 500

export const GRAVITY = 0.3

export const WIRE_SPEED = 10
export const WIRE_WIDTH = 3

export const INITIAL_LIVES       = 3
export const HIT_DURATION        = 120  // 피격 후 깜빡임 지속 프레임 (~2초)
export const INVINCIBLE_DURATION = 90   // 스테이지 시작·재시작 후 무적 프레임 (~1.5초)
export const BUBBLE_STAGE1_X     = 100  // Stage 1-1 버블 초기 x (좌측 벽 근처)
