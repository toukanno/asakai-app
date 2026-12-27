import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useShuffle } from '../hooks/useShuffle'
import { renderHook } from './renderHook'

const setup = () => renderHook(() => useShuffle(), { initialProps: undefined })

const addMembers = (result: { current: ReturnType<typeof useShuffle> }, text: string) => {
  act(() => result.current.setInput(text))
  act(() => result.current.addMembers())
}

describe('useShuffle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('カンマ・読点・改行で区切ってメンバーを登録する', () => {
    const { result } = setup()
    addMembers(result, '田中, 鈴木、佐藤\n 高橋 ,,')

    expect(result.current.members).toEqual(['田中', '鈴木', '佐藤', '高橋'])
    expect(result.current.input).toBe('')
  })

  it('空の入力では既存のメンバーを消さない', () => {
    const { result } = setup()
    addMembers(result, 'A,B')
    addMembers(result, ' , 、')

    expect(result.current.members).toEqual(['A', 'B'])
  })

  it('シャッフル結果は元のメンバーの並べ替えになる', () => {
    const { result } = setup()
    addMembers(result, 'A,B,C,D,E')

    act(() => result.current.shuffleMembers())
    expect(result.current.isShuffling).toBe(true)

    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.isShuffling).toBe(false)
    expect([...result.current.shuffled].sort()).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(result.current.members).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(vi.getTimerCount()).toBe(0)
  })

  it('メンバーがいないときはシャッフルを始めない', () => {
    const { result } = setup()
    act(() => result.current.shuffleMembers())

    expect(result.current.isShuffling).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('連打してもタイマーは1つだけ動く', () => {
    const { result } = setup()
    addMembers(result, 'A,B,C')

    act(() => result.current.shuffleMembers())
    act(() => result.current.shuffleMembers())
    expect(vi.getTimerCount()).toBe(1)

    act(() => {
      vi.advanceTimersByTime(800)
    })
    expect(result.current.isShuffling).toBe(false)
  })

  it('リセットで途中のシャッフルも止まる', () => {
    const { result } = setup()
    addMembers(result, 'A,B,C')

    act(() => result.current.shuffleMembers())
    act(() => result.current.resetMembers())

    expect(result.current.members).toEqual([])
    expect(result.current.shuffled).toEqual([])
    expect(result.current.isShuffling).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('アンマウント時にタイマーを片付ける', () => {
    const { result, unmount } = setup()
    addMembers(result, 'A,B,C')

    act(() => result.current.shuffleMembers())
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
