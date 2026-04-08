import { create } from 'zustand'
import type { AppMode, AgentPosition } from '../types/game'
import { DESK_CONFIGS, BOSS_ROOM_CALL_POSITION } from '../types/game'

function buildInitialPositions(): Record<string, AgentPosition> {
  const positions: Record<string, AgentPosition> = {}
  for (const desk of DESK_CONFIGS) {
    const pos = { x: desk.deskX, y: desk.deskY }
    positions[desk.agentId] = {
      current: { ...pos },
      desk: { ...pos },
      isMoving: false,
    }
  }
  return positions
}

interface GameStoreState {
  mode: AppMode
  agentPositions: Record<string, AgentPosition>
  setMode: (mode: AppMode) => void
  moveAgentTo: (agentId: string, target: { x: number; y: number }) => void
  returnAgentToDesk: (agentId: string) => void
  setAgentMoving: (agentId: string, isMoving: boolean) => void
  handleAgentStatus: (agentId: string, status: 'working' | 'idle', delegatedTo?: string | null) => void
  callToBossRoom: (agentId: string) => void
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  mode: 'gpt',
  agentPositions: buildInitialPositions(),

  setMode: (mode) => set({ mode }),

  moveAgentTo: (agentId, target) =>
    set((s) => ({
      agentPositions: {
        ...s.agentPositions,
        [agentId]: {
          ...s.agentPositions[agentId],
          current: { ...target },
          isMoving: true,
        },
      },
    })),

  returnAgentToDesk: (agentId) => {
    const desk = DESK_CONFIGS.find((d) => d.agentId === agentId)
    if (!desk) return
    get().moveAgentTo(agentId, { x: desk.deskX, y: desk.deskY })
  },

  setAgentMoving: (agentId, isMoving) =>
    set((s) => ({
      agentPositions: {
        ...s.agentPositions,
        [agentId]: { ...s.agentPositions[agentId], isMoving },
      },
    })),

  handleAgentStatus: (agentId, status, delegatedTo) => {
    const { moveAgentTo, returnAgentToDesk } = get()
    if (delegatedTo) {
      const delegatedDesk = DESK_CONFIGS.find((d) => d.agentId === delegatedTo)
      if (delegatedDesk) {
        moveAgentTo(agentId, { x: delegatedDesk.deskX, y: delegatedDesk.deskY })
      }
    } else if (status === 'working') {
      returnAgentToDesk(agentId)
    }
    // idle 시에는 이동하지 않음 — chat_stream 시 사장실로 이동
  },

  callToBossRoom: (agentId) => {
    get().moveAgentTo(agentId, BOSS_ROOM_CALL_POSITION)
  },
}))
