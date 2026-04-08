import React, { useEffect, useRef } from 'react'
import type { ChatMessage } from '../../types/chat'
import type { ApprovalRequest, TaskProgress } from '../../types/agent'
import ChatMessageItem from './ChatMessage'
import StreamingMessage from './StreamingMessage'
import ApprovalCard from './ApprovalCard'
import TaskProgressCard from './TaskProgressCard'

interface Props {
  messages: ChatMessage[]
  streamingMessage: { id: string; agentId: string; content: string } | null
  approvalRequests: ApprovalRequest[]
  taskProgress: TaskProgress[]
  isSending: boolean
  toolStatus: string | null
  onApprove: (requestId: string) => void
  onReject: (requestId: string) => void
}

function TypingIndicator(): React.ReactElement {
  return (
    <div className="flex items-start gap-3 mb-3">
      <div className="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
        <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0s]" />
        <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.15s]" />
        <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.3s]" />
      </div>
    </div>
  )
}

export default function ChatMessageList({
  messages,
  streamingMessage,
  approvalRequests,
  taskProgress,
  isSending,
  toolStatus,
  onApprove,
  onReject,
}: Props): React.ReactElement {
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastCount = useRef(0)

  useEffect(() => {
    const jumped = Math.abs(messages.length - lastCount.current) > 1
    lastCount.current = messages.length
    bottomRef.current?.scrollIntoView({ behavior: jumped ? 'instant' : 'smooth' })
  }, [messages, messages.length, streamingMessage?.content, isSending])

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4">
      {messages.map((msg) => (
        <ChatMessageItem key={msg.id} message={msg} />
      ))}

      {taskProgress.map((task) => (
        <TaskProgressCard key={task.taskId} task={task} />
      ))}

      {approvalRequests.map((req) => (
        <ApprovalCard
          key={req.requestId}
          request={req}
          onApprove={() => onApprove(req.requestId)}
          onReject={() => onReject(req.requestId)}
        />
      ))}

      {streamingMessage && (
        <StreamingMessage
          agentId={streamingMessage.agentId}
          content={streamingMessage.content}
        />
      )}

      {isSending && toolStatus && (
        <div className="flex items-start gap-3 mb-3">
          <div className="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-2 items-center">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs text-slate-300">{toolStatus}</span>
          </div>
        </div>
      )}
      {isSending && !streamingMessage && !toolStatus && <TypingIndicator />}

      <div ref={bottomRef} />
    </div>
  )
}
