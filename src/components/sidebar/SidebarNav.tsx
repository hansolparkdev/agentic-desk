import React from 'react'
import type { SidebarTab } from '../../stores/sidebarStore'

interface Props {
  activeTab: SidebarTab
  isExpanded: boolean
  onTabChange: (tab: SidebarTab) => void
}

const TABS: { id: SidebarTab; label: string; icon: string }[] = [
  { id: 'agents', label: '에이전트', icon: '👥' },
  { id: 'market', label: '마켓', icon: '🏪' },
]

export default function SidebarNav({ activeTab, isExpanded, onTabChange }: Props): React.ReactElement {
  return (
    <nav className="flex gap-1 px-2 py-2">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
            activeTab === tab.id
              ? 'bg-slate-700 text-slate-100'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
          aria-label={tab.label}
        >
          <span>{tab.icon}</span>
          {isExpanded && <span>{tab.label}</span>}
        </button>
      ))}
    </nav>
  )
}
