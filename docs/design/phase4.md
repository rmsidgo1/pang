# Phase 4 설계 — 와이어를 쏴서 버블을 터뜨린다

## 1. 목표 요약

스페이스바로 와이어를 위로 발사한다.
와이어가 버블에 닿으면 버블이 두 개로 분열하고, Tiny 버블은 소멸한다.
와이어가 천장에 닿거나 버블을 맞히면 사라지며, 와이어가 남아 있는 동안 재발사는 불가하다.

---

## 2. 와이어(Wire) 동작 모델

### 2-1. 형태

와이어는 플레이어 중앙 x에서 수직으로 위를 향해 뻗는 선분이다.

```
       ↑ wire.top  (매 프레임 WIRE_SPEED만큼 위로 이동)
       │
       │  와이어 (수직 선분)
       │
wire.bottom  (발사 시 플레이어 y에 고정)
```

- 발사 후 `top`은 매 프레임 위로 이동, `bottom`은 고정
- `x`는 발사 시 플레이어 중앙 x에 고정 (이후 플레이어가 이동해도 와이어 x는 변하지 않음)

### 2-2. 소멸 조건

| 조건 | 처리 |
|------|------|
| `wire.top <= PLAY_TOP` (천장 도달) | 와이어 제거 |
| 버블과 충돌 | 와이어 제거 + 버블 분열 |

### 2-3. 수치

| 상수 | 값 | 설명 |
|------|----|------|
| `WIRE_SPEED` | `10` | 매 프레임 top이 올라가는 픽셀 수 |
| `WIRE_WIDTH` | `3` | 렌더링 선 두께 (px) |

---

## 3. 버블 분열 모델

### 3-1. 분열 규칙

| 피격 크기 | 결과 |
|-----------|------|
| Large | Medium × 2 생성 |
| Medium | Small × 2 생성 |
| Small | Tiny × 2 생성 |
| Tiny | 소멸 (배열에서 제거) |

### 3-2. 분열 후 자식 버블 초기 상태

- x: 부모 버블의 x (같은 위치에서 출발)
- **y: 부모 버블의 y** (공중에서 분열하므로 바닥 위가 아닌 현재 위치)
- vx: 왼쪽 자식 `-speed`, 오른쪽 자식 `+speed`
- vy: 해당 크기의 `bounceVy` (위로 튀어오르는 상태)

### 3-3. createBubble 수정 — y 파라미터 옵션 추가

Phase 3의 `createBubble(size, x, vxDir)`는 y를 항상 바닥 위로 설정했다.
분열 시에는 공중 위치에서 생성해야 하므로 선택적 y 파라미터를 추가한다.

```ts
// 변경 전
export function createBubble(size, x, vxDir): Bubble

// 변경 후
export function createBubble(size, x, vxDir, y?: number): Bubble
// y 미전달 시 → FLOOR_Y - radius (기존 동작 유지)
// y 전달 시   → 전달된 y 사용 (분열 시 공중 위치)
```

이 변경은 Phase 3의 `createBubble('large', CANVAS_WIDTH / 2, 1)` 호출에 영향을 주지 않는다.

---

## 4. 파일 설계

### 4-1. 파일 구조

```
src/
├── game/
│   ├── constants.ts    ← WIRE_SPEED, WIRE_WIDTH 추가
│   ├── bubble.ts       ← createBubble에 y? 옵션 추가, splitBubble() 추가
│   └── wire.ts         ← 신규: Wire 타입, createWire, updateWire, isWireOffScreen
└── screens/
    └── GameScreen.tsx  ← wireRef, Space 키, wireHitsBubble, 충돌 처리, 와이어 렌더
```

### 4-2. 각 파일 역할

| 파일 | 변경 내용 |
|------|-----------|
| `game/constants.ts` | `WIRE_SPEED = 10`, `WIRE_WIDTH = 3` 추가 |
| `game/bubble.ts` | `createBubble` y 파라미터 옵션화, `splitBubble()` 추가 |
| `game/wire.ts` | `Wire` 타입, `createWire`, `updateWire`, `isWireOffScreen` (신규) |
| `screens/GameScreen.tsx` | wireRef 추가, Space 키 처리, 충돌 감지, 와이어 렌더링 |

**와이어-버블 충돌 함수 `wireHitsBubble`은 wire.ts나 bubble.ts가 아닌 GameScreen.tsx 내부 로컬 함수로 둔다.**
이유: Wire와 Bubble 두 모듈을 모두 알아야 하는데, 어느 한 쪽 파일에 두면 불필요한 의존성이 생긴다.
GameScreen이 이미 둘 다 알고 있으므로 거기서 처리하는 것이 자연스럽다.

---

## 5. wire.ts 상세 설계

```ts
import { PLAY_TOP, PLAYER_WIDTH, WIRE_SPEED } from './constants'
import type { Player } from './player'

export type Wire = {
  x: number       // 발사 위치 x (고정)
  top: number     // 와이어 위 끝 y (매 프레임 위로 이동)
  bottom: number  // 와이어 아래 끝 y (고정)
}

// 플레이어 중앙 x, 플레이어 상단 y에서 와이어 생성
export function createWire(player: Player): Wire {
  return {
    x: player.x + PLAYER_WIDTH / 2,
    top: player.y,
    bottom: player.y,
  }
}

// 매 프레임 top을 위로 이동
export function updateWire(wire: Wire): void {
  wire.top -= WIRE_SPEED
}

// 천장 도달 여부
export function isWireOffScreen(wire: Wire): boolean {
  return wire.top <= PLAY_TOP
}
```

---

## 6. bubble.ts 변경 상세

### createBubble 수정

```ts
export function createBubble(
  size: BubbleSize,
  x: number,
  vxDir: 1 | -1,
  y?: number,       // ← 추가: 미전달 시 바닥 위, 전달 시 해당 y
): Bubble {
  const props = BUBBLE_PROPS[size]
  return {
    x,
    y: y ?? FLOOR_Y - props.radius,
    vx: props.speed * vxDir,
    vy: props.bounceVy,
    size,
    radius: props.radius,
  }
}
```

### splitBubble 추가

```ts
const NEXT_SIZE: Record<BubbleSize, BubbleSize | null> = {
  large: 'medium',
  medium: 'small',
  small: 'tiny',
  tiny: null,
}

// 버블 분열: Tiny면 빈 배열 반환 (소멸), 나머지는 자식 버블 2개 반환
export function splitBubble(bubble: Bubble): Bubble[] {
  const nextSize = NEXT_SIZE[bubble.size]
  if (nextSize === null) return []
  return [
    createBubble(nextSize, bubble.x, -1, bubble.y),
    createBubble(nextSize, bubble.x,  1, bubble.y),
  ]
}
```

---

## 7. GameScreen.tsx 변경 상세

### 추가할 ref

```ts
const wireRef = useRef<Wire | null>(null)
```

### Space 키 처리 (handleKeyDown 수정)

```ts
// 기존 preventDefault 목록에 ' ' 추가
if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
  e.preventDefault()
}

// 와이어 발사: 와이어 없을 때만
if (e.key === ' ' && wireRef.current === null) {
  wireRef.current = createWire(playerRef.current)
}
```

### wireHitsBubble (로컬 헬퍼)

```ts
function wireHitsBubble(wire: Wire, bubble: Bubble): boolean {
  // 1. 와이어 x가 버블의 수평 범위 안에 있는가
  if (Math.abs(wire.x - bubble.x) > bubble.radius) return false
  // 2. 와이어 수직 범위가 버블의 수직 범위와 겹치는가
  return wire.top <= bubble.y + bubble.radius &&
         wire.bottom >= bubble.y - bubble.radius
}
```

### update() 수정

```ts
function update() {
  updatePlayer(playerRef.current, keysRef.current)

  // 와이어 업데이트
  const wire = wireRef.current
  if (wire !== null) {
    updateWire(wire)

    if (isWireOffScreen(wire)) {
      // 천장 도달 → 와이어 제거
      wireRef.current = null
    } else {
      // 버블-와이어 충돌 검사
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
```

### render() 수정 — 와이어 그리기 추가

렌더 순서: 배경 → 바닥 → 플레이어 → **와이어** → 버블 → HUD

```ts
// 와이어 (플레이어와 버블 사이 레이어)
if (wireRef.current !== null) {
  const wire = wireRef.current
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = WIRE_WIDTH
  ctx.beginPath()
  ctx.moveTo(wire.x, wire.bottom)
  ctx.lineTo(wire.x, wire.top)
  ctx.stroke()
}
```

---

## 8. 데이터 흐름

```
[Space 키 입력]
  └─ wireRef.current === null → wireRef.current = createWire(player)

[매 프레임 update()]
  ├─ updatePlayer(...)
  ├─ wire 존재 시
  │   ├─ updateWire(wire)  → wire.top -= WIRE_SPEED
  │   ├─ isWireOffScreen?  → wireRef = null
  │   └─ 버블 충돌 검사
  │         충돌 시 → splitBubble(hit) → bubblesRef 갱신, wireRef = null
  └─ forEach(updateBubble)

[매 프레임 render()]
  ├─ 배경·바닥
  ├─ 플레이어
  ├─ 와이어 (있을 때만)
  ├─ 버블들
  └─ HUD
```

---

## 9. Phase 4 범위 외 항목

| 항목 | 예정 Phase |
|------|-----------|
| 플레이어-버블 충돌 (피격) | Phase 5 |
| 스테이지 클리어 판정 (버블 전부 소멸) | Phase 5 |
| 점수 증가 (버블 파괴 시) | Phase 6 |
| 아이템 드롭 | Phase 9 |
