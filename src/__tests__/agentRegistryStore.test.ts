import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAgentRegistryStore } from '../stores/agentRegistryStore'

const { mockCatalog, mockHiredAgent } = vi.hoisted(() => ({
  mockCatalog: [
    {
      agent_id: 'supervisor',
      name: '팀장',
      description: '팀장 에이전트',
      capabilities: ['업무 분석'],
      tools: ['route'],
      risk_level: 'low' as const,
    },
  ],
  mockHiredAgent: {
    id: 1,
    agent_id: 'supervisor',
    name: '팀장',
    description: '팀장 에이전트',
    capabilities: ['업무 분석'],
    tools: ['route'],
    risk_level: 'low' as const,
    status: 'idle' as const,
    hired_at: new Date().toISOString(),
  },
}))

vi.mock('../lib/api', () => ({
  api: {
    getAgentCatalog: vi.fn().mockResolvedValue({ agents: mockCatalog }),
    getHiredAgents: vi.fn().mockResolvedValue({ agents: [] }),
    hireAgent: vi.fn().mockResolvedValue({ agent: mockHiredAgent, message: '고용 완료' }),
    fireAgent: vi.fn().mockResolvedValue({ message: '해고 완료' }),
    getAgentDetail: vi.fn().mockResolvedValue(mockCatalog[0]),
  },
}))

describe('agentRegistryStore', () => {
  beforeEach(() => {
    useAgentRegistryStore.setState({
      catalog: [],
      hiredAgents: [],
      selectedAgentId: null,
      isLoading: false,
      error: null,
    })
  })

  it('setSelectedAgent changes selectedAgentId', () => {
    useAgentRegistryStore.getState().setSelectedAgent('supervisor')
    expect(useAgentRegistryStore.getState().selectedAgentId).toBe('supervisor')
  })

  it('loadCatalog fetches and sets catalog', async () => {
    await useAgentRegistryStore.getState().loadCatalog()
    expect(useAgentRegistryStore.getState().catalog).toHaveLength(1)
    expect(useAgentRegistryStore.getState().catalog[0].agent_id).toBe('supervisor')
  })

  it('loadHired fetches hired agents', async () => {
    await useAgentRegistryStore.getState().loadHired()
    expect(useAgentRegistryStore.getState().hiredAgents).toEqual([])
  })

  it('hire adds agent to hiredAgents', async () => {
    await useAgentRegistryStore.getState().hire('supervisor')
    const hired = useAgentRegistryStore.getState().hiredAgents
    expect(hired).toHaveLength(1)
    expect(hired[0].agent_id).toBe('supervisor')
  })

  it('fire removes agent from hiredAgents', async () => {
    useAgentRegistryStore.setState({ hiredAgents: [mockHiredAgent] })
    await useAgentRegistryStore.getState().fire('supervisor')
    expect(useAgentRegistryStore.getState().hiredAgents).toHaveLength(0)
  })

  it('fire also clears selectedAgentId if same agent', async () => {
    useAgentRegistryStore.setState({
      hiredAgents: [mockHiredAgent],
      selectedAgentId: 'supervisor',
    })
    await useAgentRegistryStore.getState().fire('supervisor')
    expect(useAgentRegistryStore.getState().selectedAgentId).toBeNull()
  })

  it('updateAgentStatus changes status', () => {
    useAgentRegistryStore.setState({ hiredAgents: [mockHiredAgent] })
    useAgentRegistryStore.getState().updateAgentStatus('supervisor', 'working')
    const agent = useAgentRegistryStore.getState().hiredAgents[0]
    expect(agent.status).toBe('working')
  })
})
