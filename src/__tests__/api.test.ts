import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from '../lib/api'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

function mockResponse(data: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    statusText: ok ? 'OK' : 'Error',
    json: () => Promise.resolve(data),
  })
}

describe('api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('login 요청을 올바르게 전송한다', async () => {
    mockFetch.mockReturnValue(mockResponse({ token: 'tok', username: 'admin', display_name: 'Admin' }))
    const result = await api.login({ username: 'admin', password: 'pw' })
    expect(result.token).toBe('tok')
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8765/api/auth/login',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('응답이 실패하면 에러를 던진다', async () => {
    mockFetch.mockReturnValue(mockResponse({ detail: 'Unauthorized' }, false, 401))
    await expect(api.login({ username: 'x', password: 'y' })).rejects.toThrow('Unauthorized')
  })

  it('me 요청에 Authorization 헤더를 포함한다', async () => {
    mockFetch.mockReturnValue(mockResponse({ username: 'admin', display_name: 'Admin' }))
    await api.me('my-token')
    const [, options] = mockFetch.mock.calls[0]
    expect(options.headers['Authorization']).toBe('Bearer my-token')
  })

  it('logout 요청을 올바르게 전송한다', async () => {
    mockFetch.mockReturnValue(mockResponse({}))
    await api.logout('my-token')
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toContain('/api/auth/logout')
    expect(options.method).toBe('POST')
    expect(options.headers['Authorization']).toBe('Bearer my-token')
  })

  it('sendChat 요청을 올바르게 전송한다', async () => {
    const chatResult = {
      id: 1,
      status: 'accepted',
      message_id: 'msg-123',
    }
    mockFetch.mockReturnValue(mockResponse(chatResult))
    const result = await api.sendChat('tok', { content: '안녕', target: 'supervisor' })
    expect(result.status).toBe('accepted')
    expect(result.message_id).toBe('msg-123')
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toContain('/api/chat/send')
    expect(options.method).toBe('POST')
  })

  it('getChatHistory 요청을 올바르게 전송한다', async () => {
    mockFetch.mockReturnValue(mockResponse({ messages: [] }))
    const result = await api.getChatHistory('tok')
    expect(result.messages).toHaveLength(0)
    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('/api/chat/history')
  })

  it('respondApproval 요청을 올바르게 전송한다', async () => {
    mockFetch.mockReturnValue(mockResponse({}))
    await api.respondApproval('tok', 'req-1', { approved: true })
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toContain('/api/approval/req-1/respond')
    expect(options.method).toBe('POST')
  })

  it('fetch 실패 시 statusText로 에러를 던진다', async () => {
    mockFetch.mockReturnValue(
      Promise.resolve({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: () => Promise.reject(new Error('parse error')),
      }),
    )
    await expect(api.me('tok')).rejects.toThrow('Internal Server Error')
  })
})
