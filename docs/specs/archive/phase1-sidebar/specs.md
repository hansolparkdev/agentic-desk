---
status: verified
---

# phase1-sidebar -- 기능 스펙

## 개요
공통 사이드바와 에이전트 마켓 UI를 구현하여 에이전트 고용/해고 및 상태 표시 기능을 제공하는 슬라이스.

## 의존 슬라이스
- phase1-core — 인증, WebSocket, DB 사용
- phase1-chat — 에이전트 상태 스토어, 에이전트 타입 참조

## 기능 요구사항
- [ ] 사이드바 레이아웃 (좌측 고정, 접기/펼치기)
- [ ] 고용된 에이전트 목록 표시 (이름, 아이콘, 현재 상태)
- [ ] 에이전트 상태 실시간 업데이트 (idle/working/waiting 뱃지)
- [ ] 에이전트 클릭 시 채팅 대상 전환
- [ ] 에이전트 마켓 화면 (사용 가능한 에이전트 카탈로그)
- [ ] 에이전트 고용 기능 (마켓에서 선택 -> LangGraph 노드 등록)
- [ ] 에이전트 해고 기능 (목록에서 제거 -> LangGraph 노드 해제)
- [ ] 에이전트별 상세 정보 표시 (능력, 도구 목록, 위험 레벨)
- [ ] 모드 전환 버튼 (GPT 모드 / 게임 UI — Phase 2까지는 비활성)

## API 인터페이스

### REST
- `GET /api/agents/catalog` — 사용 가능한 에이전트 카탈로그
- `GET /api/agents/hired` — 현재 고용된 에이전트 목록
- `POST /api/agents/{agent_id}/hire` — 에이전트 고용
- `POST /api/agents/{agent_id}/fire` — 에이전트 해고
- `GET /api/agents/{agent_id}` — 에이전트 상세 정보

## 상태 관리
- `sidebarStore` — 사이드바 접기/펼치기, 현재 탭 (에이전트/마켓)
- `agentRegistryStore` — 카탈로그, 고용된 에이전트 목록, 고용/해고 액션

## 비기능 요구사항
- 성능: 에이전트 상태 변경 500ms 이내 UI 반영
- 보안: 고용/해고 시 확인 다이얼로그 표시
