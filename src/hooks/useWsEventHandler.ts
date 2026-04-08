import { useEffect, useState } from 'react'
import { useWsStore } from '../stores/wsStore'
import { useChatStore } from '../stores/chatStore'
import { useApprovalStore } from '../stores/approvalStore'
import { useGameStore } from '../stores/gameStore'
import { useAgentTaskStore } from '../stores/agentTaskStore'
import type { ApprovalRequest, TaskProgress } from '../types/agent'

export function useWsEventHandler(): { toolStatus: string | null; taskProgress: TaskProgress[] } {
  const { lastMessage } = useWsStore()
  const {
    appendStreamChunk,
    handleAgentStatus,
    handleChatComplete,
    target,
  } = useChatStore()
  const { addRequest } = useApprovalStore()
  const { handleAgentStatus: handleGameStatus, callToBossRoom } = useGameStore()
  const [toolStatus, setToolStatus] = useState<string | null>(null)
  const [taskProgress, setTaskProgress] = useState<TaskProgress[]>([])
  const [streamStarted, setStreamStarted] = useState<string | null>(null)

  useEffect(() => {
    if (!lastMessage) return
    const { type, payload } = lastMessage
    if (!payload) return

    try {
      if (type === 'chat_stream') {
        const agentId = payload.agent_id as string
        if (streamStarted !== agentId) {
          setStreamStarted(agentId)
          callToBossRoom(agentId)
        }
        appendStreamChunk(
          payload.message_id as string,
          agentId,
          payload.delta as string,
        )
      } else if (type === 'agent_status') {
        const agentId = payload.agent_id as string
        const status = payload.status as 'working' | 'idle'
        handleAgentStatus(agentId, status)
        handleGameStatus(agentId, status, payload.delegated_to as string | undefined)
      } else if (type === 'chat_complete') {
        handleChatComplete(
          payload.message_id as string,
          payload.agent_id as string,
          payload.content as string,
        )
        setToolStatus(null)
        setStreamStarted(null)
        useAgentTaskStore.getState().loadTasks(target).catch(() => {})
      } else if (type === 'tool_event') {
        const label = payload.label as string
        const event = payload.event as string
        setToolStatus(event === 'start' ? label : null)
      } else if (type === 'approval_request') {
        addRequest({
          requestId: payload.request_id as string,
          agentId: payload.agent_id as string,
          riskLevel: payload.risk_level as string,
          command: payload.command as string,
          description: payload.description as string,
          timestamp: new Date().toISOString(),
        } as unknown as ApprovalRequest)
      } else if (type === 'task_progress') {
        const progress = payload as unknown as TaskProgress
        setTaskProgress((prev) => {
          const idx = prev.findIndex((t) => t.taskId === progress.taskId)
          if (idx >= 0) {
            const next = [...prev]
            next[idx] = progress
            return next
          }
          return [...prev, progress]
        })
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-empty
    } catch (_e) { /* WS event error */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastMessage])

  return { toolStatus, taskProgress }
}
