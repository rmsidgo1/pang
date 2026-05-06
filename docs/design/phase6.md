# Phase 6 설계 — 점수와 시간이 긴장감을 만든다

## 구현 범위
- 버블 크기별 점수 (Large 200 / Medium 100 / Small 50 / Tiny 10)
- HUD에 실시간 점수 표시
- 60초 제한 시간 카운트다운, 10초 이하 빨간 표시
- 시간 초과 → 라이프 1 감소 + respawnPlayer (버블 유지)
- 스테이지 클리어 시 남은 시간 × 10점 보너스

## 추가 상수 (constants.ts)
- `TIME_LIMIT_SECONDS = 60`
- `TIME_BONUS_PER_SECOND = 10`

## 추가 값 (bubble.ts)
- `BUBBLE_SCORE: Record<BubbleSize, number>` — 크기별 점수

## GameScreen.tsx 변경
- `scoreRef`, `timerRef` ref 추가
- update(): 매 프레임 timer 감소, 0이 되면 시간 초과 처리
- update(): 와이어 버블 명중 시 `scoreRef += BUBBLE_SCORE[size]`
- render(): HUD에 실제 점수·시간 표시
- respawnPlayer(): timer는 유지 (stage 간 지속)
- loadStage()(Phase 7에서 도입): timer 리셋
