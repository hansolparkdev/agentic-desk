# phase3-agents -- 태스크

## Layer 1: Infra
- [ ] backend/app/agents/tools/code_editor.py — 코드 편집 LangChain 도구 (읽기/쓰기/수정)
- [ ] backend/app/agents/tools/terminal.py — 터미널 실행 LangChain 도구
- [ ] backend/app/agents/tools/sql.py — SQL 쿼리 실행 LangChain 도구
- [ ] backend/app/agents/tools/db_admin.py — DB 관리 LangChain 도구 (스키마, 백업)

## Layer 2: Agent
- [ ] backend/app/agents/developer.py — 개발자 에이전트 (code_editor + terminal 도구 바인딩)
- [ ] backend/app/agents/db_agent.py — DB 에이전트 (sql + db_admin 도구 바인딩)
- [ ] backend/app/agents/supervisor.py — 팀장 에이전트 고도화 (수정: 병렬 태스크 분배/취합)

## Layer 3: Feature
- [ ] backend/app/data/agent_catalog.py — 에이전트 카탈로그 시드 확장 (수정: 개발자/DB 추가)
- [ ] src/components/chat/CodeBlock.tsx — 코드 결과 포맷팅 컴포넌트 (구문 강조)
- [ ] src/components/chat/QueryResultTable.tsx — 쿼리 결과 테이블 컴포넌트
- [ ] src/components/chat/ChatMessage.tsx — 코드블록/테이블 렌더링 통합 (수정)
- [ ] src/assets/sprites/developer.png — 개발자 에이전트 스프라이트
- [ ] src/assets/sprites/db_agent.png — DB 에이전트 스프라이트

## Layer 4: Test
- [ ] backend/tests/test_developer_agent.py — 개발자 에이전트 테스트 (pytest)
- [ ] backend/tests/test_db_agent.py — DB 에이전트 테스트 (pytest)
- [ ] backend/tests/test_supervisor_parallel.py — 팀장 병렬 처리 테스트 (pytest)
- [ ] src/__tests__/CodeBlock.test.tsx — 코드블록 컴포넌트 테스트 (Vitest)
- [ ] e2e/agents.spec.ts — 에이전트 확장 E2E 테스트 (Playwright)
