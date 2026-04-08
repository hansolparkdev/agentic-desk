import React from 'react'
import AgentListItem from './AgentListItem'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'
import { useChatStore } from '../../stores/chatStore'
import type { ChatTarget } from '../../types/chat'

interface Props {
  isExpanded: boolean
}

export default function AgentListPanel({ isExpanded }: Props): React.ReactElement {
  const { hiredAgents, selectedAgentId, setSelectedAgent } = useAgentRegistryStore()
  const { setTarget } = useChatStore()

  const handleSelect = (agentId: string) => {
    setSelectedAgent(agentId)
    setTarget(agentId as ChatTarget)
  }

  if (hiredAgents.length === 0) {
    return isExpanded ? (
      <div className="px-3 py-4 text-sm text-slate-400 text-center">
        고용된 에이전트가 없습니다.
        <br />
        마켓에서 에이전트를 고용하세요.
      </div>
    ) : <div />
  }

  return (
    <div className="flex flex-col gap-1 px-2">
      {hiredAgents.map((agent) => (
        <AgentListItem
          key={agent.agent_id}
          agent={agent}
          isSelected={selectedAgentId === agent.agent_id}
          isExpanded={isExpanded}
          onSelect={handleSelect}
        />
      ))}
    </div>
  )
}
