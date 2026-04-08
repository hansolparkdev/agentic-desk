import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useChatStore } from '../stores/chatStore'
import { useAgentRegistryStore } from '../stores/agentRegistryStore'

vi.mock('../lib/api', () => ({
  api: {
    sendChat: vi.fn().mockResolvedValue({
      status: 'accepted',
      message_id: 'msg-123',
    }),
    getChatHistory: vi.fn().mockResolvedValue({ messages: [] }),
    getAgentCatalog: vi.fn().mockResolvedValue({ agents: [] }),
    getHiredAgents: vi.fn().mockResolvedValue({ agents: [] }),
    hireAgent: vi.fn(),
    fireAgent: vi.fn(),
  },
}))

describe('chatStore', () => {
  beforeEach(() => {
    useChatStore.setState({
      messages: [],
      streamingMessage: null,
      target: 'supervisor',
      isSending: false,
    })
  })

  it('setTarget changes target', () => {
    useChatStore.getState().setTarget('installer')
    expect(useChatStore.getState().target).toBe('installer')
  })

  it('addMessage appends to messages', () => {
    const msg = {
      id: 'test-1',
      role: 'user' as const,
      agentId: null,
      agentName: null,
      content: 'hello',
      timestamp: new Date().toISOString(),
    }
    useChatStore.getState().addMessage(msg)
    expect(useChatStore.getState().messages).toHaveLength(1)
    expect(useChatStore.getState().messages[0].content).toBe('hello')
  })

  it('appendStreamChunk creates streaming message', () => {
    useChatStore.getState().appendStreamChunk('msg-1', 'supervisor', 'Hello')
    const streaming = useChatStore.getState().streamingMessage
    expect(streaming?.content).toBe('Hello')
    expect(streaming?.agentId).toBe('supervisor')
  })

  it('appendStreamChunk accumulates chunks for same message', () => {
    useChatStore.getState().appendStreamChunk('msg-1', 'supervisor', 'Hello')
    useChatStore.getState().appendStreamChunk('msg-1', 'supervisor', ' World')
    expect(useChatStore.getState().streamingMessage?.content).toBe('Hello World')
  })

  it('finalizeStream clears streamingMessage', () => {
    useChatStore.getState().appendStreamChunk('msg-1', 'supervisor', 'text')
    useChatStore.getState().finalizeStream()
    expect(useChatStore.getState().streamingMessage).toBeNull()
  })

  it('sendMessage adds user message and sets isSending', async () => {
    await useChatStore.getState().sendMessage('hello', 'test-token')
    const messages = useChatStore.getState().messages
    expect(messages).toHaveLength(1)
    expect(messages[0].role).toBe('user')
    expect(messages[0].content).toBe('hello')
  })

  it('handleChatComplete adds agent message and resets isSending', () => {
    useChatStore.setState({ isSending: true })
    useChatStore.getState().handleChatComplete('msg-1', 'supervisor', '안녕하세요')
    const messages = useChatStore.getState().messages
    expect(messages).toHaveLength(1)
    expect(messages[0].role).toBe('agent')
    expect(messages[0].content).toBe('안녕하세요')
    expect(useChatStore.getState().isSending).toBe(false)
  })

  it('handleAgentStatus calls updateAgentStatus on agentRegistryStore', () => {
    const mockUpdate = vi.fn()
    useAgentRegistryStore.setState({
      hiredAgents: [
        {
          id: 1,
          agent_id: 'installer',
          name: '설치 에이전트',
          description: '',
          capabilities: [],
          tools: [],
          risk_level: 'medium',
          status: 'idle',
          hired_at: new Date().toISOString(),
        },
      ],
      catalog: [],
      selectedAgentId: null,
      isLoading: false,
      error: null,
    })
    useAgentRegistryStore.setState({ updateAgentStatus: mockUpdate } as never)

    useChatStore.getState().handleAgentStatus('installer', 'working')
    expect(mockUpdate).toHaveBeenCalledWith('installer', 'working')
  })

  it('handleAgentStatus sets idle status', () => {
    const mockUpdate = vi.fn()
    useAgentRegistryStore.setState({ updateAgentStatus: mockUpdate } as never)

    useChatStore.getState().handleAgentStatus('installer', 'idle')
    expect(mockUpdate).toHaveBeenCalledWith('installer', 'idle')
  })
})
