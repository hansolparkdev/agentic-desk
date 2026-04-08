import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '../lib/api'

interface User {
  username: string
  displayName: string
}

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  restoreSession: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        const result = await api.login({ username, password })
        set({
          token: result.token,
          user: { username: result.username, displayName: result.display_name },
          isAuthenticated: true,
        })
      },

      logout: async () => {
        const { token } = get()
        if (token) {
          await api.logout(token).catch(() => {})
        }
        set({ token: null, user: null, isAuthenticated: false })
      },

      restoreSession: async () => {
        const { token } = get()
        if (!token) return
        try {
          const me = await api.me(token)
          set({ user: { username: me.username, displayName: me.display_name }, isAuthenticated: true })
        } catch {
          set({ token: null, user: null, isAuthenticated: false })
        }
      },
    }),
    { name: 'auth-storage', partialize: (s) => ({ token: s.token }) },
  ),
)
