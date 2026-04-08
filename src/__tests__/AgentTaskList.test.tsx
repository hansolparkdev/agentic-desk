import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AgentTaskList from '../components/chat/AgentTaskList'
import { useAgentTaskStore } from '../stores/agentTaskStore'
import type { AgentTaskItem } from '../lib/api'

vi.mock('../stores/agentTaskStore')

const mockTasks: AgentTaskItem[] = [
  {
    id: 1,
    agent_id: 'installer',
    requester: 'user',
    content: '패키지 설치해줘',
    status: 'completed',
    created_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
  },
  {
    id: 2,
    agent_id: 'installer',
    requester: 'supervisor',
    content: '의존성 설치',
    status: 'running',
    created_at: new Date().toISOString(),
    completed_at: null,
  },
]

function setupStore(tasks: AgentTaskItem[] = []) {
  const loadTasks = vi.fn()
  vi.mocked(useAgentTaskStore).mockReturnValue({
    tasksByAgent: tasks.length > 0 ? { installer: tasks } : {},
    isLoading: false,
    error: null,
    loadTasks,
    clearTasks: vi.fn(),
  })
  return { loadTasks }
}

describe('AgentTaskList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders collapsed panel and loads tasks on mount', () => {
    const { loadTasks } = setupStore()
    render(<AgentTaskList agentId="installer" />)
    expect(screen.getByText(/태스크/)).toBeTruthy()
    expect(screen.queryByText('태스크가 없습니다.')).toBeNull()
    expect(loadTasks).toHaveBeenCalledWith('installer')
  })

  it('expands panel on click', async () => {
    setupStore([])
    render(<AgentTaskList agentId="installer" />)
    fireEvent.click(screen.getByText(/태스크/))
    await waitFor(() => {
      expect(screen.getByText('태스크가 없습니다.')).toBeTruthy()
    })
  })

  it('renders task rows with content', async () => {
    setupStore(mockTasks)
    render(<AgentTaskList agentId="installer" />)
    fireEvent.click(screen.getByText(/태스크/))
    await waitFor(() => {
      expect(screen.getByText('패키지 설치해줘')).toBeTruthy()
      expect(screen.getByText('의존성 설치')).toBeTruthy()
    })
  })

  it('renders requester and status badges', async () => {
    setupStore(mockTasks)
    render(<AgentTaskList agentId="installer" />)
    fireEvent.click(screen.getByText(/태스크/))
    await waitFor(() => {
      expect(screen.getByText('사용자')).toBeTruthy()
      expect(screen.getByText('팀장')).toBeTruthy()
      expect(screen.getByText('완료')).toBeTruthy()
    })
  })

  it('shows summary badges with counts', () => {
    setupStore(mockTasks)
    render(<AgentTaskList agentId="installer" />)
    expect(screen.getByText(/성공 1/)).toBeTruthy()
    expect(screen.getByText(/진행중 1/)).toBeTruthy()
  })

  it('collapses panel on second click', async () => {
    setupStore(mockTasks)
    render(<AgentTaskList agentId="installer" />)
    fireEvent.click(screen.getByText(/태스크/))
    await waitFor(() => {
      expect(screen.getByText('패키지 설치해줘')).toBeTruthy()
    })
    fireEvent.click(screen.getByText(/태스크/))
    expect(screen.queryByText('패키지 설치해줘')).toBeNull()
  })
})
