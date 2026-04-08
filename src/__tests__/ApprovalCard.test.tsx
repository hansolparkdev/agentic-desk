import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ApprovalCard from '../components/chat/ApprovalCard'
import type { ApprovalRequest } from '../types/agent'

const makeRequest = (riskLevel: ApprovalRequest['riskLevel']): ApprovalRequest => ({
  requestId: 'req-1',
  agentId: 'installer',
  riskLevel,
  command: 'docker install',
  description: 'Docker를 설치합니다',
  timestamp: new Date().toISOString(),
})

describe('ApprovalCard', () => {
  it('renders command and description', () => {
    render(
      <ApprovalCard
        request={makeRequest('medium')}
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />,
    )
    expect(screen.getByText('Docker를 설치합니다')).toBeTruthy()
    expect(screen.getByText('docker install')).toBeTruthy()
  })

  it('calls onApprove when approve button clicked', () => {
    const onApprove = vi.fn()
    render(
      <ApprovalCard
        request={makeRequest('medium')}
        onApprove={onApprove}
        onReject={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByText('승인'))
    expect(onApprove).toHaveBeenCalledTimes(1)
  })

  it('calls onReject when reject button clicked', () => {
    const onReject = vi.fn()
    render(
      <ApprovalCard
        request={makeRequest('high')}
        onApprove={vi.fn()}
        onReject={onReject}
      />,
    )
    fireEvent.click(screen.getByText('거부'))
    expect(onReject).toHaveBeenCalledTimes(1)
  })

  it('shows amber styles for medium risk', () => {
    const { container } = render(
      <ApprovalCard
        request={makeRequest('medium')}
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />,
    )
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('amber')
  })

  it('shows red styles for high risk', () => {
    const { container } = render(
      <ApprovalCard
        request={makeRequest('high')}
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />,
    )
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('red')
  })
})
