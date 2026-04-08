import { create } from 'zustand'
import { wsClient } from '../lib/ws'
import type { WsConnectionStatus, WsMessage } from '../types/ws'

interface WsState {
  status: WsConnectionStatus
  lastMessage: WsMessage | null
  connect: (token: string) => void
  disconnect: () => void
  send: (msg: Omit<WsMessage, 'timestamp'>) => void
}

export const useWsStore = create<WsState>((set) => {
  wsClient.onStatus((status) => {
    set({ status: status as WsConnectionStatus })
  })

  wsClient.onMessage((msg) => {
    set({ lastMessage: msg })
  })

  return {
    status: 'disconnected',
    lastMessage: null,

    connect: (token: string) => {
      wsClient.connect(token)
    },

    disconnect: () => {
      wsClient.disconnect()
      set({ status: 'disconnected' })
    },

    send: (msg) => {
      wsClient.send(msg)
    },
  }
})
