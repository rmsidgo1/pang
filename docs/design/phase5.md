# Phase 5 설계 — 맞으면 죽고, 다 없애면 이긴다

## 1. 목표 요약

플레이어가 버블에 닿으면 깜빡임 연출 후 스테이지를 재시작한다.
라이프가 0이 되면 게임 오버 화면을 표시하고, 버블을 모두 없애면 스테이지 클리어 화면을 표시한다.

---

## 2. 게임 상태 (GameState)

Phase 5부터 게임 루프가 여러 상태를 가진다.

```
playing  → 정상 플레이 중
hit      → 버블에 피격됨 (깜빡임 연출 중)
cleared  → 모든 버블 소멸 (스테이지 클리어)
gameover → 라이프 0
```

상태 전환 흐름:

```
playing ─→ (버블 충돌, 라이프 남음)  ─→ hit     ─→ (타이머 만료) ─→ playing (스테이지 리셋)
playing ─→ (버블 충돌, 라이프 = 0)  ─→ gameover
playing ─→ (버블 전부 소멸)          ─→ cleared
```

---

## 3. 상태별 update() 동작

| 상태 | 업데이트 내용 |
|------|--------------|
| `gameover` / `cleared` | 아무것도 실행하지 않음 (오버레이 표시 대기) |
| `hit` | 타이머만 감소, 버블은 계속 이동, 플레이어 조작·와이어 불가. 타이머 만료 → 스테이지 리셋 |
| `playing` | 기존 전체 로직 + 플레이어-버블 충돌 감지 + 클리어 판정 |

---

## 4. 피격 연출 (깜빡임)

피격 후 `HIT_DURATION` 프레임 동안 플레이어를 8프레임 주기로 보이게/숨기기를 반복한다.

```
hitTimerRef: HIT_DURATION → 0 (매 프레임 -1)

render():
  showPlayer = hitTimerRef > 0
             ? Math.floor(hitTimerRef / 8) % 2 === 0
             : true
```

`HIT_DURATION = 120` (60fps 기준 약 2초)

---

## 5. 충돌 감지 — 플레이어(사각형) vs 버블(원)

플레이어는 사각형, 버블은 원이므로 **AABB vs Circle** 방식을 사용한다.
사각형에서 원의 중심과 가장 가까운 점을 구한 뒤 거리가 반지름 이하면 충돌이다.

```ts
function playerHitsBubble(player: Player, bubble: Bubble): boolean {
  const closestX = Math.max(player.x, Math.min(bubble.x, player.x + PLAYER_WIDTH))
  const closestY = Math.max(player.y, Math.min(bubble.y, player.y + PLAYER_HEIGHT))
  const dx = bubble.x - closestX
  const dy = bubble.y - closestY
  return dx * dx + dy * dy < bubble.radius * bubble.radius
}
```

`playerHitsBubble`은 GameScreen.tsx 내부 로컬 함수로 둔다.

---

## 6. 리셋 함수 설계

### resetStage()

```
플레이어 위치 초기화
버블 초기화 (Large 1개, 중앙)
와이어 제거
입력 키 초기화 (keysRef.clear)
gameState = 'playing'
hitTimer = 0
overlay = null  ← React state
```

### resetGame()

```
lives = INITIAL_LIVES
resetStage() 호출
```

### 함수 노출 방법

`resetStage`·`resetGame`은 두 곳에서 필요하다.
- 게임 루프(useEffect 내부) — 타이머 만료, 버튼 없이 자동 리셋 시
- JSX 버튼의 onClick

`useEffect` 내부에서 두 함수를 정의하고, **ref에 저장해서 JSX가 참조하는 방식**을 사용한다.
이 패턴은 클로저와 React state setter를 함께 활용하면서 `useEffect` deps를 단순하게 유지한다.

```ts
const resetStageRef = useRef<() => void>(() => {})
const resetGameRef  = useRef<() => void>(() => {})

// JSX
<button onClick={() => resetStageRef.current()}>다시 하기</button>
<button onClick={() => resetGameRef.current()}>다시 시작</button>
```

---

## 7. 파일 설계

### 7-1. 파일 구조

```
src/
├── game/
│   └── constants.ts    ← INITIAL_LIVES, HIT_DURATION 추가
└── screens/
    ├── GameScreen.tsx  ← GameState 타입, 상태 refs, 충돌 감지, 오버레이 JSX
    └── GameScreen.css  ← .game-screen에 position: relative 추가, 오버레이 스타일
```

### 7-2. 각 파일 변경 내용

| 파일 | 변경 내용 |
|------|-----------|
| `game/constants.ts` | `INITIAL_LIVES = 3`, `HIT_DURATION = 120` 추가 |
| `screens/GameScreen.tsx` | GameState 타입, 상태 refs 추가, update/render 재구성, 오버레이 JSX |
| `screens/GameScreen.css` | `.game-screen`에 `position: relative`, 오버레이 스타일 추가 |

---

## 8. constants.ts 추가 상수

```ts
export const INITIAL_LIVES       = 3
export const HIT_DURATION        = 120  // 피격 후 깜빡임 지속 프레임 (~2초)
export const INVINCIBLE_DURATION = 90   // 스테이지 시작·재시작 후 무적 프레임 (~1.5초)
export const BUBBLE_STAGE1_X     = 100  // Stage 1-1 버블 초기 x (좌측 벽 근처)
```

**버블 초기 위치를 중앙(CANVAS_WIDTH/2)에서 좌측(100)으로 변경하는 이유:**
플레이어 초기 위치(x ≈ 385)와 버블(x=400, radius=40)이 완전히 겹쳐
스테이지 시작 즉시 충돌이 발생하는 문제를 방지한다.

---

## 9. GameScreen.tsx 변경 상세

### 추가할 React state

```ts
const [overlay, setOverlay] = useState<'gameover' | 'cleared' | null>(null)
```

### 추가할 refs

```ts
const livesRef          = useRef(INITIAL_LIVES)
const gameStateRef      = useRef<GameState>('playing')
const hitTimerRef       = useRef(0)
const invincibleRef     = useRef(INVINCIBLE_DURATION)  // 스테이지 시작 시 무적
const respawnPlayerRef  = useRef<() => void>(() => {}) // 피격 후 플레이어만 재등장
const resetStageRef     = useRef<() => void>(() => {}) // 스테이지 전체 초기화 (게임오버/클리어 재시작)
const resetGameRef      = useRef<() => void>(() => {})
```

### useEffect 내부 — 함수 정의 및 ref 등록

두 가지 리셋 함수를 명확히 분리한다.

```ts
// 피격 후 플레이어만 초기 위치로 재등장 (버블은 그대로 유지)
function respawnPlayer() {
  playerRef.current     = createPlayer()
  wireRef.current       = null
  keysRef.current.clear()
  gameStateRef.current  = 'playing'
  hitTimerRef.current   = 0
  invincibleRef.current = INVINCIBLE_DURATION
  // bubblesRef는 건드리지 않음
}

// 스테이지 전체 초기화 (게임오버 재시작, 스테이지 클리어 후 다시 하기)
function resetStage() {
  playerRef.current     = createPlayer()
  bubblesRef.current    = [createBubble('large', BUBBLE_STAGE1_X, 1)]
  wireRef.current       = null
  keysRef.current.clear()
  gameStateRef.current  = 'playing'
  hitTimerRef.current   = 0
  invincibleRef.current = INVINCIBLE_DURATION
  setOverlay(null)
}

function resetGame() {
  livesRef.current = INITIAL_LIVES
  resetStage()
}

respawnPlayerRef.current = respawnPlayer
resetStageRef.current    = resetStage
resetGameRef.current     = resetGame
```

### update() 재구성

```ts
function update() {
  const state = gameStateRef.current

  // 오버레이 표시 중 — 게임 루프 중단
  if (state === 'gameover' || state === 'cleared') return

  // 피격 연출 중 — 버블은 계속 움직이고, 타이머 만료 시 플레이어만 재등장
  if (state === 'hit') {
    hitTimerRef.current -= 1
    bubblesRef.current.forEach(updateBubble)
    if (hitTimerRef.current <= 0) respawnPlayerRef.current()
    return
  }

  // ── playing ──
  updatePlayer(playerRef.current, keysRef.current)

  // 무적 타이머 감소
  if (invincibleRef.current > 0) invincibleRef.current -= 1

  // 와이어 처리 (Phase 4 기존 로직)
  ...

  bubblesRef.current.forEach(updateBubble)

  // 플레이어-버블 충돌 감지 (무적 시간 중에는 스킵)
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

  // 스테이지 클리어 판정
  if (bubblesRef.current.length === 0) {
    gameStateRef.current = 'cleared'
    setOverlay('cleared')
  }
}
```

### render() — 플레이어 깜빡임 처리

hit 상태와 invincible 상태 모두 깜빡임을 적용하되, 주기를 다르게 한다.

```ts
// hit 상태: 8프레임 주기 / invincible 상태: 4프레임 주기
const state = gameStateRef.current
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
```

### render() — HUD 라이프 실제값 표시

```ts
const hearts = '♥ '.repeat(livesRef.current).trimEnd()
ctx.fillText(hearts, 20, hudMidY)
```

### JSX — 오버레이

```tsx
<div className="game-screen">
  <canvas ... />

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
```

---

## 10. GameScreen.css 변경 상세

```css
/* position: relative 추가 — 오버레이의 기준점 */
.game-screen {
  position: relative;
  ...
}

/* 오버레이 공통 */
.game-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.75);
  gap: 1.5rem;
}

.game-overlay-title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
  letter-spacing: 0.2em;
}

/* 오버레이 버튼 */
.game-overlay button {
  background: none;
  border: 1px solid #555;
  color: #aaa;
  padding: 0.5rem 2rem;
  font-size: 1rem;
  font-family: inherit;
  cursor: pointer;
}

.game-overlay button:hover {
  border-color: #fff;
  color: #fff;
}
```

---

## 11. 데이터 흐름

```
[playing 상태, 매 프레임]
  update()
  ├─ updatePlayer + 와이어 처리 + updateBubble (Phase 4 기존)
  ├─ playerHitsBubble?
  │   ├─ lives > 1 → gameState = 'hit', hitTimer = 120
  │   └─ lives = 0 → gameState = 'gameover', setOverlay('gameover')
  └─ bubbles.length === 0 → gameState = 'cleared', setOverlay('cleared')

[hit 상태, 매 프레임]
  hitTimer -= 1
  ├─ timer > 0 → 버블만 이동, 플레이어 깜빡임 렌더
  └─ timer = 0 → resetStage() → gameState = 'playing', overlay = null

[게임 오버 오버레이]
  "다시 시작" 클릭 → resetGame() → lives = 3, resetStage()
  "메인으로" 클릭  → onBack()

[스테이지 클리어 오버레이]
  "다시 하기" 클릭 → resetStage()
```

---

## 12. Phase 5 범위 외 항목

| 항목 | 예정 Phase |
|------|-----------|
| 점수 증가 (버블 파괴 시) | Phase 6 |
| 제한 시간 카운트다운 | Phase 6 |
| 스테이지 전환 (1-1 → 1-2 → 1-3) | Phase 7, 8 |
| 클리어 후 자동 전환 연출 | Phase 7 |
