import { useState, useCallback, useEffect, useRef } from 'react'

export function useShuffle() {
  const [input, setInput] = useState('')
  const [members, setMembers] = useState<string[]>([])
  const [shuffled, setShuffled] = useState<string[]>([])
  const [isShuffling, setIsShuffling] = useState(false)

  const addMembers = useCallback(() => {
    const newMembers = input
      .split(/[,、\n]/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
    if (newMembers.length > 0) {
      setMembers(newMembers)
      setShuffled([])
      setInput('')
    }
  }, [input])

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopShuffle = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // アンマウント時にアニメーション用のタイマーを止める
  useEffect(() => stopShuffle, [stopShuffle])

  const shuffleMembers = useCallback(() => {
    if (members.length === 0) return
    // 連打されてもタイマーが重複しないように、前のものを止めてから始める
    stopShuffle()
    setIsShuffling(true)
    let count = 0
    const interval = setInterval(() => {
      const arr = [...members]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]]
      }
      setShuffled(arr)
      count++
      if (count >= 8) {
        clearInterval(interval)
        intervalRef.current = null
        setIsShuffling(false)
      }
    }, 100)
    intervalRef.current = interval
  }, [members, stopShuffle])

  const resetMembers = useCallback(() => {
    stopShuffle()
    setIsShuffling(false)
    setMembers([])
    setShuffled([])
  }, [stopShuffle])

  return {
    input,
    setInput,
    members,
    shuffled,
    isShuffling,
    addMembers,
    shuffleMembers,
    resetMembers,
  }
}
