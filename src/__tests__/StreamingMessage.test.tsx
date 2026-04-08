import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StreamingMessage from '../components/chat/StreamingMessage'

describe('StreamingMessage', () => {
  it('renders streaming content text', () => {
    render(<StreamingMessage agentId="supervisor" content="응답 생성 중..." />)
    expect(screen.getByText('응답 생성 중...')).toBeTruthy()
  })

  it('renders agent name from AGENT_INFO', () => {
    render(<StreamingMessage agentId="supervisor" content="내용" />)
    expect(screen.getByText('팀장')).toBeTruthy()
  })

  it('renders installer agent name', () => {
    render(<StreamingMessage agentId="installer" content="설치 중" />)
    expect(screen.getByText('설치 에이전트')).toBeTruthy()
  })

  it('renders file_manager agent name', () => {
    render(<StreamingMessage agentId="file_manager" content="파일 처리" />)
    expect(screen.getByText('파일 에이전트')).toBeTruthy()
  })

  it('falls back to agentId when unknown', () => {
    render(<StreamingMessage agentId="unknown_agent" content="알 수 없음" />)
    expect(screen.getByText('unknown_agent')).toBeTruthy()
  })

  it('shows blue border for supervisor', () => {
    const { container } = render(<StreamingMessage agentId="supervisor" content="내용" />)
    expect(container.innerHTML).toContain('border-blue-500')
  })

  it('shows purple border for installer', () => {
    const { container } = render(<StreamingMessage agentId="installer" content="내용" />)
    expect(container.innerHTML).toContain('border-purple-500')
  })

  it('renders pulsing cursor element', () => {
    const { container } = render(<StreamingMessage agentId="supervisor" content="내용" />)
    const cursor = container.querySelector('.animate-pulse')
    expect(cursor).toBeTruthy()
  })
})
