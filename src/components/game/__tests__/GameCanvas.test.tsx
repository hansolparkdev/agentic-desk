import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import GameCanvas from '../GameCanvas'
import type { HiredAgentItem } from '../../../lib/api'
import { useAgentRegistryStore } from '../../../stores/agentRegistryStore'
import { useGameStore } from '../../../stores/gameStore'
import { useChatStore } from '../../../stores/chatStore'
import { DESK_CONFIGS } from '../../../types/game'

vi.mock('../../../stores/agentRegistryStore')
vi.mock('../../../stores/gameStore')
vi.mock('../../../stores/chatStore')
vi.mock('../../../stores/agentTaskStore', () => ({
  useAgentTaskStore: vi.fn(() => ({ tasksByAgent: {} })),
}))

const mockMoveAgentTo = vi.fn()
const mockSetTarget = vi.fn()
const mockSetSelectedAgent = vi.fn()

function buildPositions() {
  const pos: Record<string, { current: {x:number;y:number}; desk: {x:number;y:number}; isMoving: boolean }> = {}
  for (const d of DESK_CONFIGS) {
    pos[d.agentId] = { current: { x: d.deskX, y: d.deskY }, desk: { x: d.deskX, y: d.deskY }, isMoving: false }
  }
  return pos
}

function setupMocks(hiredAgents: HiredAgentItem[] = []) {
  vi.mocked(useAgentRegistryStore).mockReturnValue({
    hiredAgents,
    catalog: [],
    selectedAgentId: null,
    isLoading: false,
    error: null,
    setSelectedAgent: mockSetSelectedAgent,
    loadCatalog: vi.fn(),
    loadHired: vi.fn(),
    hire: vi.fn(),
    fire: vi.fn(),
    updateAgentStatus: vi.fn(),
  })

  vi.mocked(useGameStore).mockReturnValue({
    mode: 'game',
    agentPositions: buildPositions(),
    setMode: vi.fn(),
    moveAgentTo: mockMoveAgentTo,
    returnAgentToDesk: vi.fn(),
    setAgentMoving: vi.fn(),
    handleAgentStatus: vi.fn(),
  })

  vi.mocked(useChatStore).mockReturnValue({
    messages: [],
    streamingMessage: null,
    target: 'supervisor',
    isSending: false,
    setTarget: mockSetTarget,
    addMessage: vi.fn(),
    appendStreamChunk: vi.fn(),
    finalizeStream: vi.fn(),
    sendMessage: vi.fn(),
    loadHistory: vi.fn(),
    handleAgentStatus: vi.fn(),
    handleChatComplete: vi.fn(),
  })
}

describe('GameCanvas', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setupMocks()
  })

  it('BossSprite가 항상 렌더된다', () => {
    render(<GameCanvas />)
    const boss = screen.getByLabelText('사장')
    expect(boss).not.toBeNull()
  })

  it('고용된 에이전트만 CharacterSprite로 렌더된다', () => {
    setupMocks([
      {
        id: 1, agent_id: 'supervisor', name: '팀장',
        description: '', capabilities: [], tools: [],
        risk_level: 'low', status: 'idle', hired_at: new Date().toISOString(),
      },
    ])
    render(<GameCanvas />)
    expect(screen.getByRole('button', { name: /팀장/ })).not.toBeNull()
  })

  it('에이전트 클릭 시 setSelectedAgent, setTarget, moveAgentTo가 호출된다', () => {
    setupMocks([
      {
        id: 1, agent_id: 'supervisor', name: '팀장',
        description: '', capabilities: [], tools: [],
        risk_level: 'low', status: 'idle', hired_at: new Date().toISOString(),
      },
    ])
    render(<GameCanvas />)
    const btn = screen.getByRole('button', { name: /팀장/ })
    fireEvent.click(btn)
    expect(mockSetSelectedAgent).toHaveBeenCalledWith('supervisor')
    expect(mockSetTarget).toHaveBeenCalledWith('supervisor')
    expect(mockMoveAgentTo).toHaveBeenCalledWith('supervisor', { x: 200, y: 140 })
  })

  it('고용된 에이전트가 없으면 CharacterSprite가 렌더되지 않는다', () => {
    render(<GameCanvas />)
    const buttons = screen.queryAllByRole('button', { name: /팀장|설치|파일/ })
    expect(buttons.length).toBe(0)
  })
})
