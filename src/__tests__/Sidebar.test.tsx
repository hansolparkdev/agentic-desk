import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Sidebar from '../components/sidebar/Sidebar'
import { useSidebarStore } from '../stores/sidebarStore'
import { useAgentRegistryStore } from '../stores/agentRegistryStore'

vi.mock('../stores/agentRegistryStore', () => ({
  useAgentRegistryStore: vi.fn(),
}))

const mockHiredAgent = {
  id: 1,
  agent_id: 'supervisor',
  name: '팀장',
  description: '팀장 에이전트',
  capabilities: ['업무 분석'],
  tools: ['route'],
  risk_level: 'low' as const,
  status: 'idle' as const,
  hired_at: new Date().toISOString(),
}

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useSidebarStore.setState({ isOpen: true, activeTab: 'agents' })

    vi.mocked(useAgentRegistryStore).mockReturnValue({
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
    })
  })

  it('사이드바가 렌더링된다', () => {
    render(<Sidebar />)
    expect(screen.getByTestId('sidebar')).toBeInTheDocument()
  })

  it('펼친 상태에서 앱 타이틀이 표시된다', () => {
    render(<Sidebar />)
    expect(screen.getByText('Agentic RPG')).toBeInTheDocument()
  })

  it('에이전트 탭이 기본 선택된다', () => {
    render(<Sidebar />)
    expect(screen.getByText('에이전트')).toBeInTheDocument()
  })

  it('마켓 탭 클릭 시 탭이 전환된다', () => {
    render(<Sidebar />)
    fireEvent.click(screen.getByText('마켓'))
    expect(useSidebarStore.getState().activeTab).toBe('market')
  })

  it('접기 버튼 클릭 시 사이드바가 접힌다', () => {
    render(<Sidebar />)
    fireEvent.click(screen.getByLabelText('사이드바 접기'))
    expect(useSidebarStore.getState().isOpen).toBe(false)
  })

  it('고용된 에이전트가 없을 때 안내 메시지가 표시된다', () => {
    render(<Sidebar />)
    expect(screen.getByText(/고용된 에이전트가 없습니다/)).toBeInTheDocument()
  })

  it('고용된 에이전트가 있으면 목록에 표시된다', () => {
    vi.mocked(useAgentRegistryStore).mockReturnValue({
      catalog: [],
      hiredAgents: [mockHiredAgent],
      selectedAgentId: null,
      isLoading: false,
      error: null,
      setSelectedAgent: vi.fn(),
      loadCatalog: vi.fn(),
      loadHired: vi.fn().mockResolvedValue(undefined),
      hire: vi.fn(),
      fire: vi.fn(),
      updateAgentStatus: vi.fn(),
    })
    render(<Sidebar />)
    expect(screen.getByText('팀장')).toBeInTheDocument()
  })
})
