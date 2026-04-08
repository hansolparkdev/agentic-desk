import React, { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { useWsStore } from '../../stores/wsStore'
import LoginPage from './LoginPage'

interface AuthGuardProps {
  children: React.ReactNode
}

export default function AuthGuard({ children }: AuthGuardProps): React.ReactElement {
  const { isAuthenticated, token, restoreSession } = useAuthStore()
  const { connect, disconnect } = useWsStore()
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    if (token && !isAuthenticated) {
      restoreSession().finally(() => setInitializing(false))
    } else {
      setInitializing(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAuthenticated])

  useEffect(() => {
    if (isAuthenticated && token) {
      connect(token)
    }
    return () => { disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token])

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <span className="text-slate-400">Loading...</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return <>{children}</>
}
