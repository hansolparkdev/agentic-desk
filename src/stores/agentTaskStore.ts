import { create } from 'zustand'
import type { AgentTaskItem } from '../lib/api'
import { api } from '../lib/api'

interface AgentTaskState {
  tasksByAgent: Record<string, AgentTaskItem[]>
  isLoading: boolean
  error: string | null

  loadTasks: (agentId: string) => Promise<void>
  clearTasks: (agentId: string) => void
}

export const useAgentTaskStore = create<AgentTaskState>((set) => ({
  tasksByAgent: {},
  isLoading: false,
  error: null,

  loadTasks: async (agentId) => {
    set({ isLoading: true, error: null })
    try {
      const result = await api.getAgentTasks(agentId)
      set((s) => ({
        tasksByAgent: { ...s.tasksByAgent, [agentId]: result.tasks },
      }))
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load tasks' })
    } finally {
      set({ isLoading: false })
    }
  },

  clearTasks: async (agentId) => {
    await api.clearAgentTasks(agentId)
    set((s) => {
      const next = { ...s.tasksByAgent }
      delete next[agentId]
      return { tasksByAgent: next }
    })
  },
}))
