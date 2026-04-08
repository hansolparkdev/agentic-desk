import React from 'react'

interface Props {
  x: number
  y: number
  isWorking: boolean
  label: string
}

export default function IsometricDesk({ x, y, isWorking, label }: Props): React.ReactElement {
  return (
    <div className="absolute select-none" style={{ left: x, top: y }}>
      {/* 책상 상판 */}
      <div
        className="relative"
        style={{
          width: 60, height: 30,
          background: 'linear-gradient(135deg, #8B6914 0%, #A67C00 50%, #C5961A 100%)',
          borderRadius: 4,
          boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        }}
      >
        {/* 모니터 */}
        <div
          className="absolute"
          style={{
            left: 18, top: -22, width: 24, height: 18,
            background: isWorking
              ? 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)'
              : '#1a1a2e',
            borderRadius: 3,
            border: '2px solid #2d3436',
            boxShadow: isWorking
              ? '0 0 8px rgba(116, 185, 255, 0.4), inset 0 0 10px rgba(116, 185, 255, 0.1)'
              : '0 2px 4px rgba(0,0,0,0.3)',
          }}
        >
          {isWorking && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="flex gap-0.5">
                <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse" />
                <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse [animation-delay:0.2s]" />
                <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>
        {/* 모니터 받침 */}
        <div
          className="absolute"
          style={{
            left: 27, top: -4, width: 6, height: 6,
            background: '#636e72',
            borderRadius: 1,
          }}
        />
        {/* 키보드 */}
        <div
          className="absolute"
          style={{
            left: 15, top: 8, width: 20, height: 6,
            background: '#2d3436',
            borderRadius: 2,
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
        />
        {/* 마우스 */}
        <div
          className="absolute"
          style={{
            left: 40, top: 10, width: 5, height: 7,
            background: '#2d3436',
            borderRadius: 3,
          }}
        />
      </div>
      {/* 책상 다리 */}
      <div className="flex justify-between px-1" style={{ marginTop: 1 }}>
        <div style={{ width: 4, height: 12, background: '#6B5B1F', borderRadius: 1 }} />
        <div style={{ width: 4, height: 12, background: '#6B5B1F', borderRadius: 1 }} />
      </div>
      {/* 의자 */}
      <div
        className="absolute"
        style={{
          left: 15, top: 34, width: 30, height: 16,
          background: 'linear-gradient(180deg, #2d3436 0%, #1a1a2e 100%)',
          borderRadius: '8px 8px 4px 4px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        }}
      />
      {/* 라벨 */}
      <span
        className="absolute text-center w-full"
        style={{ top: 54, fontSize: 8, color: '#94a3b8', fontWeight: 600 }}
      >
        {label}
      </span>
    </div>
  )
}
