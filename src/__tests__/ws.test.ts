import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { WsClient } from '../lib/ws'

describe('WsClient', () => {
  let client: WsClient
  let mockWs: {
    send: ReturnType<typeof vi.fn>
    close: ReturnType<typeof vi.fn>
    onopen: (() => void) | null
    onmessage: ((e: { data: string }) => void) | null
    onclose: (() => void) | null
    onerror: (() => void) | null
    readyState: number
  }

  beforeEach(() => {
    vi.useFakeTimers()
    mockWs = {
      send: vi.fn(),
      close: vi.fn(),
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
      readyState: 1,
    }
    vi.stubGlobal('WebSocket', vi.fn(() => mockWs))
    vi.stubGlobal('WebSocket', Object.assign(vi.fn(() => mockWs), { OPEN: 1 }))
    client = new WsClient()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('connect 시 WebSocket을 생성하고 token 핸드셰이크를 전송한다', () => {
    client.connect('test-token')
    mockWs.onopen?.()
    expect(mockWs.send).toHaveBeenCalledWith(JSON.stringify({ token: 'test-token' }))
  })

  it('onMessage 리스너가 메시지를 수신한다', () => {
    const listener = vi.fn()
    client.onMessage(listener)
    client.connect('tok')
    const msg = { type: 'chat_message', payload: {}, timestamp: '', sender: 'user' }
    mockWs.onmessage?.({ data: JSON.stringify(msg) })
    expect(listener).toHaveBeenCalledWith(msg)
  })

  it('onMessage 반환 함수로 리스너를 제거할 수 있다', () => {
    const listener = vi.fn()
    const remove = client.onMessage(listener)
    remove()
    client.connect('tok')
    mockWs.onmessage?.({ data: JSON.stringify({ type: 'chat_message', payload: {}, timestamp: '', sender: 'user' }) })
    expect(listener).not.toHaveBeenCalled()
  })

  it('disconnect 시 WebSocket을 닫는다', () => {
    client.connect('tok')
    client.disconnect()
    expect(mockWs.close).toHaveBeenCalled()
  })

  it('onStatus 리스너가 연결 상태를 수신한다', () => {
    const statusListener = vi.fn()
    client.onStatus(statusListener)
    client.connect('tok')
    expect(statusListener).toHaveBeenCalledWith('connecting')
    mockWs.onopen?.()
    expect(statusListener).toHaveBeenCalledWith('connected')
  })

  it('onStatus 반환 함수로 리스너를 제거할 수 있다', () => {
    const statusListener = vi.fn()
    const remove = client.onStatus(statusListener)
    remove()
    client.connect('tok')
    expect(statusListener).not.toHaveBeenCalled()
  })

  it('onclose 시 재연결을 스케줄링한다', () => {
    const statusListener = vi.fn()
    client.onStatus(statusListener)
    client.connect('tok')
    mockWs.onclose?.()
    expect(statusListener).toHaveBeenCalledWith('disconnected')
    expect(statusListener).toHaveBeenCalledWith('reconnecting')
  })

  it('재연결은 3초 후 실행된다', () => {
    const WebSocketMock = vi.fn(() => mockWs)
    vi.stubGlobal('WebSocket', Object.assign(WebSocketMock, { OPEN: 1 }))
    client = new WsClient()
    client.connect('tok')
    const callsBefore = WebSocketMock.mock.calls.length
    mockWs.onclose?.()
    vi.advanceTimersByTime(3000)
    expect(WebSocketMock.mock.calls.length).toBeGreaterThan(callsBefore)
  })

  it('onerror 발생 시 WebSocket을 닫는다', () => {
    client.connect('tok')
    mockWs.onerror?.()
    expect(mockWs.close).toHaveBeenCalled()
  })

  it('disconnect 후 재연결 타이머가 취소된다', () => {
    const WebSocketMock = vi.fn(() => mockWs)
    vi.stubGlobal('WebSocket', Object.assign(WebSocketMock, { OPEN: 1 }))
    client = new WsClient()
    client.connect('tok')
    mockWs.onclose?.()
    const callsBefore = WebSocketMock.mock.calls.length
    client.disconnect()
    vi.advanceTimersByTime(5000)
    expect(WebSocketMock.mock.calls.length).toBe(callsBefore)
  })

  it('잘못된 JSON 메시지는 무시한다', () => {
    const listener = vi.fn()
    client.onMessage(listener)
    client.connect('tok')
    mockWs.onmessage?.({ data: 'invalid-json' })
    expect(listener).not.toHaveBeenCalled()
  })

  it('send는 WebSocket이 OPEN 상태일 때만 전송한다', () => {
    client.connect('tok')
    client.send({ type: 'chat_message', payload: {}, sender: 'user' })
    expect(mockWs.send).toHaveBeenCalled()
  })
})
