# Phase 10 설계 — 하이스코어 & UI 완성

## 구현 범위
- 게임 오버·미션 클리어 시 localStorage에 최고 점수 저장
- 오버레이에 현재 점수 + 최고 점수 표시
- 메인 화면 HIGH SCORE 메뉴 연동 (HighScoreScreen은 이미 localStorage 읽음)
- 게임 오버 / 미션 클리어 오버레이 UI 점수 정보 추가

## GameScreen.tsx 변경
- `overlayData: { score, best }` React state 추가
- 게임 오버·미션 클리어 시 localStorage 저장 + setOverlayData 호출
- 오버레이 JSX에 점수·최고점 텍스트 추가

## CSS 추가
- `.game-overlay-score`: 점수 표시용 스타일
