/**
 * Board generation and manipulation functions for Minesweeper
 * All functions are pure and immutable - they never mutate input
 */

import type { Board, Cell, Position } from './types'

/**
 * Check if a position is valid within board bounds
 */
export function isValidPosition(rows: number, cols: number, row: number, col: number): boolean {
  return row >= 0 && row < rows && col >= 0 && col < cols
}

/**
 * Create an empty board with all cells hidden and no mines
 */
export function createEmptyBoard(rows: number, cols: number): Board {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col): Cell => ({
      row,
      col,
      isMine: false,
      adjacentMines: 0,
      status: 'hidden',
    }))
  )
}

/**
 * Count total mines on a board
 */
export function countTotalMines(board: Board): number {
  return board.reduce(
    (total, row) => total + row.filter((cell) => cell.isMine).length,
    0
  )
}

/**
 * Get all positions in the safe zone around a click (3x3 area)
 */
function getSafeZone(rows: number, cols: number, position: Position | null): Set<string> {
  const safeZone = new Set<string>()

  if (position === null) {
    return safeZone
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = position.row + dr
      const c = position.col + dc
      if (isValidPosition(rows, cols, r, c)) {
        safeZone.add(`${r},${c}`)
      }
    }
  }

  return safeZone
}

/**
 * Place mines on the board, avoiding the safe zone around first click
 * Uses Fisher-Yates shuffle for random mine placement
 */
export function placeMines(
  board: Board,
  mineCount: number,
  firstClick: Position | null
): Board {
  const rows = board.length
  const cols = board[0].length
  const safeZone = getSafeZone(rows, cols, firstClick)

  // Get all valid positions for mines (excluding safe zone)
  const validPositions: Position[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!safeZone.has(`${row},${col}`)) {
        validPositions.push({ row, col })
      }
    }
  }

  // Shuffle and pick first mineCount positions (Fisher-Yates)
  const shuffled = [...validPositions]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = temp
  }

  const minePositions = new Set(
    shuffled.slice(0, mineCount).map((p) => `${p.row},${p.col}`)
  )

  // Create new board with mines placed
  return board.map((row) =>
    row.map((cell) => ({
      ...cell,
      isMine: minePositions.has(`${cell.row},${cell.col}`),
    }))
  )
}

/**
 * Calculate adjacent mine counts for all cells
 */
export function calculateAdjacentMines(board: Board): Board {
  const rows = board.length
  const cols = board[0].length

  // Direction offsets for all 8 neighbors
  const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],          [0, 1],
    [1, -1], [1, 0], [1, 1],
  ]

  return board.map((row) =>
    row.map((cell) => {
      let count = 0

      for (const [dr, dc] of directions) {
        const nr = cell.row + dr
        const nc = cell.col + dc

        if (isValidPosition(rows, cols, nr, nc) && board[nr][nc].isMine) {
          count++
        }
      }

      return {
        ...cell,
        adjacentMines: count,
      }
    })
  )
}

/**
 * Generate a complete board with mines and adjacent counts
 * If firstClick is provided, ensures the click position and its neighbors are safe
 */
export function generateBoard(
  rows: number,
  cols: number,
  mineCount: number,
  firstClick: Position | null
): Board {
  const emptyBoard = createEmptyBoard(rows, cols)
  const boardWithMines = placeMines(emptyBoard, mineCount, firstClick)
  return calculateAdjacentMines(boardWithMines)
}
