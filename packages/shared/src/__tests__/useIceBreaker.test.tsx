import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { icebreakers } from '../data/topics'
import { useIceBreaker } from '../hooks/useIceBreaker'
import { renderHook } from './renderHook'

const setup = () => renderHook(() => useIceBreaker(), { initialProps: undefined })

describe('useIceBreaker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('初期状態ではお題がない', () => {
    const { result } = setup()
    expect(result.current.topic).toBeNull()
    expect(result.current.isAnimating).toBe(false)
  })

  it('アニメーション後にお題リストの中から1つ決まる', () => {
    const { result } = setup()

    act(() => result.current.generateTopic())
    expect(result.current.isAnimating).toBe(true)

    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(icebreakers).toContain(result.current.topic)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('連打してもタイマーは1つだけ動く', () => {
    const { result } = setup()

    act(() => result.current.generateTopic())
    act(() => result.current.generateTopic())
    expect(vi.getTimerCount()).toBe(1)
  })

  it('アンマウント時にタイマーを片付ける', () => {
    const { result, unmount } = setup()

    act(() => result.current.generateTopic())
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
