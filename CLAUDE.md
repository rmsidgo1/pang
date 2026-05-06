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