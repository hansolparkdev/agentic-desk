import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useWsStore } from '../stores/wsStore'

vi.mock('../lib/ws', () => ({
  wsClient: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    send: vi.fn(),
    onStatus: vi.fn(() => () => {}),
    onMessage: vi.fn(() => () => {}),
  },
}))

import { wsClient } from '../lib/ws'

describe('wsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useWsStore.setState({ status: 'disconnected', lastMessage: null })
  })

  it('초기 상태는 disconnected이다', () => {
    expect(useWsStore.getState().status).toBe('disconnected')
  })

  it('connect 호출 시 wsClient.connect를 실행한다', () => {
    useWsStore.getState().connect('test-token')
    expect(wsClient.connect).toHaveBeenCalledWith('test-token')
  })

  it('disconnect 호출 시 wsClient.disconnect를 실행하고 status를 disconnected로 변경한다', () => {
    useWsStore.setState({ status: 'connected' as never })
    useWsStore.getState().disconnect()
    expect(wsClient.disconnect).toHaveBeenCalled()
    expect(useWsStore.getState().status).toBe('disconnected')
  })

  it('send 호출 시 wsClient.send를 실행한다', () => {
    const msg = { type: 'chat_message' as const, payload: {}, sender: 'user' as const }
    useWsStore.getState().send(msg)
    expect(wsClient.send).toHaveBeenCalledWith(msg)
  })
})
