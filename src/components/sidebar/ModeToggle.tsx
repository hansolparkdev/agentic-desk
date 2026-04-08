import React from 'react'
import { useGameStore } from '../../stores/gameStore'
import type { AppMode } from '../../types/game'

interface Props {
  isExpanded: boolean
}

export default function ModeToggle({ isExpanded }: Props): React.ReactElement {
  const { mode, setMode } = useGameStore()

  const handleMode = (next: AppMode) => setMode(next)

  return (
    <div className="flex gap-1 px-2 py-2">
      <button
        onClick={() => handleMode('gpt')}
        className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
          mode === 'gpt'
            ? 'bg-slate-700 text-slate-100'
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
        }`}
        title="GPT 모드"
        aria-label="GPT 모드"
        aria-pressed={mode === 'gpt'}
      >
        {isExpanded ? 'GPT' : '💬'}
      </button>
      <button
        onClick={() => handleMode('game')}
        className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
          mode === 'game'
            ? 'bg-slate-700 text-slate-100'
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
        }`}
        title="게임 UI"
        aria-label="게임 UI"
        aria-pressed={mode === 'game'}
      >
        {isExpanded ? '게임' : '🎮'}
      </button>
    </div>
  )
}
