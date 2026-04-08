export type AppMode = 'gpt' | 'game'

export interface DeskConfig {
  agentId: string
  label: string
  x: number
  y: number
  width: number
  height: number
  deskX: number
  deskY: number
}

export interface AgentPosition {
  current: { x: number; y: number }
  desk: { x: number; y: number }
  isMoving: boolean
}

export const BOSS_POSITION = { x: 120, y: 120 }
export const BOSS_ROOM_CALL_POSITION = { x: 200, y: 140 }

export const DESK_CONFIGS: DeskConfig[] = [
  {
    agentId: 'supervisor',
    label: '팀장',
    x: 320, y: 0, width: 320, height: 120,
    deskX: 440, deskY: 50,
  },
  {
    agentId: 'installer',
    label: '설치',
    x: 320, y: 120, width: 320, height: 120,
    deskX: 440, deskY: 170,
  },
  {
    agentId: 'file_manager',
    label: '파일',
    x: 0, y: 240, width: 320, height: 240,
    deskX: 120, deskY: 360,
  },
  {
    agentId: 'db',
    label: 'DB',
    x: 320, y: 240, width: 320, height: 240,
    deskX: 440, deskY: 360,
  },
]
