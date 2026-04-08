import React from 'react'
import type { AgentCatalogItem } from '../../lib/api'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'

interface Props {
  agent: AgentCatalogItem
  isHired: boolean
  onClose: () => void
}

const RISK_LABELS: Record<AgentCatalogItem['risk_level'], string> = {
  low: '낮음',
  medium: '보통',
  high: '높음',
}

const RISK_CLASSES: Record<AgentCatalogItem['risk_level'], string> = {
  low: 'text-emerald-400',
  medium: 'text-amber-400',
  high: 'text-red-400',
}

export default function AgentDetailModal({ agent, isHired, onClose }: Props): React.ReactElement {
  const { hire, fire } = useAgentRegistryStore()

  const handleHire = async () => {
    if (!confirm(`${agent.name}을(를) 고용하시겠습니까?`)) return
    await hire(agent.agent_id)
    onClose()
  }

  const handleFire = async () => {
    if (!confirm(`${agent.name}을(를) 해고하시겠습니까?`)) return
    await fire(agent.agent_id)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 rounded-xl p-6 w-96 max-w-full mx-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100">{agent.name}</h2>
            <span className={`text-sm ${RISK_CLASSES[agent.risk_level]}`}>
              위험도: {RISK_LABELS[agent.risk_level]}
            </span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 text-xl leading-none">
            ×
          </button>
        </div>
        <p className="text-sm text-slate-300 mb-4">{agent.description}</p>
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-slate-400 uppercase mb-2">능력</h3>
          <div className="flex flex-wrap gap-1.5">
            {agent.capabilities.map((cap) => (
              <span key={cap} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                {cap}
              </span>
            ))}
          </div>
        </div>
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-slate-400 uppercase mb-2">도구</h3>
          <div className="flex flex-wrap gap-1.5">
            {agent.tools.map((tool) => (
              <span key={tool} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-mono">
                {tool}
              </span>
            ))}
          </div>
        </div>
        {isHired ? (
          <button
            onClick={handleFire}
            className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            해고하기
          </button>
        ) : (
          <button
            onClick={handleHire}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            고용하기
          </button>
        )}
      </div>
    </div>
  )
}
