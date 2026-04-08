import React from 'react'
import SvgCharacter from './sprites/SvgCharacter'
import { BOSS_POSITION } from '../../types/game'

export default function BossSprite(): React.ReactElement {
  return (
    <div
      className="absolute"
      style={{
        left: BOSS_POSITION.x - 20,
        top: BOSS_POSITION.y - 20,
        zIndex: 5,
      }}
      aria-label="사장"
    >
      <div
        className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap"
        style={{ fontSize: 9, color: '#FCD34D', fontWeight: 700 }}
      >
        사장
      </div>
      <SvgCharacter role="boss" size={44} />
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-emerald-400" />
    </div>
  )
}
