import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import ChatPage from '../components/chat/ChatPage'
import { useChatStore } from '../stores/chatStore'
import { useApprovalStore } from '../stores/approvalStore'
import { useAuthStore } from '../stores/authStore'
import { useAgentRegistryStore } from '../stores/agentRegistryStore'

const mockSendMessage = vi.fn()
const mockRespondApproval = vi.fn()
const mockLoadHistory = vi.fn()

vi.mock('../lib/api', () => ({
  api: {
    getChatHistory: vi.fn().mockResolvedValue({ messages: [] }),
    sendChat: vi.fn(),
    respondApproval: vi.fn(),
  },
}))

vi.mock('../lib/ws', () => ({
  wsClient: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    send: vi.fn(),
    onStatus: vi.fn(),
    onMessage: vi.fn(),
  },
}))

beforeEach(() => {
  useChatStore.setState({
    messages: [],
    streamingMessage: null,
    isSending: false,
    target: 'supervisor',
    sendMessage: mockSendMessage,
    loadHistory: mockLoadHistory,
  })
  useApprovalStore.setState({ pending: [], respond: mockRespondApproval })
  useAuthStore.setState({ token: 'test-token', user: null, isAuthenticated: true })
  useAgentRegistryStore.setState({ hiredAgents: [], selectedAgentId: null })
  vi.clearAllMocks()
})

// setLastMessage 제거됨 — WS 이벤트 처리는 useWsEventHandler 훅 (App 레벨)

describe('ChatPage', () => {
  it('renders chat page without crashing', () => {
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    expect(screen.getByPlaceholderText('메시지를 입력하세요...')).toBeTruthy()
  })

  it('does not render TargetSelector dropdown', () => {
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    expect(screen.queryByLabelText('전송 대상 선택')).toBeNull()
  })

  // WS 이벤트 처리는 useWsEventHandler 훅 (App 레벨)에서 수행

  it('handleSend calls sendMessage with token when message is submitted', () => {
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: '테스트 메시지' } })
    fireEvent.click(screen.getByText('전송'))
    expect(mockSendMessage).toHaveBeenCalledWith('테스트 메시지', 'test-token')
  })

  it('handleSend does not call sendMessage when token is absent', () => {
    useAuthStore.setState({ token: null, user: null, isAuthenticated: false })
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: '테스트 메시지' } })
    fireEvent.click(screen.getByText('전송'))
    expect(mockSendMessage).not.toHaveBeenCalled()
  })

  it('handleApprove calls respond with approved=true when approval is pending', () => {
    useApprovalStore.setState({
      pending: [
        {
          requestId: 'req-1',
          agentId: 'installer',
          riskLevel: 'medium',
          command: 'brew install node',
          description: 'Node.js 설치',
          timestamp: new Date().toISOString(),
        },
      ],
      respond: mockRespondApproval,
    })
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    fireEvent.click(screen.getByText('승인'))
    expect(mockRespondApproval).toHaveBeenCalledWith('req-1', true, 'test-token')
  })

  it('handleReject calls respond with approved=false when approval is pending', () => {
    useApprovalStore.setState({
      pending: [
        {
          requestId: 'req-2',
          agentId: 'installer',
          riskLevel: 'high',
          command: 'docker rm -f container',
          description: '컨테이너 강제 삭제',
          timestamp: new Date().toISOString(),
        },
      ],
      respond: mockRespondApproval,
    })
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    fireEvent.click(screen.getByText('거부'))
    expect(mockRespondApproval).toHaveBeenCalledWith('req-2', false, 'test-token')
  })

  it('shows typing indicator when isSending is true', () => {
    useChatStore.setState({ isSending: true, streamingMessage: null })
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    const dots = document.querySelectorAll('.animate-bounce')
    expect(dots.length).toBe(3)
  })

  it('does not show typing indicator when streamingMessage is present', () => {
    useChatStore.setState({
      isSending: true,
      streamingMessage: { id: 'msg-1', agentId: 'supervisor', content: '응답 중...' },
    })
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    const dots = document.querySelectorAll('.animate-bounce')
    expect(dots.length).toBe(0)
  })

  it('chatStore target changes when setTarget is called', () => {
    render(<ChatPage toolStatus={null} taskProgress={[]} />)
    act(() => {
      useChatStore.getState().setTarget('installer')
    })
    expect(useChatStore.getState().target).toBe('installer')
  })
})
