import React from 'react'
import type { ChatMessage as ChatMessageType } from '../../types/chat'
import type { AgentId } from '../../types/agent'
import { AGENT_INFO } from '../../types/agent'
import { formatTime } from '../../utils/formatTime'

const AGENT_BORDER: Record<AgentId, string> = {
  supervisor: 'border-blue-500',
  installer: 'border-purple-500',
  file_manager: 'border-green-500',
}

interface Props {
  message: ChatMessageType
}

function AgentIcon({ agentId }: { agentId: AgentId }): React.ReactElement {
  const info = AGENT_INFO[agentId]
  const colors: Record<AgentId, string> = {
    supervisor: 'bg-blue-500',
    installer: 'bg-purple-500',
    file_manager: 'bg-green-500',
  }
  return (
    <div className={`w-8 h-8 rounded-full ${colors[agentId]} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
      {info.name[0]}
    </div>
  )
}

export default function ChatMessage({ message }: Props): React.ReactElement {
  const isUser = message.role === 'user'
  const agentId = message.agentId as AgentId | null
  const timeLabel = formatTime(message.timestamp)

  if (isUser) {
    return (
      <div className="flex justify-end mb-3">
        <div className="max-w-[70%] bg-slate-700 text-slate-100 rounded-2xl rounded-br-sm px-4 py-2 text-sm whitespace-pre-wrap">
          {message.content}
          <p className="text-xs text-slate-500 mt-1 text-right">{timeLabel}</p>
        </div>
      </div>
    )
  }

  const borderColor = agentId ? AGENT_BORDER[agentId] ?? 'border-slate-600' : 'border-slate-600'

  return (
    <div className="flex items-start gap-3 mb-3">
      {agentId && <AgentIcon agentId={agentId} />}
      <div className={`max-w-[70%] bg-slate-800 border-l-2 ${borderColor} rounded-2xl rounded-tl-sm px-4 py-2`}>
        {message.agentName && (
          <p className="text-xs text-slate-400 mb-1 font-medium">{message.agentName}</p>
        )}
        <p className="text-slate-100 text-sm whitespace-pre-wrap">{message.content}</p>
        <p className="text-xs text-slate-500 mt-1 text-right">{timeLabel}</p>
      </div>
    </div>
  )
}
