import React from 'react'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'
import { AGENT_INFO } from '../../types/agent'
import type { AgentId } from '../../types/agent'

const STATUS_LABEL: Record<string, string> = {
  idle: 'idle',
  working: '작업중',
  waiting_approval: '승인대기',
}

const STATUS_COLOR: Record<string, string> = {
  idle: 'text-slate-400',
  working: 'text-emerald-400',
  waiting_approval: 'text-amber-400',
}

const AGENT_DOT: Record<string, string> = {
  supervisor: 'bg-blue-500',
  installer: 'bg-purple-500',
  file_manager: 'bg-green-500',
}

export default function StatusBar(): React.ReactElement {
  const { hiredAgents } = useAgentRegistryStore()

  return (
    <footer className="h-10 bg-slate-950 border-t border-slate-700 flex items-center px-4 gap-6 shrink-0">
      {hiredAgents.length === 0 ? (
        <span className="text-slate-600 text-xs">고용된 에이전트 없음</span>
      ) : (
        hiredAgents.map((agent) => {
          const id = agent.agent_id as AgentId
          const info = AGENT_INFO[id]
          const isWorking = agent.status === 'working'
          const dotColor = AGENT_DOT[agent.agent_id] ?? 'bg-slate-500'
          const textColor = STATUS_COLOR[agent.status] ?? 'text-slate-400'
          const label = STATUS_LABEL[agent.status] ?? agent.status

          return (
            <div
              key={agent.agent_id}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded ${isWorking ? 'bg-slate-800' : ''}`}
            >
              <div className={`w-2 h-2 rounded-full ${dotColor} ${isWorking ? 'animate-pulse' : ''}`} />
              <span className="text-xs text-slate-300">{info?.name ?? agent.name}</span>
              <span className={`text-xs ${textColor}`}>{label}</span>
            </div>
          )
        })
      )}
    </footer>
  )
}
