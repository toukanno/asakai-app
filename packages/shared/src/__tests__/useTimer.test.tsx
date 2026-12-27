import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatTime, useTimer } from '../hooks/useTimer'
import { renderHook } from './renderHook'

const tick = (ms: number) => {
  // 1秒ごとに state 更新とタイマーの張り直しが入るので、1秒ずつ進める
  for (let elapsed = 0; elapsed < ms; elapsed += 1000) {
    act(() => {
      vi.advanceTimersByTime(Math.min(1000, ms - elapsed))
    })
  }
}

describe('formatTime', () => {
  it('分:秒 の形式に整形する', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(5)).toBe('0:05')
    expect(formatTime(65)).toBe('1:05')
    expect(formatTime(600)).toBe('10:00')
  })
})

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('初期値は 分×60 秒', () => {
    const { result } = renderHook(useTimer, {
      initialProps: { minutes: 2, onComplete: vi.fn(), isActive: false },
    })
    expect(result.current.secondsLeft).toBe(120)
    expect(result.current.formattedTime).toBe('2:00')
    expect(result.current.progress).toBe(0)
    expect(result.current.isWarning).toBe(false)
    expect(result.current.isExpired).toBe(false)
  })

  it('アクティブな間だけ1秒ずつ減る', () => {
    const onComplete = vi.fn()
    const { result, rerender } = renderHook(useTimer, {
      initialProps: { minutes: 1, onComplete, isActive: true },
    })

    tick(10_000)
    expect(result.current.secondsLeft).toBe(50)

    rerender({ minutes: 1, onComplete, isActive: false })
    tick(10_000)
    expect(result.current.secondsLeft).toBe(50)

    rerender({ minutes: 1, onComplete, isActive: true })
    tick(5_000)
    expect(result.current.secondsLeft).toBe(45)
  })

  it('残り30秒以下で警告、0秒で終了になる', () => {
    const { result } = renderHook(useTimer, {
      initialProps: { minutes: 1, onComplete: vi.fn(), isActive: true },
    })

    tick(29_000)
    expect(result.current.isWarning).toBe(false)

    tick(1_000)
    expect(result.current.secondsLeft).toBe(30)
    expect(result.current.isWarning).toBe(true)
    expect(result.current.progress).toBe(50)

    tick(30_000)
    expect(result.current.secondsLeft).toBe(0)
    expect(result.current.isWarning).toBe(false)
    expect(result.current.isExpired).toBe(true)
    expect(result.current.progress).toBe(100)
  })

  it('StrictMode でも onComplete は1回だけ呼ばれる', () => {
    const onComplete = vi.fn()
    renderHook(useTimer, {
      initialProps: { minutes: 1, onComplete, isActive: true },
    })

    tick(59_000)
    expect(onComplete).not.toHaveBeenCalled()

    tick(1_000)
    expect(onComplete).toHaveBeenCalledTimes(1)

    tick(10_000)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('完了時は最新の onComplete を呼ぶ', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(useTimer, {
      initialProps: { minutes: 1, onComplete: first, isActive: true },
    })

    tick(30_000)
    rerender({ minutes: 1, onComplete: second, isActive: true })
    tick(30_000)

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('minutes が変わると残り時間をリセットする', () => {
    const onComplete = vi.fn()
    const { result, rerender } = renderHook(useTimer, {
      initialProps: { minutes: 1, onComplete, isActive: true },
    })

    tick(20_000)
    rerender({ minutes: 3, onComplete, isActive: true })
    expect(result.current.secondsLeft).toBe(180)
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('0分のタイマーは完了扱いだが onComplete は呼ばない', () => {
    const onComplete = vi.fn()
    const { result } = renderHook(useTimer, {
      initialProps: { minutes: 0, onComplete, isActive: true },
    })

    tick(3_000)
    expect(result.current.isExpired).toBe(true)
    expect(result.current.progress).toBe(0)
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('アンマウント後はタイマーが残らない', () => {
    const onComplete = vi.fn()
    const { unmount } = renderHook(useTimer, {
      initialProps: { minutes: 1, onComplete, isActive: true },
    })

    tick(5_000)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
