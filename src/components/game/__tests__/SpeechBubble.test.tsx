import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import SpeechBubble from '../SpeechBubble'
import { useAgentTaskStore } from '../../../stores/agentTaskStore'

vi.mock('../../../stores/agentTaskStore', () => ({
  useAgentTaskStore: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(useAgentTaskStore).mockImplementation((selector) => {
    if (typeof selector === 'function') {
      return selector({ tasksByAgent: {}, isLoading: false, error: null, loadTasks: vi.fn(), clearTasks: vi.fn() })
    }
    return { tasksByAgent: {}, isLoading: false, error: null, loadTasks: vi.fn(), clearTasks: vi.fn() }
  })
})

describe('SpeechBubble', () => {
  it('task 없을 때 "대기중"을 표시한다', () => {
    render(<SpeechBubble agentId="supervisor" />)
    expect(screen.getByText('대기중')).not.toBeNull()
  })

  it('task 있을 때 task 텍스트를 표시한다', () => {
    vi.mocked(useAgentTaskStore).mockImplementation((selector) => {
      const state = {
        tasksByAgent: {
          supervisor: [
            { id: 1, agent_id: 'supervisor', requester: 'user' as const, content: '파일 목록 조회', status: 'running' as const, created_at: new Date().toISOString(), completed_at: null },
          ],
        },
        isLoading: false, error: null, loadTasks: vi.fn(), clearTasks: vi.fn(),
      }
      if (typeof selector === 'function') return selector(state)
      return state
    })
    render(<SpeechBubble agentId="supervisor" />)
    expect(screen.getByText('파일 목록 조회')).not.toBeNull()
  })

  it('30자 초과 텍스트는 말줄임 처리된다', () => {
    const longText = 'a'.repeat(40)
    vi.mocked(useAgentTaskStore).mockImplementation((selector) => {
      const state = {
        tasksByAgent: {
          supervisor: [
            { id: 1, agent_id: 'supervisor', requester: 'user' as const, content: longText, status: 'running' as const, created_at: new Date().toISOString(), completed_at: null },
          ],
        },
        isLoading: false, error: null, loadTasks: vi.fn(), clearTasks: vi.fn(),
      }
      if (typeof selector === 'function') return selector(state)
      return state
    })
    render(<SpeechBubble agentId="supervisor" />)
    const text = screen.getByText(/\.\.\./)
    expect(text.textContent?.length).toBeLessThanOrEqual(33)
  })
})
