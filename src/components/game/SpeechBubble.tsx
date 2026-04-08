import React from 'react'
import { useAgentTaskStore } from '../../stores/agentTaskStore'

interface Props {
  agentId: string
}

const MAX_CHARS = 30

export default function SpeechBubble({ agentId }: Props): React.ReactElement {
  const tasksByAgent = useAgentTaskStore((s) => s.tasksByAgent)
  const tasks = tasksByAgent[agentId] ?? []
  const latestTask = tasks.length > 0 ? tasks[tasks.length - 1] : null

  const rawText = latestTask?.content ?? '대기중'
  const text = rawText.length > MAX_CHARS
    ? `${rawText.slice(0, MAX_CHARS)}...`
    : rawText

  return (
    <div
      className="absolute pointer-events-none"
      style={{ bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: 4, zIndex: 50 }}
    >
      <div
        className="bg-slate-50 text-slate-800 text-xs font-medium px-2 py-1 rounded shadow-lg whitespace-nowrap border border-slate-200"
        style={{ maxWidth: 160 }}
      >
        {text}
      </div>
      <div
        className="w-0 h-0 mx-auto"
        style={{
          borderLeft: '5px solid transparent',
          borderRight: '5px solid transparent',
          borderTop: '5px solid #F8FAFC',
        }}
      />
    </div>
  )
}
