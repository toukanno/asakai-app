import { useState, useCallback, useEffect, useRef } from 'react'
import { icebreakers } from '../data/topics'

export function useIceBreaker() {
  const [topic, setTopic] = useState<string | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // アンマウント時にアニメーション用のタイマーを止める
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current)
    }
  }, [])

  const generateTopic = useCallback(() => {
    // 連打されてもタイマーが重複しないように、前のものを止めてから始める
    if (intervalRef.current !== null) clearInterval(intervalRef.current)
    setIsAnimating(true)
    let count = 0
    const interval = setInterval(() => {
      setTopic(icebreakers[Math.floor(Math.random() * icebreakers.length)])
      count++
      if (count >= 10) {
        clearInterval(interval)
        intervalRef.current = null
        setIsAnimating(false)
      }
    }, 80)
    intervalRef.current = interval
  }, [])

  return {
    topic,
    isAnimating,
    generateTopic,
  }
}
