import React, { useEffect } from 'react'
import { useChatStore } from '../../stores/chatStore'
import { useApprovalStore } from '../../stores/approvalStore'
import { useAuthStore } from '../../stores/authStore'
import type { TaskProgress } from '../../types/agent'
import ChatHeader from './ChatHeader'
import ChatMessageList from './ChatMessageList'
import ChatInput from './ChatInput'
import AgentTaskList from './AgentTaskList'

interface Props {
  toolStatus: string | null
  taskProgress: TaskProgress[]
}

export default function ChatPage({ toolStatus, taskProgress }: Props): React.ReactElement {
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
    <div className="flex flex-col h-full">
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
      <ChatInput
        isSending={isSending}
        onSend={handleSend}
      />
    </div>
  )
}
