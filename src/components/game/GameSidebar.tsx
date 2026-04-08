import React, { useEffect, useState } from 'react'
import { useChatStore } from '../../stores/chatStore'
import { useApprovalStore } from '../../stores/approvalStore'
import { useAuthStore } from '../../stores/authStore'
import { useGameStore } from '../../stores/gameStore'
import type { TaskProgress } from '../../types/agent'
import ChatHeader from '../chat/ChatHeader'
import ChatMessageList from '../chat/ChatMessageList'
import ChatInput from '../chat/ChatInput'
import AgentTaskList from '../chat/AgentTaskList'
import MarketPanel from '../sidebar/MarketPanel'

interface Props {
  toolStatus: string | null
  taskProgress: TaskProgress[]
}

function useResizable(initW: number, minW: number, maxW: number) {
  const [width, setWidth] = useState(initW)
  const dragging = React.useRef(false)

  const onMouseDown = React.useCallback(() => { dragging.current = true }, [])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return
      setWidth(Math.min(maxW, Math.max(minW, e.clientX)))
    }
    const onUp = () => { dragging.current = false }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [minW, maxW])

  return { width, onMouseDown }
}

export default function GameSidebar({ toolStatus, taskProgress }: Props): React.ReactElement {
  const {
    messages: allMessages,
    streamingMessage,
    target,
    isSending,
    sendMessage,
    loadHistory,
  } = useChatStore()

  const messages = allMessages.filter((m) => m.targetAgent === target)
  const { pending: approvalRequests, respond } = useApprovalStore()
  const { token } = useAuthStore()
  const [showMarket, setShowMarket] = useState(false)
  const { width, onMouseDown } = useResizable(360, 280, 600)

  useEffect(() => {
    if (token) loadHistory(token)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const handleSend = (content: string) => {
    if (token) sendMessage(content, token)
  }

  const handleApprove = (requestId: string) => {
    if (token) respond(requestId, true, token)
  }

  const handleReject = (requestId: string) => {
    if (token) respond(requestId, false, token)
  }

  return (
    <aside style={{ width }} className="shrink-0 flex flex-col bg-slate-900 border-r border-slate-700 h-full relative">
      <div
        onMouseDown={onMouseDown}
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500/50 z-10"
      />
      <ChatHeader target={target} />
      <AgentTaskList agentId={target} />
      <ChatMessageList
        messages={messages}
        streamingMessage={streamingMessage}
        approvalRequests={approvalRequests}
        taskProgress={taskProgress}
        isSending={isSending}
        toolStatus={toolStatus}
        onApprove={handleApprove}
        onReject={handleReject}
      />
      <ChatInput isSending={isSending} onSend={handleSend} />
      <div className="shrink-0 px-4 pb-3 pt-1 border-t border-slate-700 flex gap-2">
        <button
          type="button"
          onClick={() => setShowMarket(true)}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          🛒 마켓
        </button>
        <button
          type="button"
          onClick={() => useGameStore.getState().setMode('gpt')}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          💬 GPT 모드
        </button>
      </div>

      {showMarket && (
        <div
          className="absolute inset-0 bg-slate-900 z-50 flex flex-col"
          role="dialog"
          aria-label="에이전트 마켓"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 shrink-0">
            <span className="text-sm font-semibold text-slate-100">에이전트 마켓</span>
            <button
              type="button"
              onClick={() => setShowMarket(false)}
              className="text-slate-400 hover:text-slate-100 transition-colors"
              aria-label="닫기"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            <MarketPanel isExpanded={true} />
          </div>
        </div>
      )}
    </aside>
  )
}
