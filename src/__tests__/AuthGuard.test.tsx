import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import AuthGuard from '../components/auth/AuthGuard'

vi.mock('../stores/authStore', () => ({
  useAuthStore: vi.fn(),
}))

import { useAuthStore } from '../stores/authStore'

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('인증된 상태에서 children을 렌더링한다', async () => {
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: true,
      token: 'token',
      restoreSession: vi.fn(),
      user: null,
      login: vi.fn(),
      logout: vi.fn(),
    })
    render(<AuthGuard><div>Protected</div></AuthGuard>)
    await waitFor(() => expect(screen.getByText('Protected')).toBeInTheDocument())
  })

  it('미인증 상태에서 LoginPage를 렌더링한다', async () => {
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      token: null,
      restoreSession: vi.fn(),
      user: null,
      login: vi.fn(),
      logout: vi.fn(),
    })
    render(<AuthGuard><div>Protected</div></AuthGuard>)
    await waitFor(() => expect(screen.queryByText('Protected')).not.toBeInTheDocument())
  })

  it('토큰이 있고 미인증 상태면 restoreSession을 호출한다', async () => {
    const restoreSession = vi.fn().mockResolvedValue(undefined)
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      token: 'old-token',
      restoreSession,
      user: null,
      login: vi.fn(),
      logout: vi.fn(),
    })
    render(<AuthGuard><div>Protected</div></AuthGuard>)
    await waitFor(() => expect(restoreSession).toHaveBeenCalled())
  })
})
