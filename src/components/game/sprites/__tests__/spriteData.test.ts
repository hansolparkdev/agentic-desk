import { describe, it, expect } from 'vitest'
import { SPRITE_DATA } from '../spriteData'

describe('SPRITE_DATA', () => {
  const agents = ['boss', 'supervisor', 'installer', 'file_manager']

  it.each(agents)('%s 에이전트 스프라이트가 정의되어 있다', (agent) => {
    expect(SPRITE_DATA[agent]).toBeDefined()
  })

  it.each(agents)('%s 에이전트에 idle/walking/working 프레임이 있다', (agent) => {
    const sheet = SPRITE_DATA[agent]
    expect(sheet.idle.length).toBeGreaterThan(0)
    expect(sheet.walking.length).toBeGreaterThan(0)
    expect(sheet.working.length).toBeGreaterThan(0)
  })

  it.each(agents)('%s walking 프레임은 2개다', (agent) => {
    expect(SPRITE_DATA[agent].walking).toHaveLength(2)
  })

  it.each(agents)('%s 각 프레임의 픽셀 배열은 12행이다', (agent) => {
    const sheet = SPRITE_DATA[agent]
    for (const frame of [...sheet.idle, ...sheet.walking, ...sheet.working]) {
      expect(frame.pixels).toHaveLength(12)
    }
  })

  it.each(agents)('%s 각 픽셀 행은 12열이다', (agent) => {
    const sheet = SPRITE_DATA[agent]
    for (const frame of [...sheet.idle, ...sheet.walking, ...sheet.working]) {
      for (const row of frame.pixels) {
        expect(row).toHaveLength(12)
      }
    }
  })

  it('각 픽셀 값은 string | null 타입이다', () => {
    for (const agent of agents) {
      const sheet = SPRITE_DATA[agent]
      for (const frame of [...sheet.idle, ...sheet.walking, ...sheet.working]) {
        for (const row of frame.pixels) {
          for (const pixel of row) {
            expect(pixel === null || typeof pixel === 'string').toBe(true)
          }
        }
      }
    }
  })
})
