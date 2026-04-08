import React, { useEffect, useState } from 'react'
import type { AgentTaskItem } from '../../lib/api'
import { useAgentTaskStore } from '../../stores/agentTaskStore'
import { formatTime } from '../../utils/formatTime'

interface Props {
  agentId: string
}

const REQUESTER_BADGE: Record<string, string> = {
  supervisor: 'bg-blue-900 text-blue-300',
  user: 'bg-green-900 text-green-300',
}

const REQUESTER_LABEL: Record<string, string> = {
  supervisor: '팀장',
  user: '사용자',
}

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-slate-700 text-slate-300',
  running: 'bg-amber-900 text-amber-300 animate-pulse',
  completed: 'bg-emerald-900 text-emerald-300',
  failed: 'bg-red-900 text-red-300',
}

const STATUS_LABEL: Record<string, string> = {
  pending: '대기',
  running: '진행중',
  completed: '완료',
  failed: '실패',
}

function TaskRow({ task }: { task: AgentTaskItem }): React.ReactElement {
  return (
    <div className="flex items-start gap-2 px-3 py-2 border-b border-slate-700 last:border-b-0">
      <span className={`shrink-0 text-xs px-1.5 py-0.5 rounded ${REQUESTER_BADGE[task.requester] ?? 'bg-slate-700 text-slate-300'}`}>
        {REQUESTER_LABEL[task.requester] ?? task.requester}
      </span>
      <p className="flex-1 text-xs text-slate-300 break-all line-clamp-2">{task.content}</p>
      <span className={`shrink-0 text-xs px-1.5 py-0.5 rounded ${STATUS_BADGE[task.status] ?? 'bg-slate-700 text-slate-300'}`}>
        {STATUS_LABEL[task.status] ?? task.status}
      </span>
      <span className="shrink-0 text-xs text-slate-500">{formatTime(task.created_at)}</span>
    </div>
  )
}

function countByStatus(tasks: AgentTaskItem[]): { completed: number; failed: number; running: number } {
  let completed = 0
  let failed = 0
  let running = 0
  for (const t of tasks) {
    if (t.status === 'completed') completed++
    else if (t.status === 'failed') failed++
    else if (t.status === 'running') running++
  }
  return { completed, failed, running }
}

export default function AgentTaskList({ agentId }: Props): React.ReactElement {
  const { tasksByAgent, loadTasks, clearTasks } = useAgentTaskStore()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    loadTasks(agentId)
  }, [agentId, loadTasks])

  const tasks = tasksByAgent[agentId] ?? []
  const { completed, failed, running } = countByStatus(tasks)

  return (
    <div className="border-b border-slate-700 bg-slate-900">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2 text-xs text-slate-400 hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span>태스크 ({tasks.length})</span>
          {running > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-900 text-amber-300 animate-pulse">
              진행중 {running}
            </span>
          )}
          {completed > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-emerald-900 text-emerald-300">
              성공 {completed}
            </span>
          )}
          {failed > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-red-900 text-red-300">
              실패 {failed}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {tasks.length > 0 && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => { e.stopPropagation(); clearTasks(agentId) }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); clearTasks(agentId) } }}
              className="px-1.5 py-0.5 rounded bg-slate-700 text-slate-400 hover:bg-red-900 hover:text-red-300 transition-colors cursor-pointer"
            >
              초기화
            </span>
          )}
          <span>{isOpen ? '▲' : '▼'}</span>
        </div>
      </button>
      {isOpen && (
        <div className="max-h-48 overflow-y-auto">
          {tasks.length === 0 ? (
            <p className="px-4 py-3 text-xs text-slate-500">태스크가 없습니다.</p>
          ) : (
            tasks.map((task) => <TaskRow key={task.id} task={task} />)
          )}
        </div>
      )}
    </div>
  )
}
