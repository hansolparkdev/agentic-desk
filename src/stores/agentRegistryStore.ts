import { create } from 'zustand'
import type { AgentCatalogItem, HiredAgentItem } from '../lib/api'
import { api } from '../lib/api'

interface AgentRegistryState {
  catalog: AgentCatalogItem[]
  hiredAgents: HiredAgentItem[]
  selectedAgentId: string | null
  isLoading: boolean
  error: string | null

  setSelectedAgent: (agentId: string | null) => void
  loadCatalog: () => Promise<void>
  loadHired: () => Promise<void>
  hire: (agentId: string) => Promise<void>
  fire: (agentId: string) => Promise<void>
  updateAgentStatus: (agentId: string, status: HiredAgentItem['status']) => void
}

export const useAgentRegistryStore = create<AgentRegistryState>((set) => ({
  catalog: [],
  hiredAgents: [],
  selectedAgentId: null,
  isLoading: false,
  error: null,

  setSelectedAgent: (agentId) => set({ selectedAgentId: agentId }),

  loadCatalog: async () => {
    set({ isLoading: true, error: null })
    try {
      const result = await api.getAgentCatalog()
      set({ catalog: result.agents })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load catalog' })
    } finally {
      set({ isLoading: false })
    }
  },

  loadHired: async () => {
    set({ isLoading: true, error: null })
    try {
      const result = await api.getHiredAgents()
      set({ hiredAgents: result.agents })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load hired agents' })
    } finally {
      set({ isLoading: false })
    }
  },

  hire: async (agentId) => {
    set({ isLoading: true, error: null })
    try {
      const result = await api.hireAgent(agentId)
      set((s) => ({ hiredAgents: [...s.hiredAgents, result.agent] }))
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to hire agent' })
    } finally {
      set({ isLoading: false })
    }
  },

  fire: async (agentId) => {
    set({ isLoading: true, error: null })
    try {
      await api.fireAgent(agentId)
      set((s) => ({
        hiredAgents: s.hiredAgents.filter((a) => a.agent_id !== agentId),
        selectedAgentId: s.selectedAgentId === agentId ? null : s.selectedAgentId,
      }))
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to fire agent' })
    } finally {
      set({ isLoading: false })
    }
  },

  updateAgentStatus: (agentId, status) =>
    set((s) => ({
      hiredAgents: s.hiredAgents.map((a) =>
        a.agent_id === agentId ? { ...a, status } : a
      ),
    })),
}))
