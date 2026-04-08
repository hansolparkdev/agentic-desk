import React, { useEffect } from 'react'
import MarketAgentCard from './MarketAgentCard'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'

interface Props {
  isExpanded: boolean
}

export default function MarketPanel({ isExpanded }: Props): React.ReactElement {
  const { catalog, hiredAgents, isLoading, hire, loadCatalog } = useAgentRegistryStore()

  useEffect(() => {
    if (catalog.length === 0) {
      loadCatalog()
    }
  }, [catalog.length, loadCatalog])

  const hiredIds = new Set(hiredAgents.map((a) => a.agent_id))

  const handleHire = async (agentId: string) => {
    if (!confirm('이 에이전트를 고용하시겠습니까?')) return
    await hire(agentId)
  }

  if (!isExpanded) {
    return <div className="px-2 text-xs text-slate-400 text-center">마켓</div>
  }

  if (isLoading && catalog.length === 0) {
    return <div className="px-3 py-4 text-sm text-slate-400 text-center">로딩 중...</div>
  }

  return (
    <div className="flex flex-col gap-3 px-3 overflow-y-auto">
      <h2 className="text-xs font-semibold text-slate-400 uppercase">에이전트 마켓</h2>
      {catalog.map((agent) => (
        <MarketAgentCard
          key={agent.agent_id}
          agent={agent}
          isHired={hiredIds.has(agent.agent_id)}
          onHire={handleHire}
        />
      ))}
    </div>
  )
}
