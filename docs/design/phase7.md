# Phase 7 설계 — Stage 1-1 완성 (스테이지 시스템)

## 핵심 결정
- `src/game/stages.ts` 신규: Mission 1의 3개 스테이지 데이터 정의
- `loadStage(index)` 함수로 스테이지 전환 통합
- HUD에 현재 스테이지 번호 표시 (STAGE 1-N)
- Stage 1-1 클리어 → 'cleared' 오버레이 → "다음 스테이지" 버튼 → Stage 1-2 로드

## stages.ts
```ts
type BubbleSpec = { size: BubbleSize; x: number; vxDir: 1 | -1 }
type StageData  = { id: number; bubbles: BubbleSpec[]; timeLimit: number }
```

## GameScreen.tsx 변경
- `currentStageRef = useRef(0)` 추가
- `loadStage(index)` 함수: 플레이어·버블·와이어·타이머·무적 모두 초기화
- `resetGame()` → `loadStage(0)` 호출로 통합
- 스테이지 클리어 시: nextIdx < STAGES.length → `loadStage(nextIdx)`
- 'cleared' 오버레이에 "다음 스테이지" 버튼 추가
