import { useState, useEffect, useRef } from 'react'

interface UseTimerOptions {
  minutes: number
  onComplete: () => void
  isActive: boolean
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const sec = totalSeconds % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export function useTimer({ minutes, onComplete, isActive }: UseTimerOptions) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60)
  const totalSeconds = minutes * 60

  // 最新の onComplete を保持する（コールバックが変わってもタイマーを張り直さない）
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const prevSecondsRef = useRef(secondsLeft)

  useEffect(() => {
    prevSecondsRef.current = minutes * 60
    setSecondsLeft(minutes * 60)
  }, [minutes])

  useEffect(() => {
    if (!isActive || secondsLeft <= 0) return

    const timeout = setTimeout(() => {
      setSecondsLeft(prev => Math.max(prev - 1, 0))
    }, 1000)

    return () => clearTimeout(timeout)
  }, [isActive, secondsLeft])

  // 完了通知は state 更新関数の外で行う。
  // 更新関数の中で呼ぶと StrictMode の二重実行で onComplete が2回呼ばれ、
  // アジェンダが1つ飛ばされてしまう。
  useEffect(() => {
    const prev = prevSecondsRef.current
    prevSecondsRef.current = secondsLeft
    if (prev > 0 && secondsLeft === 0) {
      onCompleteRef.current()
    }
  }, [secondsLeft])

  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0
  const isWarning = secondsLeft <= 30 && secondsLeft > 0
  const isExpired = secondsLeft === 0

  return {
    secondsLeft,
    formattedTime: formatTime(secondsLeft),
    progress,
    isWarning,
    isExpired,
  }
}
