# phase1-sidebar -- 태스크

## Layer 1: Foundation
- [x] backend/app/schemas/agent.py — 에이전트 카탈로그/고용 Pydantic 스키마

## Layer 2: Infra
- [x] backend/app/models/agent.py — 에이전트 SQLAlchemy 모델 (카탈로그, 고용 상태)

## Layer 3: Domain
- [x] backend/app/services/agent_registry.py — 에이전트 등록/해제 서비스 (LangGraph 노드 관리 연동)
- [x] backend/app/api/agents.py — 에이전트 관리 REST 라우터

## Layer 4: Component
- [x] src/stores/sidebarStore.ts — 사이드바 Zustand 스토어
- [x] src/stores/agentRegistryStore.ts — 에이전트 레지스트리 Zustand 스토어
- [x] src/components/sidebar/AgentListItem.tsx — 에이전트 목록 아이템
- [x] src/components/sidebar/AgentListPanel.tsx — 에이전트 목록 패널
- [x] src/components/sidebar/MarketAgentCard.tsx — 마켓 에이전트 카드
- [x] src/components/sidebar/AgentDetailModal.tsx — 에이전트 상세 모달
- [x] src/components/sidebar/MarketPanel.tsx — 마켓 패널
- [x] src/components/sidebar/SidebarNav.tsx — 탭 네비게이션
- [x] src/components/sidebar/ModeToggle.tsx — 모드 전환 토글
- [x] src/components/sidebar/SidebarToggle.tsx — 접기/펼치기 버튼
- [x] src/components/sidebar/Sidebar.tsx — 사이드바 메인 컨테이너

## Layer 5: Integration
- [x] src/App.tsx — MainLayout에 Sidebar + ChatPage 통합 (수정)

## Layer 6: Test
- [x] backend/tests/test_agent_registry.py — 에이전트 등록/해제 서비스 테스트 (pytest)
- [x] backend/tests/test_agents_api.py — 에이전트 API 테스트 (pytest)
- [x] src/__tests__/agentRegistryStore.test.ts — 에이전트 레지스트리 스토어 테스트 (Vitest)
- [x] src/__tests__/Sidebar.test.tsx — 사이드바 컴포넌트 테스트 (Vitest)
- [x] e2e/sidebar.spec.ts — 사이드바 + 마켓 E2E 테스트 (Playwright)
