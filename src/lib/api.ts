const BASE_URL = 'http://localhost:8765'

interface RequestOptions {
  method?: string
  body?: unknown
  token?: string
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(data.detail ?? 'Request failed')
  }

  return res.json() as Promise<T>
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  username: string
  display_name: string
}

export interface MeResult {
  username: string
  display_name: string
}

export interface SendChatPayload {
  content: string
  target: string
}

export interface ChatMessageResult {
  id: number
  role: string
  agent_id: string | null
  agent_name: string | null
  target_agent: string | null
  content: string
  created_at: string
}

export interface ChatHistoryResult {
  messages: ChatMessageResult[]
}

export interface ApprovalRespondPayload {
  approved: boolean
}

export interface AgentCatalogItem {
  agent_id: string
  name: string
  description: string
  capabilities: string[]
  tools: string[]
  risk_level: 'low' | 'medium' | 'high'
}

export interface AgentCatalogResult {
  agents: AgentCatalogItem[]
}

export interface HiredAgentItem {
  id: number
  agent_id: string
  name: string
  description: string
  capabilities: string[]
  tools: string[]
  risk_level: 'low' | 'medium' | 'high'
  status: 'idle' | 'working' | 'waiting'
  hired_at: string
}

export interface HiredAgentsResult {
  agents: HiredAgentItem[]
}

export interface HireResult {
  agent: HiredAgentItem
  message: string
}

export interface FireResult {
  message: string
}

export interface AgentTaskItem {
  id: number
  agent_id: string
  requester: 'supervisor' | 'user'
  content: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  created_at: string
  completed_at: string | null
}

export interface AgentTasksResult {
  tasks: AgentTaskItem[]
}

export const api = {
  login: (payload: LoginPayload) =>
    request<LoginResult>('/api/auth/login', { method: 'POST', body: payload }),

  logout: (token: string) =>
    request<void>('/api/auth/logout', { method: 'POST', token }),

  me: (token: string) =>
    request<MeResult>('/api/auth/me', { token }),

  sendChat: (token: string, payload: SendChatPayload) =>
    request<{ status: string; message_id: string }>('/api/chat/send', { method: 'POST', body: payload, token }),

  getChatHistory: (token: string) =>
    request<ChatHistoryResult>('/api/chat/history', { token }),

  respondApproval: (token: string, requestId: string, payload: ApprovalRespondPayload) =>
    request<unknown>(`/api/approval/${requestId}/respond`, { method: 'POST', body: payload, token }),

  getAgentCatalog: () =>
    request<AgentCatalogResult>('/api/agents/catalog'),

  getHiredAgents: () =>
    request<HiredAgentsResult>('/api/agents/hired'),

  hireAgent: (agentId: string) =>
    request<HireResult>(`/api/agents/${agentId}/hire`, { method: 'POST' }),

  fireAgent: (agentId: string) =>
    request<FireResult>(`/api/agents/${agentId}/fire`, { method: 'POST' }),

  getAgentDetail: (agentId: string) =>
    request<AgentCatalogItem>(`/api/agents/${agentId}`),

  getAgentTasks: (agentId: string) =>
    request<AgentTasksResult>(`/api/agents/${agentId}/tasks`),

  clearAgentTasks: (agentId: string) =>
    request<{ deleted: number }>(`/api/agents/${agentId}/tasks`, { method: 'DELETE' }),
}
