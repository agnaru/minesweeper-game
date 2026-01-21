/**
 * Tests for useTimer hook
 * TDD: RED phase - tests written before implementation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTimer } from './useTimer'

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('initial state', () => {
    it('returns 0 elapsed seconds initially', () => {
      const { result } = renderHook(() => useTimer())

      expect(result.current.elapsedSeconds).toBe(0)
    })

    it('returns isRunning as false initially', () => {
      const { result } = renderHook(() => useTimer())

      expect(result.current.isRunning).toBe(false)
    })
  })

  describe('start', () => {
    it('starts the timer when start is called', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      expect(result.current.isRunning).toBe(true)
    })

    it('increments elapsed seconds after 1 second', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      expect(result.current.elapsedSeconds).toBe(0)

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      expect(result.current.elapsedSeconds).toBe(1)
    })

    it('increments elapsed seconds correctly over multiple seconds', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(result.current.elapsedSeconds).toBe(5)
    })

    it('does not restart timer if already running', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      // Try to start again
      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })

      // Should be 5 seconds total, not 2
      expect(result.current.elapsedSeconds).toBe(5)
    })
  })

  describe('stop', () => {
    it('stops the timer when stop is called', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      act(() => {
        result.current.stop()
      })

      expect(result.current.isRunning).toBe(false)
    })

    it('preserves elapsed time after stop', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      act(() => {
        result.current.stop()
      })

      expect(result.current.elapsedSeconds).toBe(3)
    })

    it('does not increment time after stop', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      act(() => {
        result.current.stop()
      })

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(result.current.elapsedSeconds).toBe(3)
    })
  })

  describe('reset', () => {
    it('resets elapsed time to 0', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      act(() => {
        result.current.reset()
      })

      expect(result.current.elapsedSeconds).toBe(0)
    })

    it('stops the timer on reset', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })

      act(() => {
        result.current.reset()
      })

      expect(result.current.isRunning).toBe(false)
    })

    it('can be started again after reset', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      act(() => {
        result.current.reset()
      })

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(result.current.elapsedSeconds).toBe(3)
      expect(result.current.isRunning).toBe(true)
    })
  })

  describe('cleanup', () => {
    it('clears interval on unmount', () => {
      const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval')
      const { result, unmount } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
      })

      unmount()

      expect(clearIntervalSpy).toHaveBeenCalled()
      clearIntervalSpy.mockRestore()
    })
  })

  describe('edge cases', () => {
    it('handles stop when timer is not running', () => {
      const { result } = renderHook(() => useTimer())

      // Should not throw
      act(() => {
        result.current.stop()
      })

      expect(result.current.elapsedSeconds).toBe(0)
      expect(result.current.isRunning).toBe(false)
    })

    it('handles reset when timer is not running', () => {
      const { result } = renderHook(() => useTimer())

      // Should not throw
      act(() => {
        result.current.reset()
      })

      expect(result.current.elapsedSeconds).toBe(0)
      expect(result.current.isRunning).toBe(false)
    })

    it('handles multiple rapid start/stop calls', () => {
      const { result } = renderHook(() => useTimer())

      act(() => {
        result.current.start()
        result.current.stop()
        result.current.start()
        result.current.stop()
        result.current.start()
      })

      expect(result.current.isRunning).toBe(true)

      act(() => {
        vi.advanceTimersByTime(2000)
      })

      expect(result.current.elapsedSeconds).toBe(2)
    })
  })
})
