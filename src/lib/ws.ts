import type { WsMessage } from '../types/ws'

const WS_URL = 'ws://localhost:8765/ws'
const RECONNECT_DELAY_MS = 3000
const MAX_RECONNECT = 5

export type WsListener = (msg: WsMessage) => void
export type StatusListener = (status: string) => void

export class WsClient {
  private ws: WebSocket | null = null
  private token: string = ''
  private reconnectCount = 0
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private listeners: WsListener[] = []
  private statusListeners: StatusListener[] = []

  connect(token: string): void {
    this.token = token
    this.reconnectCount = 0
    this._open()
  }

  disconnect(): void {
    this._clearReconnect()
    this.ws?.close()
    this.ws = null
  }

  send(msg: Omit<WsMessage, 'timestamp'>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ ...msg, timestamp: new Date().toISOString() }))
    }
  }

  onMessage(listener: WsListener): () => void {
    this.listeners.push(listener)
    return () => { this.listeners = this.listeners.filter((l) => l !== listener) }
  }

  onStatus(listener: StatusListener): () => void {
    this.statusListeners.push(listener)
    return () => { this.statusListeners = this.statusListeners.filter((l) => l !== listener) }
  }

  private _open(): void {
    this._emit('connecting')
    this.ws = new WebSocket(WS_URL)

    this.ws.onopen = () => {
      this.ws!.send(JSON.stringify({ token: this.token }))
      this.reconnectCount = 0
      this._emit('connected')
    }

    this.ws.onmessage = (e: MessageEvent<string>) => {
      try {
        const msg = JSON.parse(e.data) as WsMessage
        this.listeners.forEach((l) => l(msg))
      } catch { /* invalid JSON, skip */ }
    }

    this.ws.onclose = () => {
      this._emit('disconnected')
      this._scheduleReconnect()
    }

    this.ws.onerror = () => {
      this.ws?.close()
    }
  }

  private _scheduleReconnect(): void {
    if (this.reconnectCount >= MAX_RECONNECT) return
    this.reconnectCount++
    this._emit('reconnecting')
    this.reconnectTimer = setTimeout(() => this._open(), RECONNECT_DELAY_MS)
  }

  private _clearReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  private _emit(status: string): void {
    this.statusListeners.forEach((l) => l(status))
  }
}

export const wsClient = new WsClient()
