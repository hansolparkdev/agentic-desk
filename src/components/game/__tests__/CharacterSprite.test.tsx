import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CharacterSprite from '../CharacterSprite'
import type { AgentPosition } from '../../../types/game'
import { useGameStore } from '../../../stores/gameStore'

vi.mock('../../../stores/gameStore', () => ({
  useGameStore: vi.fn(),
}))

vi.mock('../../../stores/agentTaskStore', () => ({
  useAgentTaskStore: vi.fn(() => ({ tasksByAgent: {} })),
}))

const mockSetAgentMoving = vi.fn()

const defaultPosition: AgentPosition = {
  current: { x: 100, y: 100 },
  desk: { x: 100, y: 100 },
  isMoving: false,
}

beforeEach(() => {
  vi.mocked(useGameStore).mockReturnValue({
    mode: 'game',
    agentPositions: {},
    setMode: vi.fn(),
    moveAgentTo: vi.fn(),
    returnAgentToDesk: vi.fn(),
    setAgentMoving: mockSetAgentMoving,
    handleAgentStatus: vi.fn(),
  })
})

describe('CharacterSprite', () => {
  it('에이전트 이름이 aria-label에 포함된다', () => {
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={vi.fn()}
      />
    )
    expect(screen.getByRole('button', { name: /팀장/ })).not.toBeNull()
  })

  it('클릭 시 onClick 핸들러가 호출된다', () => {
    const onClick = vi.fn()
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={onClick}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /팀장/ }))
    expect(onClick).toHaveBeenCalledWith('supervisor')
  })

  it('position.current에 따라 transform translate가 적용된다', () => {
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={{ ...defaultPosition, current: { x: 200, y: 140 } }}
        onClick={vi.fn()}
      />
    )
    const el = screen.getByRole('button', { name: /팀장/ })
    expect(el.style.transform).toContain('translate(180px, 120px)')
  })

  it('SVG 캐릭터가 렌더된다', () => {
    const { container } = render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={vi.fn()}
      />
    )
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('Enter 키 입력 시 onClick 핸들러가 호출된다', () => {
    const onClick = vi.fn()
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={onClick}
      />
    )
    const btn = screen.getByRole('button', { name: /팀장/ })
    fireEvent.keyDown(btn, { key: 'Enter' })
    expect(onClick).toHaveBeenCalledWith('supervisor')
  })

  it('Enter 외 키 입력 시 onClick 핸들러가 호출되지 않는다', () => {
    const onClick = vi.fn()
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={onClick}
      />
    )
    const btn = screen.getByRole('button', { name: /팀장/ })
    fireEvent.keyDown(btn, { key: 'Space' })
    expect(onClick).not.toHaveBeenCalled()
  })

  it('hover 시 SpeechBubble이 표시된다', () => {
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={vi.fn()}
      />
    )
    const btn = screen.getByRole('button', { name: /팀장/ })
    fireEvent.mouseEnter(btn)
    expect(screen.queryByText('대기중')).not.toBeNull()
  })

  it('hover 해제 시 SpeechBubble이 숨겨진다', () => {
    render(
      <CharacterSprite
        agentId="supervisor"
        agentName="팀장"
        status="idle"
        position={defaultPosition}
        onClick={vi.fn()}
      />
    )
    const btn = screen.getByRole('button', { name: /팀장/ })
    fireEvent.mouseEnter(btn)
    fireEvent.mouseLeave(btn)
    expect(screen.queryByText('대기중')).toBeNull()
  })
})
