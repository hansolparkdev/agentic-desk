import React, { useState } from 'react'
import type { AgentCatalogItem } from '../../lib/api'
import AgentDetailModal from './AgentDetailModal'

interface Props {
  agent: AgentCatalogItem
  isHired: boolean
  onHire: (agentId: string) => void
}

const RISK_CLASSES: Record<AgentCatalogItem['risk_level'], string> = {
  low: 'text-emerald-400',
  medium: 'text-amber-400',
  high: 'text-red-400',
}

export default function MarketAgentCard({ agent, isHired, onHire }: Props): React.ReactElement {
  const [showDetail, setShowDetail] = useState(false)

  return (
    <>
      <div className="bg-slate-800 hover:bg-slate-700 rounded-lg p-4 transition-colors">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">{agent.name}</h3>
            <span className={`text-xs ${RISK_CLASSES[agent.risk_level]}`}>
              위험도: {agent.risk_level}
            </span>
          </div>
          <button
            onClick={() => setShowDetail(true)}
            className="text-xs text-slate-400 hover:text-slate-200 underline"
          >
            상세보기
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-3 line-clamp-2">{agent.description}</p>
        <button
          onClick={() => onHire(agent.agent_id)}
          disabled={isHired}
          className={`w-full py-1.5 text-xs font-medium rounded transition-colors ${
            isHired
              ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {isHired ? '고용됨' : '고용하기'}
        </button>
      </div>
      {showDetail && (
        <AgentDetailModal
          agent={agent}
          isHired={isHired}
          onClose={() => setShowDetail(false)}
        />
      )}
    </>
  )
}
