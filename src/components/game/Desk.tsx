import React from 'react'

interface Props {
  x: number
  y: number
  isWorking?: boolean
  label?: string
}

export default function Desk({ x, y, isWorking = false, label }: Props): React.ReactElement {
  return (
    <div
      className="absolute"
      style={{ left: x, top: y }}
      aria-label={`${label ?? '책상'} 책상`}
    >
      {/* 책상 본체 */}
      <div
        className="bg-amber-800 border border-amber-700 rounded-sm"
        style={{ width: 40, height: 28 }}
      />
      {/* 모니터 */}
      <div
        className={`absolute bg-slate-900 border border-slate-600 rounded-sm ${isWorking ? 'monitor-working' : ''}`}
        style={{ width: 28, height: 20, top: -22, left: 6 }}
      >
        <div
          className={`w-full h-full rounded-sm ${isWorking ? 'bg-green-900' : 'bg-slate-800'}`}
          style={{ opacity: 0.8 }}
        />
      </div>
      {/* 모니터 받침 */}
      <div
        className="absolute bg-slate-700"
        style={{ width: 8, height: 4, top: -2, left: 16 }}
      />
    </div>
  )
}
