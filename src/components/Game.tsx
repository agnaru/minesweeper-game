/**
 * Game - Main game container component
 * Composes all game UI elements and manages game state via useGame hook
 */

import { useState } from 'react'
import type { Position } from '@/lib/game-engine'
import { useGame } from '@/hooks'
import { DifficultySelector } from './DifficultySelector'
import { GameHeader } from './GameHeader'
import { Board } from './Board'

export function Game() {
  const {
    board,
    status,
    minesRemaining,
    timeElapsed,
    difficulty,
    reveal,
    flag,
    chord,
    reset,
    changeDifficulty,
  } = useGame()

  // Track which mine was clicked (for exploded styling)
  const [explodedCell, setExplodedCell] = useState<Position | null>(null)

  const isGameOver = status === 'won' || status === 'lost'

  const handleReveal = (row: number, col: number) => {
    const cell = board[row][col]

    // Track if this reveal will hit a mine
    if (cell.isMine && cell.status === 'hidden') {
      setExplodedCell({ row, col })
    }

    reveal(row, col)
  }

  const handleChord = (row: number, col: number) => {
    chord(row, col)
  }

  const handleReset = () => {
    setExplodedCell(null)
    reset()
  }

  const handleChangeDifficulty = (level: 'beginner' | 'intermediate' | 'expert') => {
    setExplodedCell(null)
    changeDifficulty(level)
  }

  return (
    <div className="flex flex-col items-center">
      {/* Title */}
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Minesweeper</h1>

      {/* Difficulty selector */}
      <DifficultySelector
        current={difficulty.level as 'beginner' | 'intermediate' | 'expert'}
        onChange={handleChangeDifficulty}
        disabled={false}
      />

      {/* Game container */}
      <div className="bg-gray-300 p-4 rounded-lg shadow-lg">
        {/* Header with timer, reset, mines */}
        <GameHeader
          timeElapsed={timeElapsed}
          minesRemaining={minesRemaining}
          onReset={handleReset}
        />

        {/* Game board */}
        <div className="mt-2 p-2 bg-gray-400">
          <Board
            board={board}
            onReveal={handleReveal}
            onFlag={flag}
            onChord={handleChord}
            disabled={isGameOver}
            explodedCell={explodedCell}
          />
        </div>

        {/* Status message */}
        {status === 'won' && (
          <div className="mt-4 text-center p-3 bg-green-100 text-green-800 rounded-lg">
            <span className="text-2xl font-bold">You Win!</span>
            <p className="text-sm mt-1">Congratulations! You found all the mines.</p>
          </div>
        )}

        {status === 'lost' && (
          <div className="mt-4 text-center p-3 bg-red-100 text-red-800 rounded-lg">
            <span className="text-2xl font-bold">Game Over</span>
            <p className="text-sm mt-1">You hit a mine! Try again.</p>
          </div>
        )}
      </div>
    </div>
  )
}
