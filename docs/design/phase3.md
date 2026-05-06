# Phase 3 설계 — 버블이 살아 움직인다

## 1. 목표 요약

게임 화면에 Large 버블 1개가 등장하여 중력의 영향을 받으며 포물선으로 이동한다.
바닥에서 튀어오르고, 좌우 벽에서 반사되며, 천장(HUD 경계)에서도 반사된다.

---

## 2. 물리 모델

### 2-1. 중력과 이동

매 프레임 아래 순서로 버블 상태를 갱신한다.

```
vy += GRAVITY        ← 중력으로 매 프레임 아래 방향 가속
x  += vx             ← 수평 이동 (등속)
y  += vy             ← 수직 이동 (가속)
```

### 2-2. 충돌 반응

| 충돌 대상 | 처리 방식 |
|-----------|-----------|
| 바닥 (`FLOOR_Y`) | y를 바닥에 맞추고, vy를 고정된 반사 속도(bounceVy)로 덮어씀 |
| 천장 (`PLAY_TOP`) | y를 천장에 맞추고, vy를 양수로 반전 |
| 좌 벽 | x를 경계에 맞추고, vx를 양수로 고정 |
| 우 벽 | x를 경계에 맞추고, vx를 음수로 고정 |

**바닥 반사를 탄성(vy 반전)이 아닌 고정값으로 하는 이유:**
원작 PANG에서 버블은 항상 일정한 높이로 튀어오른다.
탄성 반사를 사용하면 에너지 손실 없이 계속 같은 높이를 유지하거나,
수치 오류로 점점 낮아지는 문제가 생긴다.
고정 bounceVy를 사용하면 크기별 튀어오르는 높이를 명확히 제어할 수 있다.

### 2-3. 수치

| 상수 | 값 | 설명 |
|------|----|------|
| `GRAVITY` | `0.3` | 매 프레임 vy에 더해지는 중력 가속도 |

**Large 버블 속성:**

| 항목 | 값 |
|------|----|
| radius | 40px |
| 수평 속도(speed) | 2px/frame |
| 바닥 반사 속도(bounceVy) | -12px/frame (위 방향) |

**모든 크기 속성 (Phase 3에서는 large만 사용, 나머지는 이후 Phase를 위해 미리 정의):**

| 크기 | radius | speed | bounceVy |
|------|--------|-------|----------|
| large  | 40 | 2.0 | -12 |
| medium | 28 | 2.5 |  -9 |
| small  | 18 | 3.0 |  -7 |
| tiny   | 10 | 4.0 |  -5 |

---

## 3. 버블 초기 상태

```
x   = CANVAS_WIDTH / 2   (= 400, 화면 가로 중앙)
y   = FLOOR_Y - radius   (= 540 - 40 = 500, 바닥 위)
vx  = +2.0               (오른쪽 방향으로 출발)
vy  = bounceVy           (= -12, 처음부터 위로 튀어오르는 상태)
```

---

## 4. 파일 설계

### 4-1. 파일 구조

```
src/
├── game/
│   ├── constants.ts    ← GRAVITY 상수 추가
│   ├── player.ts       ← 변경 없음
│   └── bubble.ts       ← 신규: BubbleSize, Bubble, createBubble, updateBubble
└── screens/
    └── GameScreen.tsx  ← bubblesRef 추가, update/render에 버블 처리 추가
```

### 4-2. 각 파일 역할

| 파일 | 변경 내용 |
|------|-----------|
| `game/constants.ts` | `GRAVITY = 0.3` 추가 |
| `game/bubble.ts` | `BubbleSize` 타입, `Bubble` 타입, `BUBBLE_PROPS`, `createBubble()`, `updateBubble()` |
| `screens/GameScreen.tsx` | `bubblesRef` 선언, update/render 함수에 버블 처리 추가 |

---

## 5. bubble.ts 상세 설계

### 타입

```ts
export type BubbleSize = 'large' | 'medium' | 'small' | 'tiny'

export type Bubble = {
  x: number       // 버블 중심 x
  y: number       // 버블 중심 y
  vx: number      // 수평 속도
  vy: number      // 수직 속도
  size: BubbleSize
  radius: number
}
```

### BUBBLE_PROPS (내부 상수, export 불필요)

```ts
type BubbleProp = { radius: number; bounceVy: number; speed: number }

const BUBBLE_PROPS: Record<BubbleSize, BubbleProp> = {
  large:  { radius: 40, bounceVy: -12, speed: 2   },
  medium: { radius: 28, bounceVy:  -9, speed: 2.5 },
  small:  { radius: 18, bounceVy:  -7, speed: 3   },
  tiny:   { radius: 10, bounceVy:  -5, speed: 4   },
}
```

### createBubble(size, x, vxDir)

```ts
// vxDir: 1 = 오른쪽, -1 = 왼쪽
export function createBubble(
  size: BubbleSize,
  x: number,
  vxDir: 1 | -1,
): Bubble
```

- `y`는 `FLOOR_Y - radius`로 바닥 위에서 시작
- `vy`는 `bounceVy`로 처음부터 위로 이동하는 상태
- `vx`는 `speed * vxDir`

### updateBubble(bubble)

```ts
export function updateBubble(bubble: Bubble): void
```

처리 순서:
1. `vy += GRAVITY`
2. `x += vx`, `y += vy`
3. 바닥 충돌: `y + radius >= FLOOR_Y` → y 보정, vy = bounceVy
4. 천장 충돌: `y - radius <= PLAY_TOP` → y 보정, vy = |vy|
5. 좌 벽 충돌: `x - radius <= 0` → x 보정, vx = |vx|
6. 우 벽 충돌: `x + radius >= CANVAS_WIDTH` → x 보정, vx = -|vx|

---

## 6. GameScreen.tsx 변경 상세

### 추가할 ref

```ts
const bubblesRef = useRef<Bubble[]>([
  createBubble('large', CANVAS_WIDTH / 2, 1)
])
```

### update() 함수 변경

```ts
function update() {
  updatePlayer(playerRef.current, keysRef.current)
  bubblesRef.current.forEach(updateBubble)   // ← 추가
}
```

### render() 함수 — 렌더링 순서

버블은 플레이어보다 앞에 그려 플레이어가 버블 뒤에 있는 것처럼 보이지 않도록 한다.

```
1. 배경 (HUD + 게임 영역)
2. 바닥
3. 플레이어          ← 버블 뒤에 그림
4. 버블              ← 플레이어 앞에 그림
5. HUD 구분선 + 텍스트  ← 항상 최상단
```

### 버블 그리기 함수

```ts
function drawBubble(bubble: Bubble) {
  ctx.beginPath()
  ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 215, 0, 0.15)'   // 반투명 노란 채우기
  ctx.fill()
  ctx.strokeStyle = '#FFD700'                  // 황금색 테두리
  ctx.lineWidth = 3
  ctx.stroke()
}
```

---

## 7. 데이터 흐름

```
[GameScreen mount]
  └─ bubblesRef = [Large 버블 1개, 중앙 출발]

[매 프레임 loop()]
  ├─ update()
  │   ├─ updatePlayer(...)
  │   └─ bubblesRef.current.forEach(updateBubble)
  │         ├─ vy += GRAVITY
  │         ├─ x += vx, y += vy
  │         └─ 바닥·천장·벽 충돌 처리
  └─ render()
        ├─ 배경·바닥
        ├─ 플레이어
        ├─ 버블 (arc + fill + stroke)
        └─ HUD
```

---

## 8. Phase 3 범위 외 항목

| 항목 | 예정 Phase |
|------|-----------|
| 버블 분열 (와이어 충돌 시 2개로 나뉨) | Phase 4 |
| 여러 버블 동시 존재 | Phase 4 |
| 플레이어-버블 충돌 감지 | Phase 5 |
| 버블 크기별 다른 색상 구분 | Phase 4 이후 |
