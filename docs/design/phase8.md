# Phase 8 설계 — Stage 1-2, 1-3 및 Mission 1 완주

## 스테이지 구성 (stages.ts)
- Stage 1-2: Large×2 (좌·우 벽 근처, 반대 방향)
- Stage 1-3: Large×2 + Medium×1

## GameScreen.tsx 추가
- GameState: 'missionclear' 추가
- Stage 1-3 클리어 → 'missionclear' → "MISSION 1 CLEAR" 오버레이
- "처음부터" 버튼 → resetGame() (Stage 1-1 처음부터)
