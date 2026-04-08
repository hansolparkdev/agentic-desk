import React, { useEffect } from 'react'
import SidebarNav from './SidebarNav'
import AgentListPanel from './AgentListPanel'
import MarketPanel from './MarketPanel'
import ModeToggle from './ModeToggle'
import SidebarToggle from './SidebarToggle'
import { useSidebarStore } from '../../stores/sidebarStore'
import { useAgentRegistryStore } from '../../stores/agentRegistryStore'

export default function Sidebar(): React.ReactElement {
  const { isOpen, activeTab, toggle, setActiveTab } = useSidebarStore()
  const { loadHired } = useAgentRegistryStore()

  useEffect(() => {
    loadHired()
  }, [loadHired])

  return (
    <aside
      className="flex flex-col h-full bg-slate-950 shrink-0 overflow-hidden transition-all duration-200"
      style={{ width: isOpen ? 256 : 64 }}
      data-testid="sidebar"
    >
      <div className="px-3 py-4 shrink-0">
        {isOpen ? (
          <span className="text-sm font-bold text-slate-100">Agentic RPG</span>
        ) : (
          <span className="text-sm font-bold text-slate-100 block text-center">⚔️</span>
        )}
      </div>

      <SidebarNav activeTab={activeTab} isExpanded={isOpen} onTabChange={setActiveTab} />

      <div className="flex-1 overflow-y-auto py-2">
        {activeTab === 'agents' && <AgentListPanel isExpanded={isOpen} />}
        {activeTab === 'market' && <MarketPanel isExpanded={isOpen} />}
      </div>

      <div className="shrink-0 pb-2">
        <ModeToggle isExpanded={isOpen} />
        <SidebarToggle isOpen={isOpen} onToggle={toggle} />
      </div>
    </aside>
  )
}
