# Phase 1 설계 — 메인 화면

## 1. 목표 요약

브라우저를 열면 PANG 타이틀과 3개의 메뉴(GAME START / HIGH SCORE / GAME EXIT)가 표시되고,
키보드로 메뉴를 이동·선택할 수 있는 진입 화면을 구현한다.

---

## 2. 화면 설계

### 2-1. 메인 화면 레이아웃

```
┌──────────────────────────────────────────┐
│                                          │
│                                          │
│                  PANG                    │  ← 타이틀 (화면 상단 1/3)
│                                          │
│                                          │
│             ▶  GAME START                │  ← 선택된 항목 (▶ 표시)
│                HIGH SCORE                │
│                GAME EXIT                 │
│                                          │
│                                          │
│          ↑ ↓  이동    Enter  선택        │  ← 하단 조작 안내
└──────────────────────────────────────────┘
```

### 2-2. 하이스코어 화면 레이아웃

```
┌──────────────────────────────────────────┐
│                                          │
│              HIGH SCORE                  │
│                                          │
│               000000                     │  ← 저장된 최고 점수
│                                          │
│                                          │
│             Esc  돌아가기                │
└──────────────────────────────────────────┘
```

### 2-3. GAME EXIT 선택 시

별도 화면 전환 없이 메인 화면 위에 오버레이로 안내 문구를 표시한다.

```
┌──────────────────────────────────────────┐
│                                          │
│   ┌──────────────────────────────────┐   │
│   │  브라우저 탭을 닫아 종료하세요.  │   │
│   │                                  │   │
│   │          [ 확인 ]                │   │
│   └──────────────────────────────────┘   │
│                                          │
└──────────────────────────────────────────┘
```

---

## 3. 컴포넌트 설계

### 3-1. 컴포넌트 트리

```
App
├── MainScreen          ← 메인 화면 전체
│   ├── Title           ← "PANG" 타이틀 텍스트
│   ├── MenuList        ← 메뉴 목록 컨테이너
│   │   └── MenuItem    ← 개별 메뉴 항목 (selected 여부 prop)
│   ├── Controls        ← 하단 조작 안내 텍스트
│   └── ExitOverlay     ← GAME EXIT 선택 시 오버레이
└── HighScoreScreen     ← 하이스코어 화면
```

### 3-2. 각 컴포넌트 역할

| 컴포넌트 | 역할 |
|----------|------|
| `App` | 현재 화면 상태(`screen`)를 관리하고 화면 전환을 담당 |
| `MainScreen` | 메뉴 선택 인덱스 상태 관리, 키보드 이벤트 처리 |
| `Title` | "PANG" 텍스트 표시, 스타일만 담당 |
| `MenuItem` | 메뉴 텍스트 + 선택 시 `▶` 표시, `selected` prop으로 스타일 분기 |
| `Controls` | 조작 안내 문구 표시, 정적 컴포넌트 |
| `ExitOverlay` | 종료 안내 모달, `onClose` prop으로 닫기 |
| `HighScoreScreen` | 저장된 최고 점수 읽어서 표시, `Esc`로 메인 복귀 |

---

## 4. 상태 설계

### 4-1. App 수준 상태

```ts
type Screen = 'main' | 'highscore' | 'game'

// App.tsx
const [screen, setScreen] = useState<Screen>('main')
```

Phase 1에서 `'game'`은 "준비 중" 안내 화면으로 대체한다.

### 4-2. MainScreen 수준 상태

```ts
const MENU_ITEMS = ['GAME START', 'HIGH SCORE', 'GAME EXIT'] as const

const [selectedIndex, setSelectedIndex] = useState(0)
const [showExitOverlay, setShowExitOverlay] = useState(false)
```

---

## 5. 키보드 이벤트 처리

`MainScreen`에서 `useEffect`로 `keydown` 이벤트를 등록한다.

```
ArrowUp   → selectedIndex = (selectedIndex - 1 + 3) % 3  (순환)
ArrowDown → selectedIndex = (selectedIndex + 1) % 3       (순환)
Enter     → 현재 selectedIndex에 따라 분기
            0: GAME START  → setScreen('game')
            1: HIGH SCORE  → setScreen('highscore')
            2: GAME EXIT   → setShowExitOverlay(true)
```

`HighScoreScreen`에서는 `Escape` 키를 누르면 `setScreen('main')`을 호출한다.

---

## 6. 파일 구조

```
src/
├── App.tsx                          ← screen 상태 관리 및 화면 전환
├── App.css
├── components/
│   └── MainScreen/
│       ├── MainScreen.tsx
│       ├── MainScreen.css
│       ├── MenuItem.tsx             ← selected prop 받는 단순 컴포넌트
│       ├── ExitOverlay.tsx
│       └── Controls.tsx
└── screens/
    └── HighScoreScreen.tsx          ← localStorage에서 점수 읽기
```

---

## 7. 데이터 흐름

```
[keydown: ArrowUp/Down]
      │
      ▼
MainScreen: selectedIndex 업데이트
      │
      ▼
MenuItem: selected prop 변경 → ▶ 표시 및 색상 변경

[keydown: Enter]
      │
      ├─ index 0 → App: setScreen('game')
      ├─ index 1 → App: setScreen('highscore')
      └─ index 2 → MainScreen: setShowExitOverlay(true)

[HighScoreScreen: Escape]
      │
      ▼
App: setScreen('main')
```

---

## 8. 스타일 방향

| 요소 | 스타일 |
|------|--------|
| 전체 배경 | 검은색 (`#000`) |
| 타이틀 "PANG" | 흰색, 대형 폰트 (4~6rem), 굵게 |
| 메뉴 기본 | 회색 (`#aaa`), 1.5rem |
| 메뉴 선택 | 흰색 (`#fff`), `▶` 아이콘 좌측 표시 |
| 조작 안내 | 어두운 회색 (`#555`), 소형 폰트 |
| 오버레이 배경 | 반투명 검은색 (`rgba(0,0,0,0.7)`) |

CSS는 각 컴포넌트별 `.css` 파일로 분리한다. CSS 모듈은 사용하지 않고 클래스명 충돌을 컴포넌트 prefix로 관리한다 (예: `.main-screen-title`, `.menu-item`).

---

## 9. Phase 1 범위 외 항목

아래 항목은 이후 Phase에서 구현한다.

| 항목 | 예정 Phase |
|------|-----------|
| 실제 게임 화면 | Phase 2 |
| 하이스코어 실제 저장·갱신 | Phase 10 |
| 화면 전환 애니메이션 | Phase 10 |
| 배경 음악 / 효과음 | 미정 |
