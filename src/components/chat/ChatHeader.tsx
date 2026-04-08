import React from 'react'
import type { AgentId } from '../../types/agent'
import { AGENT_INFO } from '../../types/agent'
import type { ChatTarget } from '../../types/chat'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'

interface Props {
  target: ChatTarget
}

const DOT_COLOR: Record<string, string> = {
  supervisor: 'bg-blue-500',
  installer: 'bg-purple-500',
  file_manager: 'bg-green-500',
}

const STATUS_LABEL: Record<string, string> = {
  idle: '대기중',
  working: '작업중',
  waiting: '승인 대기',
  waiting_approval: '승인 대기',
}

export default function ChatHeader({ target }: Props): React.ReactElement {
  const { hiredAgents } = useAgentRegistryStore()
  const info = AGENT_INFO[target as AgentId]
  const name = info?.name ?? target
  const dotColor = DOT_COLOR[target] ?? 'bg-slate-500'

  const hiredAgent = hiredAgents.find((a) => a.agent_id === target)
  const status = hiredAgent?.status ?? 'idle'
  const statusLabel = STATUS_LABEL[status] ?? status
  const isWorking = status === 'working'

  return (
    <header className="flex flex-col border-b border-slate-700 bg-slate-900 shrink-0">
      <div className="flex items-center gap-3 px-6 py-3">
        <div className={`w-2.5 h-2.5 rounded-full ${dotColor} ${isWorking ? 'animate-pulse' : ''}`} />
        <h1 className="text-slate-100 font-semibold text-base">@{name}</h1>
        <span className={`text-xs px-2 py-0.5 rounded-full ${isWorking ? 'bg-amber-900 text-amber-300 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
          {statusLabel}
        </span>
        <span className="text-xs text-slate-500 ml-auto">Agentic RPG</span>
      </div>
    </header>
  )
}
