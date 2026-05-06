# Phase 2 설계 — 플레이어가 무대에 등장한다

## 1. 목표 요약

GAME START를 선택하면 게임 화면이 열리고, 바닥 위에 플레이어 캐릭터가 표시된다.
`←` `→` 방향키로 좌우 이동이 가능하며, 화면 경계에서 이동이 멈춘다.
상단에는 HUD(라이프·점수·시간) 영역이 자리만 잡혀 있다.

---

## 2. 기술 방향 결정: Canvas API 채택

Phase 3부터 버블의 물리 이동, 충돌 감지, 게임 루프 등이 필요하므로
**처음부터 Canvas API 기반**으로 구조를 잡는다.
DOM/CSS 방식으로 구현 후 나중에 전환하면 구조 전체를 갈아야 하기 때문이다.

| 방식 | 장점 | 단점 |
|------|------|------|
| Canvas API | 물리·충돌·게임 루프에 적합, 추후 확장 용이 | React 상태와 분리해서 관리 필요 |
| DOM + CSS | React 패턴 그대로 사용 가능 | 버블 물리·충돌 구현이 복잡해짐 |

→ **Canvas API 채택**

---

## 3. 화면 설계

### 3-1. 전체 레이아웃

```
┌─────────────────────────────────────────────────────┐
│  ♥ ♥ ♥       SCORE  000000        TIME  60         │  ← HUD (60px 고정)
├─────────────────────────────────────────────────────┤
│                                                     │
│                                                     │
│                                                     │
│                                                     │
│                    [플레이어]                        │
│█████████████████████████████████████████████████████│  ← 바닥 (20px)
└─────────────────────────────────────────────────────┘
```

### 3-2. 치수

| 항목 | 값 |
|------|-----|
| 캔버스 전체 너비 | 800px |
| 캔버스 전체 높이 | 560px |
| HUD 높이 | 60px |
| 게임 플레이 영역 높이 | 500px (HUD 아래 전체) |
| 바닥 두께 | 20px |
| 플레이어 폭 | 30px |
| 플레이어 높이 | 40px |
| 플레이어 이동 속도 | 4px / 프레임 |

### 3-3. 플레이어 초기 위치

```
x = (800 - 30) / 2 = 385   ← 가로 중앙
y = 560 - 60(HUD) - 20(바닥) - 40(플레이어) = 440   ← 바닥 위
```

---

## 4. 게임 루프 설계

React의 상태 업데이트(setState)는 비동기이며 매 프레임 렌더링에 부적합하다.
Canvas 렌더링에 필요한 값은 모두 `useRef`로 관리하고,
`requestAnimationFrame`으로 매 프레임 update → render를 순서대로 실행한다.

```
requestAnimationFrame
  │
  ├─ update()   ← 키 입력 확인 → 플레이어 x 위치 갱신 → 경계 클램프
  │
  └─ render()   ← ctx 초기화 → 배경 → 바닥 → HUD → 플레이어 순으로 그리기
```

---

## 5. 키 입력 설계

`keydown` / `keyup` 이벤트로 현재 눌린 키를 `Set<string>`에 보관한다.
게임 루프의 `update()`에서 매 프레임 Set을 확인해 이동 여부를 결정한다.

```
keydown  →  keys.add(e.key)
keyup    →  keys.delete(e.key)

update():
  if keys.has('ArrowLeft')  → player.x -= PLAYER_SPEED
  if keys.has('ArrowRight') → player.x += PLAYER_SPEED
  player.x = clamp(player.x, 0, CANVAS_WIDTH - PLAYER_WIDTH)
```

`keydown` 이벤트만 사용하면 키를 누르고 있을 때 OS 반복 딜레이가 발생해 이동이 끊긴다.
Set 방식은 이 문제를 해결한다.

### Esc 처리

`keydown`에서 `Escape` 키를 별도로 감지하여 `onBack()` 호출 → 메인 화면 복귀.

---

## 6. 컴포넌트 및 파일 설계

### 6-1. 파일 구조

```
src/
├── App.tsx                        ← 'game' screen → GameScreen으로 전환 (기존 플레이스홀더 제거)
├── screens/
│   └── GameScreen.tsx             ← Canvas ref, 게임 루프, 키 이벤트
└── game/
    ├── constants.ts               ← 캔버스 크기, 속도 등 상수
    └── player.ts                  ← 플레이어 타입 정의 및 update 함수
```

### 6-2. 각 파일 역할

| 파일 | 역할 |
|------|------|
| `game/constants.ts` | `CANVAS_WIDTH`, `CANVAS_HEIGHT`, `HUD_HEIGHT`, `FLOOR_HEIGHT`, `PLAYER_SPEED` 등 숫자 상수 |
| `game/player.ts` | `Player` 타입, `createPlayer()`, `updatePlayer(player, keys)` 함수 |
| `screens/GameScreen.tsx` | Canvas ref 보유, `useEffect`에서 게임 루프·이벤트 등록/해제, Canvas 엘리먼트 렌더링 |
| `App.tsx` | `screen === 'game'`일 때 `<GameScreen onBack={handleBack} />` 렌더링 |

---

## 7. 각 파일 상세 설계

### game/constants.ts

```ts
export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 560
export const HUD_HEIGHT = 60
export const FLOOR_HEIGHT = 20
export const FLOOR_Y = CANVAS_HEIGHT - FLOOR_HEIGHT        // 540
export const PLAY_TOP = HUD_HEIGHT                         // 60

export const PLAYER_WIDTH = 30
export const PLAYER_HEIGHT = 40
export const PLAYER_SPEED = 4
export const PLAYER_START_X = (CANVAS_WIDTH - PLAYER_WIDTH) / 2
export const PLAYER_Y = FLOOR_Y - PLAYER_HEIGHT            // 500
```

### game/player.ts

```ts
export type Player = {
  x: number
  y: number
}

export function createPlayer(): Player { ... }

export function updatePlayer(player: Player, keys: Set<string>): void {
  // ArrowLeft / ArrowRight 처리
  // x 경계 클램프
}
```

### screens/GameScreen.tsx

```ts
interface Props {
  onBack: () => void
}
```

내부에서:
- `canvasRef = useRef<HTMLCanvasElement>(null)`
- `playerRef = useRef<Player>(createPlayer())`
- `keysRef = useRef<Set<string>>(new Set())`
- `useEffect`에서 게임 루프 시작 및 이벤트 등록, cleanup에서 해제

---

## 8. 렌더링 순서 (render 함수)

매 프레임 아래 순서로 Canvas를 다시 그린다.

```
1. ctx.clearRect(전체)          ← 이전 프레임 지우기
2. 배경 채우기 (#1a1a2e)        ← 게임 플레이 영역
3. 바닥 그리기 (#555, 사각형)
4. HUD 영역 그리기
   ├─ 구분선 (HUD 하단)
   ├─ ♥ ♥ ♥ (흰색 텍스트)
   ├─ SCORE 000000 (중앙)
   └─ TIME 60 (우측)
5. 플레이어 그리기 (흰색 사각형)
```

---

## 9. 스타일

Canvas는 CSS로 중앙 정렬한다. Canvas 자체의 배경은 없고, 게임 화면 전체를 감싸는 `div`를 검은 배경으로 처리한다.

| 요소 | 색상 |
|------|------|
| 페이지 배경 | `#000` |
| 게임 플레이 영역 배경 | `#1a1a2e` (진한 남색) |
| 바닥 | `#888` |
| HUD 구분선 | `#444` |
| HUD 텍스트 | `#fff` |
| 플레이어 | `#fff` (사각형) |

---

## 10. 데이터 흐름

```
[App] screen === 'game'
  └─ <GameScreen onBack={handleBack} />

[GameScreen mount]
  ├─ Canvas ref 획득
  ├─ keydown → keysRef에 키 추가, Esc → onBack()
  ├─ keyup   → keysRef에서 키 제거
  └─ requestAnimationFrame 시작
       │
       ├─ updatePlayer(playerRef.current, keysRef.current)
       │     └─ x 좌표 갱신 + 경계 클램프
       └─ render(ctx, playerRef.current)
             └─ 배경 → 바닥 → HUD → 플레이어 순으로 그리기

[GameScreen unmount]
  ├─ cancelAnimationFrame
  └─ 이벤트 리스너 해제
```

---

## 11. Phase 2 범위 외 항목

| 항목 | 예정 Phase |
|------|-----------|
| 버블 등장 및 물리 동작 | Phase 3 |
| 라이프·점수·시간 실제 값 연동 | Phase 5, 6 |
| 사다리 이동 | Phase 8 (Stage 1-2 지형) |
| 배경 이미지 (후지산) | Phase 7 이후 |
