import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from '@testing-library/react'

vi.mock('../lib/api', () => ({
  api: {
    respondApproval: vi.fn(),
  },
}))

import { api } from '../lib/api'
import { useApprovalStore } from '../stores/approvalStore'
import type { ApprovalRequest } from '../types/agent'

const mockApi = api as unknown as {
  respondApproval: ReturnType<typeof vi.fn>
}

const makeRequest = (id: string): ApprovalRequest => ({
  requestId: id,
  agentId: 'installer',
  riskLevel: 'medium',
  command: 'brew install node',
  description: 'Node.js를 설치합니다',
  timestamp: new Date().toISOString(),
})

beforeEach(() => {
  useApprovalStore.setState({ pending: [] })
  vi.clearAllMocks()
})

describe('approvalStore', () => {
  it('addRequest adds a request to pending', () => {
    const req = makeRequest('req-1')
    useApprovalStore.getState().addRequest(req)
    expect(useApprovalStore.getState().pending).toHaveLength(1)
    expect(useApprovalStore.getState().pending[0].requestId).toBe('req-1')
  })

  it('addRequest accumulates multiple requests', () => {
    useApprovalStore.getState().addRequest(makeRequest('req-1'))
    useApprovalStore.getState().addRequest(makeRequest('req-2'))
    expect(useApprovalStore.getState().pending).toHaveLength(2)
  })

  it('removeRequest removes the matching request', () => {
    useApprovalStore.getState().addRequest(makeRequest('req-1'))
    useApprovalStore.getState().addRequest(makeRequest('req-2'))
    useApprovalStore.getState().removeRequest('req-1')
    const pending = useApprovalStore.getState().pending
    expect(pending).toHaveLength(1)
    expect(pending[0].requestId).toBe('req-2')
  })

  it('respond calls api and removes the request', async () => {
    mockApi.respondApproval.mockResolvedValue(undefined)
    useApprovalStore.getState().addRequest(makeRequest('req-1'))

    await act(async () => {
      await useApprovalStore.getState().respond('req-1', true, 'token-abc')
    })

    expect(mockApi.respondApproval).toHaveBeenCalledWith('token-abc', 'req-1', { approved: true })
    expect(useApprovalStore.getState().pending).toHaveLength(0)
  })

  it('respond with approved=false calls api correctly', async () => {
    mockApi.respondApproval.mockResolvedValue(undefined)
    useApprovalStore.getState().addRequest(makeRequest('req-2'))

    await act(async () => {
      await useApprovalStore.getState().respond('req-2', false, 'token-abc')
    })

    expect(mockApi.respondApproval).toHaveBeenCalledWith('token-abc', 'req-2', { approved: false })
    expect(useApprovalStore.getState().pending).toHaveLength(0)
  })
})
