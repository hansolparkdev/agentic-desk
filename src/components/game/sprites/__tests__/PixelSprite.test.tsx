import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import PixelSprite from '../PixelSprite'
import type { SpriteFrame } from '../spriteData'

const simpleFrame: SpriteFrame = {
  pixels: [
    ['#FF0000', null],
    [null, '#00FF00'],
  ],
}

describe('PixelSprite', () => {
  it('렌더링 시 aria-hidden div가 생성된다', () => {
    const { container } = render(<PixelSprite frame={simpleFrame} />)
    const wrapper = container.querySelector('[aria-hidden="true"]')
    expect(wrapper).not.toBeNull()
  })

  it('scale prop이 적용된 크기로 렌더링된다', () => {
    const { container } = render(<PixelSprite frame={simpleFrame} scale={4} />)
    const wrapper = container.querySelector('[aria-hidden="true"]') as HTMLElement
    expect(wrapper.style.width).toBe('48px')  // 12 * 4
    expect(wrapper.style.height).toBe('48px')
  })

  it('기본 scale이 3이다', () => {
    const { container } = render(<PixelSprite frame={simpleFrame} />)
    const wrapper = container.querySelector('[aria-hidden="true"]') as HTMLElement
    expect(wrapper.style.width).toBe('36px')  // 12 * 3
  })

  it('box-shadow에 null 픽셀이 포함되지 않는다', () => {
    const { container } = render(<PixelSprite frame={simpleFrame} scale={1} />)
    const inner = container.querySelector('[aria-hidden="true"] div') as HTMLElement
    const shadow = inner.style.boxShadow
    // null 위치(0,1), (1,0) 은 빈값 - 색상 있는 픽셀만 포함
    expect(shadow).toContain('#FF0000')
    expect(shadow).toContain('#00FF00')
    // shadow에 undefined나 null 문자열이 없어야 함
    expect(shadow).not.toContain('null')
    expect(shadow).not.toContain('undefined')
  })

  it('scale에 따라 box-shadow 오프셋이 계산된다', () => {
    const scale = 2
    const { container } = render(<PixelSprite frame={simpleFrame} scale={scale} />)
    const inner = container.querySelector('[aria-hidden="true"] div') as HTMLElement
    const shadow = inner.style.boxShadow
    // (0,0) 픽셀 = 0*2=0px, 0*2=0px
    expect(shadow).toContain('0px 0px')
    // (1,1) 픽셀 = 1*2=2px, 1*2=2px
    expect(shadow).toContain('2px 2px')
  })
})
