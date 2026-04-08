import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from '@testing-library/react'

vi.mock('../lib/api', () => ({
  api: {
    login: vi.fn(),
    logout: vi.fn(),
    me: vi.fn(),
  },
}))

import { api } from '../lib/api'
import { useAuthStore } from '../stores/authStore'

const mockApi = api as unknown as {
  login: ReturnType<typeof vi.fn>
  logout: ReturnType<typeof vi.fn>
  me: ReturnType<typeof vi.fn>
}

beforeEach(() => {
  useAuthStore.setState({ token: null, user: null, isAuthenticated: false })
  vi.clearAllMocks()
})

describe('authStore', () => {
  it('sets authenticated state on successful login', async () => {
    mockApi.login.mockResolvedValue({
      token: 'test-token',
      username: 'admin',
      display_name: 'Admin',
    })

    await act(async () => {
      await useAuthStore.getState().login('admin', 'password123')
    })

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.token).toBe('test-token')
    expect(state.user?.username).toBe('admin')
  })

  it('throws on login failure', async () => {
    mockApi.login.mockRejectedValue(new Error('Invalid credentials'))

    await expect(
      useAuthStore.getState().login('admin', 'wrong'),
    ).rejects.toThrow('Invalid credentials')

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it('clears state on logout', async () => {
    useAuthStore.setState({ token: 'tok', user: { username: 'admin', displayName: 'Admin' }, isAuthenticated: true })
    mockApi.logout.mockResolvedValue(undefined)

    await act(async () => {
      await useAuthStore.getState().logout()
    })

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.token).toBeNull()
    expect(state.user).toBeNull()
  })

  it('restores session from valid token', async () => {
    useAuthStore.setState({ token: 'existing-token', user: null, isAuthenticated: false })
    mockApi.me.mockResolvedValue({ username: 'admin', display_name: 'Admin' })

    await act(async () => {
      await useAuthStore.getState().restoreSession()
    })

    expect(useAuthStore.getState().isAuthenticated).toBe(true)
  })

  it('clears state when session restore fails', async () => {
    useAuthStore.setState({ token: 'bad-token', user: null, isAuthenticated: false })
    mockApi.me.mockRejectedValue(new Error('Unauthorized'))

    await act(async () => {
      await useAuthStore.getState().restoreSession()
    })

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().token).toBeNull()
  })
})
