import React from 'react'
import { DESK_CONFIGS } from '../../types/game'
import IsometricDesk from './IsometricDesk'

interface Props {
  workingAgents: Set<string>
  children?: React.ReactNode
}

function WallPanel({ x, y, w, h }: { x: number; y: number; w: number; h: number }): React.ReactElement {
  return (
    <div
      className="absolute"
      style={{
        left: x, top: y, width: w, height: h,
        background: 'linear-gradient(180deg, #374151 0%, #1F2937 100%)',
        borderBottom: '3px solid #4B5563',
        boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.2)',
      }}
    />
  )
}

function FloorArea({ x, y, w, h, variant }: {
  x: number; y: number; w: number; h: number; variant: 'boss' | 'work'
}): React.ReactElement {
  const bg = variant === 'boss'
    ? 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)'
    : 'linear-gradient(135deg, #1A2332 0%, #0F172A 100%)'

  return (
    <div className="absolute" style={{ left: x, top: y, width: w, height: h, background: bg }}>
      {/* 바닥 무늬 */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 32px), repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 32px)',
      }} />
    </div>
  )
}

export default function OfficeMap({ workingAgents, children }: Props): React.ReactElement {
  return (
    <div
      className="relative overflow-hidden shrink-0 rounded-xl"
      style={{
        width: 640, height: 480,
        background: '#0B1120',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {/* 벽 */}
      <WallPanel x={0} y={0} w={640} h={20} />

      {/* 사장실 바닥 */}
      <FloorArea x={0} y={20} w={300} h={220} variant="boss" />
      {/* 작업 공간 바닥 */}
      <FloorArea x={300} y={20} w={340} h={460} variant="work" />
      <FloorArea x={0} y={240} w={300} h={240} variant="work" />

      {/* 사장실 벽 구분 */}
      <div className="absolute" style={{
        left: 300, top: 20, width: 3, height: 220,
        background: 'linear-gradient(180deg, #4B5563, #374151)',
        boxShadow: '2px 0 8px rgba(0,0,0,0.3)',
      }} />
      <div className="absolute" style={{
        left: 0, top: 240, width: 300, height: 3,
        background: 'linear-gradient(90deg, #4B5563, #374151)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }} />

      {/* 사장실 카펫 */}
      <div className="absolute" style={{
        left: 80, top: 80, width: 140, height: 100, borderRadius: 8,
        background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.1) 100%)',
        border: '1px solid rgba(99,102,241,0.1)',
      }} />

      {/* 사장실 조명 */}
      <div className="absolute rounded-full" style={{
        left: 110, top: 50, width: 80, height: 80,
        background: 'radial-gradient(circle, rgba(251,191,36,0.08) 0%, transparent 70%)',
      }} />

      {/* 장식 — 화분 */}
      <svg className="absolute" style={{ left: 12, top: 24 }} width="20" height="28" viewBox="0 0 20 28">
        <rect x="5" y="16" width="10" height="12" rx="2" fill="#8B4513" />
        <ellipse cx="10" cy="14" rx="8" ry="6" fill="#228B22" />
        <ellipse cx="8" cy="12" rx="4" ry="3" fill="#2E8B57" />
        <ellipse cx="13" cy="11" rx="3" ry="2.5" fill="#32CD32" />
      </svg>
      <svg className="absolute" style={{ left: 268, top: 205 }} width="20" height="28" viewBox="0 0 20 28">
        <rect x="5" y="16" width="10" height="12" rx="2" fill="#8B4513" />
        <ellipse cx="10" cy="14" rx="8" ry="6" fill="#228B22" />
        <ellipse cx="12" cy="12" rx="4" ry="3" fill="#2E8B57" />
      </svg>
      <svg className="absolute" style={{ left: 608, top: 24 }} width="20" height="28" viewBox="0 0 20 28">
        <rect x="5" y="16" width="10" height="12" rx="2" fill="#8B4513" />
        <ellipse cx="10" cy="14" rx="8" ry="6" fill="#228B22" />
        <ellipse cx="8" cy="11" rx="3" ry="2.5" fill="#32CD32" />
      </svg>
      <svg className="absolute" style={{ left: 608, top: 445 }} width="20" height="28" viewBox="0 0 20 28">
        <rect x="5" y="16" width="10" height="12" rx="2" fill="#8B4513" />
        <ellipse cx="10" cy="14" rx="8" ry="6" fill="#228B22" />
      </svg>

      {/* 사장 책상 (고급) */}
      <div className="absolute" style={{
        left: 100, top: 100, width: 80, height: 40,
        background: 'linear-gradient(135deg, #5C3D1A 0%, #8B6914 50%, #A67C00 100%)',
        borderRadius: 6,
        boxShadow: '0 6px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
      }}>
        <span style={{ position: 'absolute', bottom: -14, left: 0, width: '100%', textAlign: 'center', fontSize: 8, color: '#D4A017', fontWeight: 700, letterSpacing: 1 }}>
          BOSS
        </span>
      </div>

      {/* 영역 라벨 */}
      <span className="absolute select-none" style={{ left: 8, top: 222, fontSize: 9, color: '#475569', fontWeight: 700, letterSpacing: 2 }}>사장실</span>
      <span className="absolute select-none" style={{ left: 308, top: 95, fontSize: 9, color: '#475569', fontWeight: 700, letterSpacing: 2 }}>팀장</span>
      <span className="absolute select-none" style={{ left: 308, top: 215, fontSize: 9, color: '#475569', fontWeight: 700, letterSpacing: 2 }}>설치</span>
      <span className="absolute select-none" style={{ left: 8, top: 455, fontSize: 9, color: '#475569', fontWeight: 700, letterSpacing: 2 }}>파일</span>
      <span className="absolute select-none" style={{ left: 308, top: 455, fontSize: 9, color: '#475569', fontWeight: 700, letterSpacing: 2 }}>DB</span>

      {/* 에이전트 책상 */}
      {DESK_CONFIGS.map((desk) => (
        <IsometricDesk
          key={desk.agentId}
          x={desk.deskX - 30}
          y={desk.deskY - 30}
          isWorking={workingAgents.has(desk.agentId)}
          label={desk.label}
        />
      ))}

      {children}
    </div>
  )
}
