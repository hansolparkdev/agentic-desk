export type AgentId = 'supervisor' | 'installer' | 'file_manager'

export type AgentStatus = 'idle' | 'working' | 'waiting_approval'

export type RiskLevel = 'low' | 'medium' | 'high'

export interface AgentInfo {
  id: AgentId
  name: string
  color: string
}

export const AGENT_INFO: Record<AgentId, AgentInfo> = {
  supervisor: { id: 'supervisor', name: '팀장', color: 'blue-500' },
  installer: { id: 'installer', name: '설치 에이전트', color: 'purple-500' },
  file_manager: { id: 'file_manager', name: '파일 에이전트', color: 'green-500' },
}

export interface TaskProgress {
  taskId: string
  agentId: AgentId
  description: string
  status: 'running' | 'done' | 'failed'
  detail: string | null
}

export interface ApprovalRequest {
  requestId: string
  agentId: AgentId
  riskLevel: RiskLevel
  command: string
  description: string
  timestamp: string
}
