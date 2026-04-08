import type { AgentId } from './agent'

export type MessageRole = 'user' | 'agent'

export interface ChatMessage {
  id: string
  role: MessageRole
  agentId: AgentId | null
  agentName: string | null
  content: string
  timestamp: string // ISO8601
  targetAgent?: ChatTarget // 어떤 에이전트에게 보낸/받은 메시지인지
}

export interface StreamingChunk {
  messageId: string
  agentId: AgentId
  delta: string
}

export type ChatTarget = 'supervisor' | AgentId

export interface SendMessagePayload {
  content: string
  target: ChatTarget
}

export interface ChatHistoryItem {
  id: string
  role: MessageRole
  agentId: string | null
  agentName: string | null
  content: string
  createdAt: string
}
