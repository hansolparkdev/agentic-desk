import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../stores/gameStore'
import { DESK_CONFIGS } from '../types/game'

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.setState({
      mode: 'gpt',
      agentPositions: {},
    })
  })

  it('초기 모드는 gpt이다', () => {
    expect(useGameStore.getState().mode).toBe('gpt')
  })

  it('setMode로 모드를 game으로 변경한다', () => {
    useGameStore.getState().setMode('game')
    expect(useGameStore.getState().mode).toBe('game')
  })

  it('setMode로 모드를 gpt로 되돌린다', () => {
    useGameStore.getState().setMode('game')
    useGameStore.getState().setMode('gpt')
    expect(useGameStore.getState().mode).toBe('gpt')
  })

  it('moveAgentTo로 에이전트 좌표를 변경한다', () => {
    const desk = DESK_CONFIGS[0]
    useGameStore.setState({
      agentPositions: {
        [desk.agentId]: {
          current: { x: desk.deskX, y: desk.deskY },
          desk: { x: desk.deskX, y: desk.deskY },
          isMoving: false,
        },
      },
    })
    useGameStore.getState().moveAgentTo(desk.agentId, { x: 200, y: 140 })
    const pos = useGameStore.getState().agentPositions[desk.agentId]
    expect(pos.current).toEqual({ x: 200, y: 140 })
    expect(pos.isMoving).toBe(true)
  })

  it('returnAgentToDesk로 에이전트가 책상으로 돌아간다', () => {
    const desk = DESK_CONFIGS.find((d) => d.agentId === 'supervisor')!
    useGameStore.setState({
      agentPositions: {
        supervisor: {
          current: { x: 200, y: 140 },
          desk: { x: desk.deskX, y: desk.deskY },
          isMoving: false,
        },
      },
    })
    useGameStore.getState().returnAgentToDesk('supervisor')
    const pos = useGameStore.getState().agentPositions['supervisor']
    expect(pos.current).toEqual({ x: desk.deskX, y: desk.deskY })
  })

  it('handleAgentStatus working + delegatedTo: supervisor가 delegated 에이전트 자리로 이동한다', () => {
    useGameStore.setState({
      agentPositions: {
        supervisor: {
          current: { x: 440, y: 50 },
          desk: { x: 440, y: 50 },
          isMoving: false,
        },
      },
    })
    useGameStore.getState().handleAgentStatus('supervisor', 'working', 'installer')
    const installerDesk = DESK_CONFIGS.find((d) => d.agentId === 'installer')!
    const pos = useGameStore.getState().agentPositions['supervisor']
    expect(pos.current).toEqual({ x: installerDesk.deskX, y: installerDesk.deskY })
  })

  it('setAgentMoving으로 isMoving을 변경한다', () => {
    useGameStore.setState({
      agentPositions: {
        supervisor: {
          current: { x: 440, y: 50 },
          desk: { x: 440, y: 50 },
          isMoving: true,
        },
      },
    })
    useGameStore.getState().setAgentMoving('supervisor', false)
    expect(useGameStore.getState().agentPositions['supervisor'].isMoving).toBe(false)
  })
})
