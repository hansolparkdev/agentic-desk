import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBar from '../StatusBar'
import { useAgentRegistryStore } from '../../../stores/agentRegistryStore'

vi.mock('../../../stores/agentRegistryStore')

const mockUseAgentRegistryStore = vi.mocked(useAgentRegistryStore)

beforeEach(() => {
  vi.clearAllMocks()
})

describe('StatusBar', () => {
  it('고용된 에이전트가 없을 때 안내 텍스트를 표시한다', () => {
    mockUseAgentRegistryStore.mockReturnValue({ hiredAgents: [] } as ReturnType<typeof useAgentRegistryStore>)
    render(<StatusBar />)
    expect(screen.getByText('고용된 에이전트 없음')).toBeInTheDocument()
  })

  it('AGENT_INFO에 있는 에이전트는 info.name을 표시한다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [{ agent_id: 'supervisor', name: '팀장', status: 'idle' }],
    } as ReturnType<typeof useAgentRegistryStore>)
    render(<StatusBar />)
    // AGENT_INFO['supervisor'].name = '팀장'
    expect(screen.getByText('팀장')).toBeInTheDocument()
  })

  it('working 상태 에이전트에 하이라이트 클래스가 적용된다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [{ agent_id: 'installer', name: '설치요원', status: 'working' }],
    } as ReturnType<typeof useAgentRegistryStore>)
    const { container } = render(<StatusBar />)
    const agentDiv = container.querySelector('.bg-slate-800')
    expect(agentDiv).not.toBeNull()
  })

  it('idle 상태 에이전트에는 하이라이트 클래스가 없다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [{ agent_id: 'file_manager', name: '파일관리', status: 'idle' }],
    } as ReturnType<typeof useAgentRegistryStore>)
    const { container } = render(<StatusBar />)
    const agentDiv = container.querySelector('.bg-slate-800')
    expect(agentDiv).toBeNull()
  })

  it('working 상태 라벨이 작업중으로 표시된다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [{ agent_id: 'installer', name: '설치요원', status: 'working' }],
    } as ReturnType<typeof useAgentRegistryStore>)
    render(<StatusBar />)
    expect(screen.getByText('작업중')).toBeInTheDocument()
  })

  it('waiting_approval 상태 라벨이 승인대기로 표시된다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [{ agent_id: 'file_manager', name: '파일관리', status: 'waiting_approval' }],
    } as ReturnType<typeof useAgentRegistryStore>)
    render(<StatusBar />)
    expect(screen.getByText('승인대기')).toBeInTheDocument()
  })

  it('여러 에이전트를 모두 렌더링한다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [
        { agent_id: 'supervisor', name: '팀장', status: 'idle' },
        { agent_id: 'installer', name: '설치요원', status: 'working' },
      ],
    } as ReturnType<typeof useAgentRegistryStore>)
    render(<StatusBar />)
    expect(screen.getByText('작업중')).toBeInTheDocument()
    expect(screen.getByText('idle')).toBeInTheDocument()
  })

  it('AGENT_INFO에 없는 에이전트는 agent.name을 폴백으로 표시한다', () => {
    mockUseAgentRegistryStore.mockReturnValue({
      hiredAgents: [{ agent_id: 'unknown_agent', name: '알수없는봇', status: 'idle' }],
    } as ReturnType<typeof useAgentRegistryStore>)
    render(<StatusBar />)
    expect(screen.getByText('알수없는봇')).toBeInTheDocument()
  })
})
