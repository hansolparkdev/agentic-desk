import React from 'react'
import type { AgentId } from '../../types/agent'
import { AGENT_INFO } from '../../types/agent'

interface Props {
  agentId: string
  content: string
}

const BORDER_COLOR: Record<string, string> = {
  supervisor: 'border-blue-500',
  installer: 'border-purple-500',
  file_manager: 'border-green-500',
}

const BG_COLOR: Record<string, string> = {
  supervisor: 'bg-blue-500',
  installer: 'bg-purple-500',
  file_manager: 'bg-green-500',
}

export default function StreamingMessage({ agentId, content }: Props): React.ReactElement {
  const info = AGENT_INFO[agentId as AgentId]
  const agentName = info?.name ?? agentId
  const borderColor = BORDER_COLOR[agentId] ?? 'border-slate-600'
  const bgColor = BG_COLOR[agentId] ?? 'bg-slate-500'

  return (
    <div className="flex items-start gap-3 mb-3">
      <div className={`w-8 h-8 rounded-full ${bgColor} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
        {agentName[0]}
      </div>
      <div className={`max-w-[70%] bg-slate-800 border-l-2 ${borderColor} rounded-2xl rounded-tl-sm px-4 py-2`}>
        <p className="text-xs text-slate-400 mb-1 font-medium">{agentName}</p>
        <p className="text-slate-100 text-sm whitespace-pre-wrap">
          {content}
          <span className="inline-block w-1 h-4 bg-emerald-500 animate-pulse ml-0.5 align-middle" />
        </p>
      </div>
    </div>
  )
}
