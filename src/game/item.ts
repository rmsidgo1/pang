import { FLOOR_Y, GRAVITY } from './constants'

export type ItemType = 'clock' | 'dynamite' | 'forcefield'

export type Item = {
  x: number
  y: number
  vy: number
  type: ItemType
}

export const ITEM_SIZE = 24

export const ITEM_STYLE: Record<ItemType, { label: string; color: string }> = {
  clock:      { label: 'C', color: '#00ccff' },
  dynamite:   { label: 'D', color: '#ff4444' },
  forcefield: { label: 'F', color: '#44ff44' },
}

export const CLOCK_FRAMES = 300  // 5초

const DROP_CHANCE = 0.35
const ITEM_TYPES: ItemType[] = ['clock', 'dynamite', 'forcefield']

export function tryDropItem(x: number, y: number): Item | null {
  if (Math.random() > DROP_CHANCE) return null
  const type = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)]
  return { x, y, vy: -3, type }
}

export function updateItem(item: Item): void {
  item.vy += GRAVITY
  item.y  += item.vy
  if (item.y + ITEM_SIZE / 2 >= FLOOR_Y) {
    item.y  = FLOOR_Y - ITEM_SIZE / 2
    item.vy = 0
  }
}

export function isItemExpired(item: Item): boolean {
  return item.y - ITEM_SIZE / 2 > FLOOR_Y + 10
}

export function itemHitsPlayer(
  item: Item,
  px: number, py: number,
  pw: number, ph: number,
): boolean {
  const half = ITEM_SIZE / 2
  return (
    item.x + half > px && item.x - half < px + pw &&
    item.y + half > py && item.y - half < py + ph
  )
}
