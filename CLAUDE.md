# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 기술 스택

- React 19
- TypeScript ~6.0
- Vite 8
- ESLint 10 (typescript-eslint, react-hooks, react-refresh)

## 주요 명령어

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## 코드 검증 방법

별도의 테스트 프레임워크는 없으며 아래 두 가지로 검증한다.

- 타입 검사: npm run build
- 린트 검사: npm run lint


## TypeScript 규칙

- 미사용 변수/파라미터 금지
- 타입 전용 import는 import type 사용

---

## 기획 문서

게임 설계 문서는 `docs/` 디렉토리에 위치한다.

| 파일 | 내용 |
|------|------|
| `docs/PLAN.md` | Phase별 개발 목표 — 각 Phase는 직접 플레이 가능한 동작하는 SW를 목표로 하며, Phase 완료 시 고객 피드백을 받아 다음 Phase에 반영한다 |
| `docs/PRD.md` | 원작 팡(PANG) 게임 분석 및 전체 게임 개요 |
| `docs/FEATURES/main.md` | 메인 화면 구성 및 상태 전환 흐름 |
| `docs/FEATURES/game_rule.md` | 버블·무기·아이템·점수 등 게임 룰 상세 |
| `docs/FEATURES/mission1.md` | Mission 1 스테이지 구성 및 난이도 설계 |

기능 구현 전 반드시 해당 문서를 확인하고, 설계 변경 시 문서도 함께 업데이트한다.

---

## Phase 설계 문서

각 Phase의 구현 설계는 `docs/design/phase{N}.md` 파일로 관리한다.
Phase 구현을 시작하기 전에 반드시 해당 설계 문서를 먼저 확인한다.

| 파일 | Phase | 내용 |
|------|-------|------|
| `docs/design/phase1.md` | Phase 1 | 메인 화면 — 타이틀, 메뉴(GAME START / HIGH SCORE / GAME EXIT), 키보드 이벤트, 컴포넌트 구조 |
| `docs/design/phase2.md` | Phase 2 | 게임 화면 — Canvas API 기반 게임 루프, 플레이어 좌우 이동, HUD 레이아웃 |
| `docs/design/phase3.md` | Phase 3 | 버블 물리 — 중력·바닥/벽/천장 반사, BubbleSize 타입, Large 버블 1개 동작 |
| `docs/design/phase4.md` | Phase 4 | 와이어 발사·충돌·버블 분열 — Wire 타입, splitBubble, wireHitsBubble 충돌 감지 |
| `docs/design/phase5.md` | Phase 5 | 충돌 판정·라이프·게임오버·클리어 — GameState, AABB vs Circle, 깜빡임 연출, 오버레이 |
| `docs/design/phase6.md` | Phase 6 | 점수(크기별)·제한시간·시간초과 패널티·클리어 보너스 |
| `docs/design/phase7.md` | Phase 7 | 스테이지 시스템 — stages.ts, loadStage, HUD 스테이지 번호 |
| `docs/design/phase8.md` | Phase 8 | Stage 1-2·1-3·MISSION 1 CLEAR 오버레이 |
| `docs/design/phase9.md` | Phase 9 | 아이템 드롭 — Clock·Dynamite·Force Field |
| `docs/design/phase10.md` | Phase 10 | 하이스코어 localStorage 저장·오버레이 점수 표시 |

> 새 Phase 설계 문서가 추가될 때마다 위 테이블에 행을 추가한다.