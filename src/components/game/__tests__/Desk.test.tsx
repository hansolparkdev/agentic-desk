import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import Desk from '../Desk'

describe('Desk', () => {
  it('지정된 위치에 렌더링된다', () => {
    const { container } = render(<Desk x={100} y={200} />)
    const wrapper = container.querySelector('.absolute') as HTMLElement
    expect(wrapper.style.left).toBe('100px')
    expect(wrapper.style.top).toBe('200px')
  })

  it('label prop이 있으면 aria-label에 포함된다', () => {
    const { container } = render(<Desk x={0} y={0} label="팀장" />)
    const wrapper = container.querySelector('[aria-label]') as HTMLElement
    expect(wrapper.getAttribute('aria-label')).toBe('팀장 책상')
  })

  it('label이 없으면 기본값 책상으로 aria-label이 설정된다', () => {
    const { container } = render(<Desk x={0} y={0} />)
    const wrapper = container.querySelector('[aria-label]') as HTMLElement
    expect(wrapper.getAttribute('aria-label')).toBe('책상 책상')
  })

  it('isWorking이 true이면 monitor-working 클래스가 적용된다', () => {
    const { container } = render(<Desk x={0} y={0} isWorking={true} />)
    const monitor = container.querySelector('.monitor-working')
    expect(monitor).not.toBeNull()
  })

  it('isWorking이 false이면 monitor-working 클래스가 없다', () => {
    const { container } = render(<Desk x={0} y={0} isWorking={false} />)
    const monitor = container.querySelector('.monitor-working')
    expect(monitor).toBeNull()
  })

  it('isWorking이 true이면 모니터 배경이 green-900이다', () => {
    const { container } = render(<Desk x={0} y={0} isWorking={true} />)
    const screen = container.querySelector('.bg-green-900')
    expect(screen).not.toBeNull()
  })
})
