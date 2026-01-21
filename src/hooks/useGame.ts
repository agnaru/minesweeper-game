/**
 * useGame - Main game hook that wraps game engine with React state
 * Integrates game logic with timer and provides a clean API for components
 */

import { useState, useCallback, useEffect } from 'react'
import type { Board, Difficulty, DifficultyLevel, GameStatus } from '@/lib/game-engine'
import { initGame, handleReveal, handleFlag, handleChord, resetGame } from '@/lib/game-engine'
import { useTimer } from './useTimer'

interface UseGameReturn {
  readonly board: Board
  readonly status: GameStatus
  readonly minesRemaining: number
  readonly timeElapsed: number
  readonly difficulty: Difficulty
  readonly reveal: (row: number, col: number) => void
  readonly flag: (row: number, col: number) => void
  readonly chord: (row: number, col: number) => void
  readonly reset: () => void
  readonly changeDifficulty: (level: Exclude<DifficultyLevel, 'custom'>) => void
}

export function useGame(
  initialDifficulty: Exclude<DifficultyLevel, 'custom'> = 'beginner'
): UseGameReturn {
  const [gameState, setGameState] = useState(() => initGame(initialDifficulty))
  const timer = useTimer()

  // Stop timer when game ends
  useEffect(() => {
    if (gameState.status === 'won' || gameState.status === 'lost') {
      timer.stop()
    }
  }, [gameState.status, timer])

  const reveal = useCallback((row: number, col: number) => {
    setGameState((prevState) => {
      // Check bounds
      if (row < 0 || row >= prevState.board.length) {
        return prevState
      }
      if (col < 0 || col >= prevState.board[0].length) {
        return prevState
      }

      const newState = handleReveal(prevState, row, col)

      // Start timer on first reveal (when status changes from idle to playing)
      if (prevState.status === 'idle' && newState.status === 'playing') {
        // We need to start timer outside of setState to avoid issues
        // Using a timeout to defer the start call
        setTimeout(() => timer.start(), 0)
      }

      return newState
    })
  }, [timer])

  const flag = useCallback((row: number, col: number) => {
    setGameState((prevState) => {
      // Check bounds
      if (row < 0 || row >= prevState.board.length) {
        return prevState
      }
      if (col < 0 || col >= prevState.board[0].length) {
        return prevState
      }

      return handleFlag(prevState, row, col)
    })
  }, [])

  const chord = useCallback((row: number, col: number) => {
    setGameState((prevState) => {
      // Check bounds
      if (row < 0 || row >= prevState.board.length) {
        return prevState
      }
      if (col < 0 || col >= prevState.board[0].length) {
        return prevState
      }

      const newState = handleChord(prevState, row, col)

      // Start timer on first chord (when status changes from idle to playing)
      if (prevState.status === 'idle' && newState.status === 'playing') {
        setTimeout(() => timer.start(), 0)
      }

      return newState
    })
  }, [timer])

  const reset = useCallback(() => {
    timer.reset()
    setGameState((prevState) => resetGame(prevState))
  }, [timer])

  const changeDifficulty = useCallback((level: Exclude<DifficultyLevel, 'custom'>) => {
    timer.reset()
    setGameState(initGame(level))
  }, [timer])

  return {
    board: gameState.board,
    status: gameState.status,
    minesRemaining: gameState.minesRemaining,
    timeElapsed: timer.elapsedSeconds,
    difficulty: gameState.difficulty,
    reveal,
    flag,
    chord,
    reset,
    changeDifficulty,
  }
}
