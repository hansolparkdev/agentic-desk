import { create } from 'zustand'
import type { ApprovalRequest } from '../types/agent'
import { api } from '../lib/api'

interface ApprovalState {
  pending: ApprovalRequest[]
  addRequest: (req: ApprovalRequest) => void
  removeRequest: (requestId: string) => void
  respond: (requestId: string, approved: boolean, token: string) => Promise<void>
}

export const useApprovalStore = create<ApprovalState>((set) => ({
  pending: [],

  addRequest: (req) =>
    set((s) => ({ pending: [...s.pending, req] })),

  removeRequest: (requestId) =>
    set((s) => ({ pending: s.pending.filter((r) => r.requestId !== requestId) })),

  respond: async (requestId, approved, token) => {
    await api.respondApproval(token, requestId, { approved })
    set((s) => ({ pending: s.pending.filter((r) => r.requestId !== requestId) }))
  },
}))
