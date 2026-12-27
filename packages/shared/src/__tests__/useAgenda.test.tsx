import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { agendaTemplates } from '../data/topics'
import { useAgenda } from '../hooks/useAgenda'
import { renderHook } from './renderHook'

const setup = () => renderHook(() => useAgenda(), { initialProps: undefined })

describe('useAgenda', () => {
  it('初期状態は未開始で、テンプレートどおりの項目を持つ', () => {
    const { result } = setup()
    expect(result.current.items).toHaveLength(agendaTemplates.length)
    expect(result.current.items.every(item => !item.completed)).toBe(true)
    expect(result.current.currentIndex).toBeNull()
    expect(result.current.isRunning).toBe(false)
    expect(result.current.allDone).toBe(false)
    expect(result.current.totalMinutes).toBe(
      agendaTemplates.reduce((sum, t) => sum + t.duration, 0),
    )
  })

  it('開始すると最初の項目から始まる', () => {
    const { result } = setup()
    act(() => result.current.startMeeting())
    expect(result.current.currentIndex).toBe(0)
    expect(result.current.isRunning).toBe(true)
    expect(result.current.isPaused).toBe(false)
  })

  it('タイマー完了で1項目だけ進む（StrictMode でも飛ばさない）', () => {
    const { result } = setup()
    act(() => result.current.startMeeting())
    act(() => result.current.handleTimerComplete())

    expect(result.current.currentIndex).toBe(1)
    expect(result.current.items[0].completed).toBe(true)
    expect(result.current.items[1].completed).toBe(false)
  })

  it('スキップでも次の項目へ進み、完了扱いになる', () => {
    const { result } = setup()
    act(() => result.current.startMeeting())
    act(() => result.current.skipItem())
    act(() => result.current.skipItem())

    expect(result.current.currentIndex).toBe(2)
    expect(result.current.items.filter(item => item.completed)).toHaveLength(2)
  })

  it('最後の項目が終わると朝会が完了する', () => {
    const { result } = setup()
    act(() => result.current.startMeeting())
    for (let i = 0; i < agendaTemplates.length; i++) {
      act(() => result.current.handleTimerComplete())
    }

    expect(result.current.allDone).toBe(true)
    expect(result.current.isRunning).toBe(false)
    expect(result.current.currentIndex).toBeNull()
  })

  it('開始前のタイマー完了は何もしない', () => {
    const { result } = setup()
    act(() => result.current.handleTimerComplete())
    expect(result.current.currentIndex).toBeNull()
    expect(result.current.items.every(item => !item.completed)).toBe(true)
  })

  it('一時停止を切り替えられる', () => {
    const { result } = setup()
    act(() => result.current.startMeeting())
    act(() => result.current.togglePause())
    expect(result.current.isPaused).toBe(true)
    act(() => result.current.togglePause())
    expect(result.current.isPaused).toBe(false)
  })

  it('リセットで初期状態に戻る', () => {
    const { result } = setup()
    act(() => result.current.startMeeting())
    act(() => result.current.handleTimerComplete())
    act(() => result.current.togglePause())
    act(() => result.current.resetMeeting())

    expect(result.current.currentIndex).toBeNull()
    expect(result.current.isRunning).toBe(false)
    expect(result.current.isPaused).toBe(false)
    expect(result.current.items.every(item => !item.completed)).toBe(true)
  })
})
