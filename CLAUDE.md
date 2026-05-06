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
| `docs/PRD.md` | 원작 팡(PANG) 게임 분석 및 전체 게임 개요 |
| `docs/FEATURES/main.md` | 메인 화면 구성 및 상태 전환 흐름 |
| `docs/FEATURES/game_rule.md` | 버블·무기·아이템·점수 등 게임 룰 상세 |
| `docs/FEATURES/mission1.md` | Mission 1 스테이지 구성 및 난이도 설계 |

기능 구현 전 반드시 해당 문서를 확인하고, 설계 변경 시 문서도 함께 업데이트한다.