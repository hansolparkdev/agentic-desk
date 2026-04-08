export type WsMessageType =
  | 'chat_message'
  | 'chat_stream'
  | 'chat_complete'
  | 'agent_status'
  | 'approval_request'
  | 'approval_response'
  | 'task_progress'
  | 'tool_event'
  | 'queue_status'
  | 'error'

export type WsSender = 'user' | 'system' | string

export interface WsMessage {
  type: WsMessageType
  payload: Record<string, unknown>
  timestamp: string // ISO8601
  sender: WsSender
}

export type WsConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'
