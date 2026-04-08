import React, { useEffect, useRef, useState } from 'react'
import SvgCharacter from './sprites/SvgCharacter'
import SpeechBubble from './SpeechBubble'
import { useGameStore } from '../../stores/gameStore'
import type { AgentPosition } from '../../types/game'

interface Props {
  agentId: string
  agentName: string
  status: 'idle' | 'working' | 'waiting_approval'
  position: AgentPosition
  onClick: (agentId: string) => void
}

export default function CharacterSprite({
  agentId,
  agentName,
  status,
  position,
  onClick,
}: Props): React.ReactElement {
  const { setAgentMoving } = useGameStore()
  const [isHovered, setIsHovered] = useState(false)
  const divRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = divRef.current
    if (!el) return
    const handleEnd = () => setAgentMoving(agentId, false)
    el.addEventListener('transitionend', handleEnd)
    return () => el.removeEventListener('transitionend', handleEnd)
  }, [agentId, setAgentMoving])

  const { x, y } = position.current
  const isWorking = status === 'working'
  const role = agentId as 'supervisor' | 'installer' | 'file_manager' | 'db'

  return (
    <div
      ref={divRef}
      role="button"
      tabIndex={0}
      aria-label={`${agentName} - ${status}`}
      className="absolute cursor-pointer select-none group"
      style={{
        transform: `translate(${x - 20}px, ${y - 20}px)`,
        transition: 'transform 0.8s ease-in-out',
        willChange: 'transform',
        zIndex: 10,
      }}
      onClick={() => onClick(agentId)}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick(agentId) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 상태 표시 링 */}
      <div
        className={`absolute -inset-1 rounded-full ${isWorking ? 'ring-2 ring-amber-400/50 animate-pulse' : 'ring-1 ring-transparent group-hover:ring-blue-400/40'} transition-all`}
      />
      {/* 이름 태그 */}
      <div
        className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap"
        style={{ fontSize: 9, color: '#94A3B8', fontWeight: 600 }}
      >
        {agentName}
      </div>
      <SvgCharacter role={role} size={40} isWorking={isWorking} />
      {/* 상태 도트 */}
      <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full ${isWorking ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
      {isHovered && <SpeechBubble agentId={agentId} />}
    </div>
  )
}
