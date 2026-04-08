import { app, BrowserWindow, ipcMain } from 'electron'
import { spawn, ChildProcess } from 'child_process'
import path from 'path'

const BACKEND_PORT = 8765
let backendProcess: ChildProcess | null = null
let mainWindow: BrowserWindow | null = null

function startBackendServer(): void {
  const pythonCmd = process.platform === 'win32' ? 'python' : 'python3'
  const scriptArgs = [
    '-m', 'uvicorn',
    'app.main:app',
    '--host', '127.0.0.1',
    '--port', String(BACKEND_PORT),
  ]
  const cwd = path.join(__dirname, '..', 'backend')

  backendProcess = spawn(pythonCmd, scriptArgs, { cwd, stdio: 'pipe' })
  backendProcess.on('error', (err) => {
    console.error('Backend process error:', err.message)
  })
}

function stopBackendServer(): void {
  if (backendProcess) {
    backendProcess.kill()
    backendProcess = null
  }
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  const isDev = !app.isPackaged
  if (isDev) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL ?? 'http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

ipcMain.handle('get-backend-port', () => BACKEND_PORT)

app.whenReady().then(() => {
  startBackendServer()
  setTimeout(() => {
    createMainWindow()
    mainWindow?.webContents.send('backend-ready', BACKEND_PORT)
  }, 1500)
})

app.on('window-all-closed', () => {
  stopBackendServer()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createMainWindow()
  }
})

app.on('before-quit', () => {
  stopBackendServer()
})
