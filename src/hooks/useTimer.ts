/**
 * useTimer - Custom hook for game timer functionality
 * Provides start/stop/reset controls with elapsed seconds tracking
 */

import { useState, useRef, useCallback, useEffect } from 'react'

interface UseTimerReturn {
  readonly elapsedSeconds: number
  readonly isRunning: boolean
  readonly start: () => void
  readonly stop: () => void
  readonly reset: () => void
}

export function useTimer(): UseTimerReturn {
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)

  const clearTimerInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    // Don't start if already running
    if (intervalRef.current !== null) {
      return
    }

    setIsRunning(true)
    intervalRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
  }, [])

  const stop = useCallback(() => {
    clearTimerInterval()
    setIsRunning(false)
  }, [clearTimerInterval])

  const reset = useCallback(() => {
    clearTimerInterval()
    setIsRunning(false)
    setElapsedSeconds(0)
  }, [clearTimerInterval])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimerInterval()
    }
  }, [clearTimerInterval])

  return {
    elapsedSeconds,
    isRunning,
    start,
    stop,
    reset,
  }
}
