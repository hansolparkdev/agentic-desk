# phase1-chat-ux -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 변경

### 삭제
- TargetSelector.tsx — 채팅 입력 옆 드롭다운 제거

### 수정
```
ChatInput (수정)
├── textarea — 메시지 입력 (유지)
└── 전송 버튼 — (유지)
    (TargetSelector 제거)

ChatHeader (수정)
└── 현재 대상 에이전트 이름 + 상태 뱃지 표시

ChatMessage (수정)
└── timestamp 상대 시간 표시 추가

ChatMessageList (수정)
└── isSending 시 TypingIndicator 렌더링

AgentListPanel (수정)
└── 클릭 시 chatStore.setTarget + agentRegistryStore.setSelectedAgent 동시 호출
```

### 신규
```
src/utils/formatTime.ts — 상대 시간 포맷 유틸
```

## 디자인 토큰
- phase1-chat 토큰 계승

### 로딩 인디케이터
- 배경: slate-800 (에이전트 메시지와 동일)
- 점 색상: slate-400
- 점 크기: w-2 h-2 rounded-full
- 애니메이션: bounce (staggered delay 0s, 0.15s, 0.3s)
- 위치: 메시지 목록 하단 (스트리밍 메시지 위치)

### Timestamp
- 색상: text-slate-500
- 크기: text-xs
- 위치: 메시지 버블 하단 우측

## 데이터 흐름

### 사이드바-채팅 연동
```
사이드바 에이전트 클릭
  → AgentListPanel.onSelect(agentId)
  → agentRegistryStore.setSelectedAgent(agentId)
  → chatStore.setTarget(agentId as ChatTarget)
  → ChatHeader 업데이트 (대상 에이전트명)
  → 다음 sendMessage() 시 해당 에이전트로 전송
```

### 로딩 인디케이터
```
sendMessage() 호출
  → chatStore.isSending = true
  → ChatMessageList에 TypingIndicator 표시
  → 응답 완료
  → chatStore.isSending = false
  → TypingIndicator 제거, 응답 메시지 표시
```

## 레이아웃 변경

### ChatInput (변경 후)
```
┌──────────────────────────────────────┐
│ [메시지를 입력하세요...]        [전송] │
└──────────────────────────────────────┘
```
(기존: TargetSelector 드롭다운이 좌측에 있었음 → 제거)

### ChatHeader (변경 후)
```
┌──────────────────────────────────────┐
│ @팀장 ● 대기중                        │
└──────────────────────────────────────┘
```

### 타이핑 인디케이터
```
┌──────────────┐
│  ● ● ●       │  ← bounce 애니메이션
└──────────────┘
```

### 메시지 + Timestamp
```
┌──────────────────────┐
│ 안녕하세요!            │
│                 3분 전 │  ← text-xs text-slate-500
└──────────────────────┘
```
