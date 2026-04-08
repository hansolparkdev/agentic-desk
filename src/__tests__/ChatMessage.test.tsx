import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ChatMessage from '../components/chat/ChatMessage'
import type { ChatMessage as ChatMessageType } from '../types/chat'

const userMessage: ChatMessageType = {
  id: 'msg-1',
  role: 'user',
  agentId: null,
  agentName: null,
  content: '안녕하세요',
  timestamp: new Date().toISOString(),
}

const agentMessage: ChatMessageType = {
  id: 'msg-2',
  role: 'agent',
  agentId: 'supervisor',
  agentName: '팀장',
  content: '무엇을 도와드릴까요?',
  timestamp: new Date().toISOString(),
}

const agentMessageNoId: ChatMessageType = {
  id: 'msg-3',
  role: 'agent',
  agentId: null,
  agentName: null,
  content: '시스템 메시지',
  timestamp: new Date().toISOString(),
}

describe('ChatMessage', () => {
  it('renders user message content', () => {
    render(<ChatMessage message={userMessage} />)
    expect(screen.getByText('안녕하세요')).toBeTruthy()
  })

  it('user message has justify-end layout', () => {
    const { container } = render(<ChatMessage message={userMessage} />)
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain('justify-end')
  })

  it('renders agent message content', () => {
    render(<ChatMessage message={agentMessage} />)
    expect(screen.getByText('무엇을 도와드릴까요?')).toBeTruthy()
  })

  it('renders agent name for agent message', () => {
    render(<ChatMessage message={agentMessage} />)
    expect(screen.getByText('팀장')).toBeTruthy()
  })

  it('renders agent icon initial', () => {
    render(<ChatMessage message={agentMessage} />)
    expect(screen.getByText('팀')).toBeTruthy()
  })

  it('renders agent message without agentId', () => {
    render(<ChatMessage message={agentMessageNoId} />)
    expect(screen.getByText('시스템 메시지')).toBeTruthy()
  })

  it('applies border-blue-500 for supervisor agent', () => {
    const { container } = render(<ChatMessage message={agentMessage} />)
    const html = container.innerHTML
    expect(html).toContain('border-blue-500')
  })

  it('renders timestamp for user message', () => {
    const { container } = render(<ChatMessage message={userMessage} />)
    const timestamps = container.querySelectorAll('.text-slate-500.text-xs')
    expect(timestamps.length).toBeGreaterThan(0)
  })

  it('renders timestamp for agent message', () => {
    const { container } = render(<ChatMessage message={agentMessage} />)
    const timestamps = container.querySelectorAll('.text-slate-500.text-xs')
    expect(timestamps.length).toBeGreaterThan(0)
  })

  it('shows "방금" for message just sent', () => {
    const recentMessage: ChatMessageType = {
      ...userMessage,
      timestamp: new Date().toISOString(),
    }
    render(<ChatMessage message={recentMessage} />)
    expect(screen.getByText('방금')).toBeTruthy()
  })
})
