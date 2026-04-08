import { describe, it, expect } from 'vitest'
import { formatTime } from '../utils/formatTime'

function makeIso(offsetMs: number, from: Date): string {
  return new Date(from.getTime() - offsetMs).toISOString()
}

describe('formatTime', () => {
  const now = new Date('2024-06-15T06:30:00.000Z') // KST 15:30

  it('returns "방금" when less than 1 minute ago', () => {
    const iso = makeIso(30_000, now)
    expect(formatTime(iso, now)).toBe('방금')
  })

  it('returns "방금" for 0 seconds diff', () => {
    expect(formatTime(now.toISOString(), now)).toBe('방금')
  })

  it('returns "N분 전" for 1 minute ago', () => {
    const iso = makeIso(60_000, now)
    expect(formatTime(iso, now)).toBe('1분 전')
  })

  it('returns "N분 전" for 59 minutes ago', () => {
    const iso = makeIso(59 * 60_000, now)
    expect(formatTime(iso, now)).toBe('59분 전')
  })

  it('returns time string for same day more than 1 hour ago', () => {
    const sameDay = new Date('2024-06-15T00:00:00.000Z') // KST 09:00, same day
    const result = formatTime(sameDay.toISOString(), now)
    expect(result).toMatch(/\d{1,2}:\d{2}/)
  })

  it('returns "어제" for yesterday', () => {
    const yesterday = new Date('2024-06-14T01:00:00.000Z') // KST 6/14 10:00
    expect(formatTime(yesterday.toISOString(), now)).toBe('어제')
  })

  it('returns date string for older messages', () => {
    const old = new Date('2024-06-01T01:00:00.000Z')
    const result = formatTime(old.toISOString(), now)
    expect(result).toMatch(/6월/)
  })

  it('returns date string two days ago (not 어제)', () => {
    const twoDaysAgo = new Date('2024-06-13T01:00:00.000Z') // KST 6/13
    const result = formatTime(twoDaysAgo.toISOString(), now)
    expect(result).not.toBe('어제')
    expect(result).not.toBe('방금')
    expect(result).toMatch(/6월/)
  })
})
