import { create } from 'zustand'
import type { ChatMessage, ChatTarget } from '../types/chat'
import type { AgentId } from '../types/agent'
import { AGENT_INFO } from '../types/agent'
import { api } from '../lib/api'
import type { ChatMessageResult } from '../lib/api'
import { useAgentRegistryStore } from './agentRegistryStore'

interface ChatState {
  messages: ChatMessage[]
  streamingMessage: { id: string; agentId: string; content: string } | null
  target: ChatTarget
  isSending: boolean

  setTarget: (target: ChatTarget) => void
  addMessage: (msg: ChatMessage) => void
  appendStreamChunk: (messageId: string, agentId: string, delta: string) => void
  finalizeStream: () => void
  sendMessage: (content: string, token: string) => Promise<void>
  loadHistory: (token: string) => Promise<void>
  handleAgentStatus: (agentId: string, status: 'working' | 'idle') => void
  handleChatComplete: (messageId: string, agentId: string, content: string) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  streamingMessage: null,
  target: 'supervisor',
  isSending: false,

  setTarget: (target) => set({ target }),

  addMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, msg] })),

  appendStreamChunk: (messageId, agentId, delta) =>
    set((s) => {
      const prev = s.streamingMessage
      if (prev && prev.id === messageId) {
        return { streamingMessage: { ...prev, content: prev.content + delta } }
      }
      return { streamingMessage: { id: messageId, agentId, content: delta } }
    }),

  finalizeStream: () => set({ streamingMessage: null }),

  sendMessage: async (content, token) => {
    const { target, addMessage } = get()
    set({ isSending: true })

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      agentId: null,
      agentName: null,
      content,
      timestamp: new Date().toISOString(),
      targetAgent: target,
    }
    addMessage(userMsg)

    try {
      await api.sendChat(token, { content, target })
    } catch {
      set({ isSending: false })
    }
  },

  handleAgentStatus: (agentId, status) => {
    const { updateAgentStatus } = useAgentRegistryStore.getState()
    updateAgentStatus(agentId, status)
    if (status === 'idle') {
      set({ isSending: false, streamingMessage: null })
    }
  },

  handleChatComplete: (messageId, agentId, content) => {
    const { target } = get()
    const info = AGENT_INFO[agentId as AgentId]
    const agentMsg: ChatMessage = {
      id: messageId,
      role: 'agent',
      agentId: agentId as AgentId,
      agentName: info?.name ?? agentId,
      content,
      timestamp: new Date().toISOString(),
      targetAgent: (agentId as ChatTarget) ?? target,
    }
    set((s) => ({
      messages: [...s.messages, agentMsg],
      isSending: false,
      streamingMessage: null,
    }))
  },

  loadHistory: async (token) => {
    const data = await api.getChatHistory(token)
    const messages: ChatMessage[] = data.messages.map((m: ChatMessageResult) => ({
      id: String(m.id),
      role: m.role as ChatMessage['role'],
      agentId: (m.agent_id as AgentId | null) ?? null,
      agentName: m.agent_name ?? null,
      content: m.content,
      timestamp: m.created_at,
      targetAgent: (m.target_agent as ChatTarget) ?? 'supervisor',
    }))
    set({ messages })
  },
}))
