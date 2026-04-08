import React from 'react'

interface Props {
  isOpen: boolean
  onToggle: () => void
}

export default function SidebarToggle({ isOpen, onToggle }: Props): React.ReactElement {
  return (
    <button
      onClick={onToggle}
      className="flex items-center justify-center w-full py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors rounded-md mx-2"
      aria-label={isOpen ? '사이드바 접기' : '사이드바 펼치기'}
    >
      <span className="text-sm">{isOpen ? '◀' : '▶'}</span>
    </button>
  )
}
