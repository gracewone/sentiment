# SENTIMENT 서비스 구현 지침

Antigravity AI 코딩 에이전트가 참고할 프로젝트 지침 문서입니다.

## 문서 구성

- `AGENT.md` — 작업 규칙, 제약조건, 추측 금지 규칙
- `PRD.md` — 제품 요구사항과 완료 기준
- `docs/01-project-architecture.md` — 프로젝트 구조/데이터 흐름
- `docs/02-ui-design.md` — 첨부 참고 이미지 기반 UI 지침
- `docs/03-frontend.md` — HTML/CSS/JS 세부 구현
- `docs/04-backend-openai.md` — Node.js/OpenAI API 세부 구현
- `docs/05-supabase.md` — DB 구조 및 저장 규칙
- `docs/06-vercel-testing.md` — 배포/검증 기준

## 사용 방법

이 폴더의 파일들을 실제 프로젝트 루트에 복사한 뒤 Antigravity 에이전트에게 `AGENT.md`와 `PRD.md`를 먼저 읽도록 지시하세요.

실제 구현 전에 아직 확정되지 않은 값은 문서에서 명시적으로 확인해야 합니다.

- `OPENAI_MODEL`
- 최대 입력 글자 수
- 실제 Supabase 프로젝트 정보
- 최종 서비스명/브랜드
