import type { BubbleSize } from './bubble'

export type BubbleSpec = { size: BubbleSize; x: number; vxDir: 1 | -1 }

export type StageData = {
  id: number
  bubbles: BubbleSpec[]
  timeLimit: number  // seconds
}

export const MISSION1_STAGES: StageData[] = [
  {
    id: 1,
    bubbles: [
      { size: 'large', x: 100, vxDir: 1 },
    ],
    timeLimit: 60,
  },
  {
    id: 2,
    bubbles: [
      { size: 'large', x: 100, vxDir:  1 },
      { size: 'large', x: 700, vxDir: -1 },
    ],
    timeLimit: 60,
  },
  {
    id: 3,
    bubbles: [
      { size: 'large',  x: 100, vxDir:  1 },
      { size: 'large',  x: 700, vxDir: -1 },
      { size: 'medium', x: 400, vxDir:  1 },
    ],
    timeLimit: 60,
  },
]
