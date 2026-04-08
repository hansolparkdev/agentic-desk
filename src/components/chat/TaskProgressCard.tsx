import React from 'react'
import type { TaskProgress } from '../../types/agent'
import { AGENT_INFO } from '../../types/agent'
import type { AgentId } from '../../types/agent'

interface Props {
  task: TaskProgress
}

const STATUS_ICON: Record<TaskProgress['status'], React.ReactElement> = {
  running: <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />,
  done: <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />,
  failed: <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />,
}

const STATUS_LABEL: Record<TaskProgress['status'], string> = {
  running: '실행 중',
  done: '완료',
  failed: '실패',
}

export default function TaskProgressCard({ task }: Props): React.ReactElement {
  const agentInfo = AGENT_INFO[task.agentId as AgentId]

  return (
    <div className="border border-slate-700 rounded-xl p-3 mb-3 bg-slate-800/60">
      <div className="flex items-center gap-2 mb-1">
        {STATUS_ICON[task.status]}
        <span className="text-xs text-slate-400">{agentInfo?.name ?? task.agentId}</span>
        <span className="text-xs text-slate-500 ml-auto">{STATUS_LABEL[task.status]}</span>
      </div>
      <p className="text-slate-200 text-sm">{task.description}</p>
      {task.detail && (
        <code className="block text-xs text-slate-400 mt-1 font-mono break-all">{task.detail}</code>
      )}
    </div>
  )
}
