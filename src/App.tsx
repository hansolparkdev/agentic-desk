import React from 'react'
import AuthGuard from './components/auth/AuthGuard'
import ChatPage from './components/chat/ChatPage'
import Sidebar from './components/sidebar/Sidebar'
import GameCanvas from './components/game/GameCanvas'
import GameSidebar from './components/game/GameSidebar'
import StatusBar from './components/game/StatusBar'
import { useGameStore } from './stores/gameStore'
import { useWsEventHandler } from './hooks/useWsEventHandler'

function GameLayout({ toolStatus, taskProgress }: { toolStatus: string | null; taskProgress: import('./types/agent').TaskProgress[] }): React.ReactElement {
  return (
    <div className="h-screen bg-slate-900 flex flex-col overflow-hidden">
      <div className="flex flex-1 min-h-0">
        <GameSidebar toolStatus={toolStatus} taskProgress={taskProgress} />
        <GameCanvas />
      </div>
      <StatusBar />
    </div>
  )
}

function MainLayout(): React.ReactElement {
  const { mode } = useGameStore()
  const { toolStatus, taskProgress } = useWsEventHandler()

  if (mode === 'game') {
    return <GameLayout toolStatus={toolStatus} taskProgress={taskProgress} />
  }

  return (
    <div className="h-screen bg-slate-900 flex overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-0">
        <ChatPage toolStatus={toolStatus} taskProgress={taskProgress} />
      </main>
    </div>
  )
}

export default function App(): React.ReactElement {
  return (
    <AuthGuard>
      <MainLayout />
    </AuthGuard>
  )
}
