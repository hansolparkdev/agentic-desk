import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from '../App'

vi.mock('../stores/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('../stores/chatStore', () => ({
  useChatStore: vi.fn(() => ({
    messages: [],
    streamingMessage: null,
    target: 'supervisor',
    isSending: false,
    setTarget: vi.fn(),
    sendMessage: vi.fn(),
    loadHistory: vi.fn(),
    appendStreamChunk: vi.fn(),
    handleAgentStatus: vi.fn(),
    handleChatComplete: vi.fn(),
  })),
}))

vi.mock('../stores/approvalStore', () => ({
  useApprovalStore: vi.fn(() => ({ pending: [], addRequest: vi.fn(), respond: vi.fn() })),
}))

vi.mock('../stores/sidebarStore', () => ({
  useSidebarStore: vi.fn(() => ({
    isOpen: true,
    activeTab: 'agents',
    toggle: vi.fn(),
    setOpen: vi.fn(),
    setActiveTab: vi.fn(),
  })),
}))

vi.mock('../stores/agentRegistryStore', () => ({
  useAgentRegistryStore: vi.fn(() => ({
    catalog: [],
    hiredAgents: [],
    selectedAgentId: null,
    isLoading: false,
    error: null,
    setSelectedAgent: vi.fn(),
    loadCatalog: vi.fn(),
    loadHired: vi.fn().mockResolvedValue(undefined),
    hire: vi.fn(),
    fire: vi.fn(),
    updateAgentStatus: vi.fn(),
  })),
}))

vi.mock('../stores/wsStore', () => ({
  useWsStore: vi.fn(() => ({ lastMessage: null, connect: vi.fn(), disconnect: vi.fn(), status: 'disconnected' })),
}))

import { useAuthStore } from '../stores/authStore'

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('인증된 상태에서 ChatPage를 렌더링한다', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: true,
      token: 'test-token',
      restoreSession: vi.fn(),
      user: null,
      login: vi.fn(),
      logout: vi.fn(),
    })
    render(<App />)
    expect(screen.getByPlaceholderText('메시지를 입력하세요...')).toBeInTheDocument()
  })
})
