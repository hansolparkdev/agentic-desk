# phase1-chat -- 태스크

## Layer 1: Foundation
- [x] src/types/chat.ts — 채팅 메시지, 스트리밍 관련 TypeScript 타입
- [x] src/types/agent.ts — 에이전트 ID, 상태, 위험 레벨 등 공통 타입
- [x] backend/app/schemas/chat.py — 채팅 메시지 Pydantic 스키마
- [x] backend/app/schemas/approval.py — 승인 요청/응답 Pydantic 스키마

## Layer 2: Infra
- [x] backend/app/models/chat.py — 채팅 메시지 SQLAlchemy 모델
- [x] backend/app/models/approval.py — 승인 요청 SQLAlchemy 모델
- [x] backend/app/agents/tools/shell.py — 쉘 명령 실행 LangChain 도구
- [x] backend/app/agents/tools/file_ops.py — 파일 작업 LangChain 도구
- [x] backend/app/agents/tools/approval.py — 승인 요청 LangChain 도구 (Human-in-the-loop)

## Layer 3: Agent
- [x] backend/app/agents/base.py — 에이전트 공통 베이스 (LangChain 에이전트 생성 유틸)
- [x] backend/app/agents/installer.py — 설치 에이전트 (Docker, pip, brew 도구 바인딩)
- [x] backend/app/agents/file_manager.py — 파일 에이전트 (파일/폴더 작업 도구 바인딩)
- [x] backend/app/agents/supervisor.py — LangGraph Supervisor 팀장 에이전트

## Layer 4: Service
- [x] backend/app/services/approval_service.py — 승인 관리 서비스 (요청 생성, 응답 처리, 대기)
- [x] backend/app/services/chat_service.py — 채팅 서비스 (메시지 처리, 에이전트 라우팅, 스트리밍)
- [x] backend/app/api/chat.py — 채팅 REST 라우터
- [x] backend/app/api/approval.py — 승인 REST 라우터

## Layer 5: Component
- [x] src/stores/chatStore.ts — 채팅 Zustand 스토어 (메시지 목록, 스트리밍, 전송 대상)
- [x] src/stores/approvalStore.ts — 승인 Zustand 스토어 (대기 목록, 응답 처리)
- [x] src/components/chat/ChatMessage.tsx — 개별 메시지 컴포넌트
- [x] src/components/chat/StreamingMessage.tsx — 스트리밍 메시지 컴포넌트
- [x] src/components/chat/ApprovalCard.tsx — 승인 요청 인라인 카드
- [x] src/components/chat/TaskProgressCard.tsx — 작업 진행 카드
- [x] src/components/chat/ChatHeader.tsx — 채팅 헤더
- [x] src/components/chat/TargetSelector.tsx — 전송 대상 선택기
- [x] src/components/chat/ChatInput.tsx — 메시지 입력 영역
- [x] src/components/chat/ChatMessageList.tsx — 메시지 목록 (가상 스크롤)
- [x] src/components/chat/ChatPage.tsx — 채팅 페이지 메인

## Layer 6: Test
- [x] backend/tests/test_agents_base.py — 에이전트 베이스 유닛 테스트 (pytest)
- [x] backend/tests/test_supervisor.py — Supervisor 에이전트 라우팅 테스트 (pytest)
- [x] backend/tests/test_approval.py — 승인 서비스/API 테스트 (pytest)
- [x] backend/tests/test_chat.py — 채팅 서비스/API 테스트 (pytest)
- [x] src/__tests__/chatStore.test.ts — 채팅 스토어 테스트 (Vitest)
- [x] src/__tests__/ApprovalCard.test.tsx — 승인 카드 컴포넌트 테스트 (Vitest)
- [x] e2e/chat.spec.ts — 채팅 플로우 E2E 테스트 (Playwright)
