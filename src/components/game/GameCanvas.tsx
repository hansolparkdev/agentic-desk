import React from 'react'
import OfficeMap from './OfficeMap'
import BossSprite from './BossSprite'
import CharacterSprite from './CharacterSprite'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'
import { useGameStore } from '../../stores/gameStore'
import { useChatStore } from '../../stores/chatStore'
import { AGENT_INFO } from '../../types/agent'
import type { AgentId } from '../../types/agent'
import type { ChatTarget } from '../../types/chat'

export default function GameCanvas(): React.ReactElement {
  const { hiredAgents } = useAgentRegistryStore()
  const { agentPositions, moveAgentTo } = useGameStore()
  const { setTarget } = useChatStore()
  const { setSelectedAgent } = useAgentRegistryStore()

  const workingAgents = new Set(
    hiredAgents.filter((a) => a.status === 'working').map((a) => a.agent_id)
  )

  const { selectedAgentId } = useAgentRegistryStore()
  const { returnAgentToDesk } = useGameStore()

  const handleAgentClick = (agentId: string) => {
    if (selectedAgentId && selectedAgentId !== agentId) {
      const prev = hiredAgents.find((a) => a.agent_id === selectedAgentId)
      if (prev && prev.status !== 'working') {
        returnAgentToDesk(selectedAgentId)
      }
    }
    setSelectedAgent(agentId)
    setTarget(agentId as ChatTarget)
    const bossRoomPos = { x: 200, y: 140 }
    moveAgentTo(agentId, bossRoomPos)
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-900 overflow-auto p-4">
      <OfficeMap workingAgents={workingAgents}>
        <BossSprite />
        {hiredAgents.map((agent) => {
          const id = agent.agent_id as AgentId
          const info = AGENT_INFO[id]
          const position = agentPositions[agent.agent_id]
          if (!position) return null

          return (
            <CharacterSprite
              key={agent.agent_id}
              agentId={agent.agent_id}
              agentName={info?.name ?? agent.agent_id}
              status={agent.status as 'idle' | 'working' | 'waiting_approval'}
              position={position}
              onClick={handleAgentClick}
            />
          )
        })}
      </OfficeMap>
    </div>
  )
}
