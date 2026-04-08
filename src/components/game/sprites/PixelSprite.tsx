import React, { useMemo } from 'react'
import type { SpriteFrame } from './spriteData'

interface Props {
  frame: SpriteFrame
  scale?: number
}

function buildBoxShadow(pixels: SpriteFrame['pixels'], scale: number): string {
  const parts: string[] = []
  for (let row = 0; row < pixels.length; row++) {
    for (let col = 0; col < pixels[row].length; col++) {
      const color = pixels[row][col]
      if (color !== null) {
        const x = col * scale
        const y = row * scale
        parts.push(`${x}px ${y}px 0 ${scale - 1}px ${color}`)
      }
    }
  }
  return parts.join(', ')
}

export default function PixelSprite({ frame, scale = 3 }: Props): React.ReactElement {
  const boxShadow = useMemo(
    () => buildBoxShadow(frame.pixels, scale),
    [frame, scale]
  )

  const size = `${scale}px`
  const canvasSize = `${12 * scale}px`

  return (
    <div
      style={{ width: canvasSize, height: canvasSize, position: 'relative' }}
      aria-hidden="true"
    >
      <div
        style={{
          width: size,
          height: size,
          boxShadow,
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      />
    </div>
  )
}
