import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import GameSidebar from '../GameSidebar'
import { useChatStore } from '../../../stores/chatStore'
import { useApprovalStore } from '../../../stores/approvalStore'
import { useAuthStore } from '../../../stores/authStore'
import { useAgentRegistryStore } from '../../../stores/agentRegistryStore'
import { useAgentTaskStore } from '../../../stores/agentTaskStore'

vi.mock('../../../stores/chatStore')
vi.mock('../../../stores/approvalStore')
vi.mock('../../../stores/authStore')
vi.mock('../../../stores/agentRegistryStore')
vi.mock('../../../stores/agentTaskStore')

beforeEach(() => {
  vi.mocked(useChatStore).mockReturnValue({
    messages: [],
    streamingMessage: null,
    target: 'supervisor',
    isSending: false,
    setTarget: vi.fn(),
    addMessage: vi.fn(),
    appendStreamChunk: vi.fn(),
    finalizeStream: vi.fn(),
    sendMessage: vi.fn(),
    loadHistory: vi.fn(),
    handleAgentStatus: vi.fn(),
    handleChatComplete: vi.fn(),
  })

  vi.mocked(useApprovalStore).mockReturnValue({
    pending: [],
    addRequest: vi.fn(),
    respond: vi.fn(),
    clear: vi.fn(),
  })

  vi.mocked(useAuthStore).mockReturnValue({
    token: 'test-token',
    username: 'test',
    login: vi.fn(),
    logout: vi.fn(),
    checkSession: vi.fn(),
    isLoading: false,
    error: null,
  })

  vi.mocked(useAgentRegistryStore).mockReturnValue({
    hiredAgents: [],
    catalog: [],
    selectedAgentId: null,
    isLoading: false,
    error: null,
    setSelectedAgent: vi.fn(),
    loadCatalog: vi.fn(),
    loadHired: vi.fn(),
    hire: vi.fn(),
    fire: vi.fn(),
    updateAgentStatus: vi.fn(),
  })

  vi.mocked(useAgentTaskStore).mockReturnValue({
    tasksByAgent: {},
    isLoading: false,
    error: null,
    loadTasks: vi.fn(),
    clearTasks: vi.fn(),
  })
})

describe('GameSidebar', () => {
  it('ChatHeader가 렌더된다', () => {
    render(<GameSidebar toolStatus={null} taskProgress={[]} />)
    expect(screen.getByText(/@팀장/)).not.toBeNull()
  })

  it('마켓 버튼이 렌더된다', () => {
    render(<GameSidebar toolStatus={null} taskProgress={[]} />)
    expect(screen.getByText(/마켓/)).not.toBeNull()
  })

  it('마켓 버튼 클릭 시 MarketPanel 모달이 열린다', () => {
    render(<GameSidebar toolStatus={null} taskProgress={[]} />)
    const marketBtn = screen.getByText(/마켓/)
    fireEvent.click(marketBtn)
    expect(screen.getByRole('dialog', { name: /에이전트 마켓/ })).not.toBeNull()
  })

  it('마켓 닫기 버튼 클릭 시 모달이 닫힌다', () => {
    render(<GameSidebar toolStatus={null} taskProgress={[]} />)
    fireEvent.click(screen.getByText(/마켓/))
    const closeBtn = screen.getByLabelText('닫기')
    fireEvent.click(closeBtn)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
