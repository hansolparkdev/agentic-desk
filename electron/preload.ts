import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  getBackendPort: (): Promise<number> =>
    ipcRenderer.invoke('get-backend-port'),

  onBackendReady: (callback: (port: number) => void): void => {
    ipcRenderer.on('backend-ready', (_event, port: number) => callback(port))
  },

  removeAllListeners: (channel: string): void => {
    ipcRenderer.removeAllListeners(channel)
  },
})
