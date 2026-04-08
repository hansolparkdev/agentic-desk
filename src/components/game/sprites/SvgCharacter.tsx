import React from 'react'

interface Props {
  role: 'boss' | 'supervisor' | 'installer' | 'file_manager' | 'db'
  size?: number
  isWorking?: boolean
}

const PALETTES: Record<string, { hair: string; shirt: string; skin: string; accent: string }> = {
  boss: { hair: '#1a1a2e', shirt: '#2d3436', skin: '#ffeaa7', accent: '#fdcb6e' },
  supervisor: { hair: '#2d3436', shirt: '#0984e3', skin: '#ffeaa7', accent: '#74b9ff' },
  installer: { hair: '#636e72', shirt: '#6c5ce7', skin: '#ffeaa7', accent: '#a29bfe' },
  file_manager: { hair: '#2d3436', shirt: '#00b894', skin: '#ffeaa7', accent: '#55efc4' },
  db: { hair: '#e17055', shirt: '#d63031', skin: '#ffeaa7', accent: '#ff7675' },
}

export default function SvgCharacter({ role, size = 40, isWorking }: Props): React.ReactElement {
  const p = PALETTES[role] ?? PALETTES.boss
  const s = size

  return (
    <svg width={s} height={s} viewBox="0 0 40 40" className={isWorking ? 'animate-pulse' : ''}>
      {/* 그림자 */}
      <ellipse cx="20" cy="38" rx="10" ry="3" fill="rgba(0,0,0,0.2)" />
      {/* 몸통 */}
      <rect x="12" y="20" width="16" height="14" rx="3" fill={p.shirt} />
      {/* 넥타이/악세서리 */}
      <rect x="18" y="20" width="4" height="8" rx="1" fill={p.accent} />
      {/* 팔 */}
      <rect x="7" y="22" width="5" height="10" rx="2" fill={p.shirt} />
      <rect x="28" y="22" width="5" height="10" rx="2" fill={p.shirt} />
      {/* 손 */}
      <circle cx="9.5" cy="33" r="2.5" fill={p.skin} />
      <circle cx="30.5" cy="33" r="2.5" fill={p.skin} />
      {/* 머리 */}
      <circle cx="20" cy="12" r="10" fill={p.skin} />
      {/* 머리카락 */}
      <path d="M10 12 Q10 4 20 3 Q30 4 30 12 Q28 7 20 6 Q12 7 10 12Z" fill={p.hair} />
      {/* 눈 */}
      <circle cx="16" cy="13" r="1.5" fill="#2d3436" />
      <circle cx="24" cy="13" r="1.5" fill="#2d3436" />
      {/* 눈 하이라이트 */}
      <circle cx="16.5" cy="12.5" r="0.5" fill="white" />
      <circle cx="24.5" cy="12.5" r="0.5" fill="white" />
      {/* 입 */}
      <path d="M17 17 Q20 19 23 17" stroke="#e17055" strokeWidth="0.8" fill="none" />
      {/* 역할 뱃지 */}
      {role === 'boss' && <text x="20" y="8" textAnchor="middle" fontSize="6" fill={p.accent}>👑</text>}
    </svg>
  )
}
