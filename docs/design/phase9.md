# Phase 9 설계 — 아이템 시스템

## 구현 아이템 (3종)
| 아이템 | 표시 | 효과 |
|--------|------|------|
| Clock | C (하늘색) | 5초간 버블 완전 정지 (파란 색상) |
| Dynamite | D (빨간색) | 모든 버블을 현재 위치에서 Tiny로 즉시 교체 |
| Force Field | F (초록색) | 다음 버블 충돌 1회 무효화, 플레이어 주변 초록 원 표시 |

## 미구현 (추후)
- Double Wire, Power Wire, Vulcan: 와이어 시스템 구조 변경 필요
- Hourglass: 속도 감소 효과 (구현 가능하나 생략)

## item.ts (신규)
- `Item` 타입: x, y, vy, type
- `tryDropItem(x, y)`: 35% 확률로 랜덤 아이템 생성 (초기 위쪽 속도로 팝업)
- `updateItem`, `isItemExpired`, `itemHitsPlayer`

## GameScreen.tsx 추가
- `itemsRef`, `clockTimerRef`, `hasShieldRef`
- 와이어 버블 명중 후 tryDropItem 호출
- update(): 아이템 물리·플레이어 충돌·효과 적용
- update(): clockTimer > 0이면 updateBubble 스킵 (버블 정지)
- render(): 아이템 사각형 + 레이블, 버블 파란색(정지 중), 방패 아우라
