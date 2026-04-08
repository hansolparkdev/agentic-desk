import React, { useState, useRef } from 'react'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'
import { useChatStore } from '../../stores/chatStore'

interface Props {
  isSending: boolean
  onSend: (content: string) => void
}

export default function ChatInput({ isSending, onSend }: Props): React.ReactElement {
  const [text, setText] = useState('')
  const [notHiredError, setNotHiredError] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { hiredAgents } = useAgentRegistryStore()
  const { target } = useChatStore()

  const isTargetHired = (): boolean => {
    if (target === 'supervisor') return true
    return hiredAgents.some((a) => a.agent_id === target)
  }

  const handleSubmit = () => {
    const trimmed = text.trim()
    if (!trimmed || isSending) return

    if (!isTargetHired()) {
      setNotHiredError(true)
      return
    }

    setNotHiredError(false)
    onSend(trimmed)
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
    if (notHiredError) setNotHiredError(false)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }

  return (
    <div className="flex flex-col px-4 py-3 border-t border-slate-700 bg-slate-900 shrink-0 gap-1">
      {notHiredError && (
        <p className="text-xs text-red-400 px-1">
          해당 에이전트가 고용되어 있지 않습니다. 먼저 에이전트를 고용해 주세요.
        </p>
      )}
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="메시지를 입력하세요..."
          disabled={isSending}
          className="flex-1 resize-none bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 max-h-40 overflow-y-auto"
        />
        <button
          onClick={handleSubmit}
          disabled={!text.trim() || isSending}
          className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-colors shrink-0"
        >
          전송
        </button>
      </div>
    </div>
  )
}
