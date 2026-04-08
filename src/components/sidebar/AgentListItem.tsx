import React from 'react'
import type { HiredAgentItem } from '../../lib/api'

interface Props {
  agent: HiredAgentItem
  isSelected: boolean
  isExpanded: boolean
  onSelect: (agentId: string) => void
}

const STATUS_CLASSES: Record<HiredAgentItem['status'], string> = {
  idle: 'bg-slate-500',
  working: 'bg-emerald-500 animate-pulse',
  waiting: 'bg-amber-500 animate-pulse',
}

const STATUS_LABELS: Record<HiredAgentItem['status'], string> = {
  idle: '대기중',
  working: '작업중',
  waiting: '승인대기',
}

export default function AgentListItem({ agent, isSelected, isExpanded, onSelect }: Props): React.ReactElement {
  return (
    <button
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
        isSelected ? 'bg-slate-700' : 'hover:bg-slate-800'
      }`}
      onClick={() => onSelect(agent.agent_id)}
      aria-label={agent.name}
    >
      <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center shrink-0 text-sm font-bold text-white">
        {agent.name.charAt(0)}
      </div>
      {isExpanded && (
        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-medium text-slate-100 truncate">{agent.name}</div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_CLASSES[agent.status]}`} />
            <span className="text-xs text-slate-400">{STATUS_LABELS[agent.status]}</span>
          </div>
        </div>
      )}
    </button>
  )
}
