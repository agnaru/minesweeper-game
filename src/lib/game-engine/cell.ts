/**
 * Cell operations for Minesweeper
 * All functions are pure and immutable - they never mutate input
 */

import type { Board, Cell } from './types'
import { isValidPosition } from './board'

/**
 * Direction offsets for all 8 neighbors
 */
const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],          [0, 1],
  [1, -1], [1, 0], [1, 1],
] as const

/**
 * Get all neighboring cells for a given position
 */
export function getCellNeighbors(board: Board, row: number, col: number): Cell[] {
  const rows = board.length
  const cols = board[0].length
  const neighbors: Cell[] = []

  for (const [dr, dc] of DIRECTIONS) {
    const nr = row + dr
    const nc = col + dc

    if (isValidPosition(rows, cols, nr, nc)) {
      neighbors.push(board[nr][nc])
    }
  }

  return neighbors
}

/**
 * Toggle flag on a cell
 * - Hidden -> Flagged
 * - Flagged -> Hidden
 * - Revealed -> No change
 */
export function toggleFlag(board: Board, row: number, col: number): Board {
  return board.map((r, ri) =>
    r.map((cell, ci) => {
      if (ri !== row || ci !== col) {
        return cell
      }

      // Cannot flag/unflag revealed cells
      if (cell.status === 'revealed') {
        return cell
      }

      return {
        ...cell,
        status: cell.status === 'flagged' ? 'hidden' : 'flagged',
      }
    })
  )
}

/**
 * Reveal a cell and perform flood fill if it's empty
 * Uses iterative BFS to avoid stack overflow on large boards
 */
export function revealCell(board: Board, row: number, col: number): Board {
  const rows = board.length
  const cols = board[0].length

  // Cannot reveal if already revealed or flagged
  const targetCell = board[row][col]
  if (targetCell.status !== 'hidden') {
    return board
  }

  // Create a mutable copy for processing
  const revealed = new Set<string>()
  const queue: Array<{ row: number; col: number }> = [{ row, col }]

  // Process queue for flood fill (BFS)
  while (queue.length > 0) {
    const current = queue.shift()!
    const key = `${current.row},${current.col}`

    if (revealed.has(key)) {
      continue
    }

    const cell = board[current.row][current.col]

    // Skip if not hidden (already revealed or flagged)
    if (cell.status !== 'hidden') {
      continue
    }

    revealed.add(key)

    // If this cell has no adjacent mines and is not a mine, reveal neighbors
    if (!cell.isMine && cell.adjacentMines === 0) {
      for (const [dr, dc] of DIRECTIONS) {
        const nr = current.row + dr
        const nc = current.col + dc

        if (isValidPosition(rows, cols, nr, nc)) {
          const neighborKey = `${nr},${nc}`
          if (!revealed.has(neighborKey)) {
            queue.push({ row: nr, col: nc })
          }
        }
      }
    }
  }

  // Create new board with revealed cells
  return board.map((r) =>
    r.map((cell) => {
      const key = `${cell.row},${cell.col}`
      if (revealed.has(key)) {
        return { ...cell, status: 'revealed' as const }
      }
      return cell
    })
  )
}

/**
 * Reveal all mines on the board (used when game is lost)
 */
export function revealAllMines(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => {
      if (cell.isMine) {
        return { ...cell, status: 'revealed' as const }
      }
      return cell
    })
  )
}

/**
 * Count the number of revealed cells on the board
 */
export function countRevealedCells(board: Board): number {
  return board.reduce(
    (total, row) => total + row.filter((cell) => cell.status === 'revealed').length,
    0
  )
}

/**
 * Count the number of flagged cells on the board
 */
export function countFlaggedCells(board: Board): number {
  return board.reduce(
    (total, row) => total + row.filter((cell) => cell.status === 'flagged').length,
    0
  )
}

/**
 * Count the number of questioned cells on the board
 */
export function countQuestionedCells(board: Board): number {
  return board.reduce(
    (total, row) => total + row.filter((cell) => cell.status === 'questioned').length,
    0
  )
}

/**
 * Cycle through cell states: hidden → flagged → questioned → hidden
 * This is the three-way toggle for marking cells
 */
export function cycleCell(board: Board, row: number, col: number): Board {
  return board.map((r, ri) =>
    r.map((cell, ci) => {
      if (ri !== row || ci !== col) {
        return cell
      }

      // Cannot cycle revealed cells
      if (cell.status === 'revealed') {
        return cell
      }

      // Three-way cycle
      const nextStatus =
        cell.status === 'hidden' ? 'flagged' :
        cell.status === 'flagged' ? 'questioned' :
        'hidden' // questioned → hidden

      return {
        ...cell,
        status: nextStatus,
      }
    })
  )
}

/**
 * Reveal all cells on the board (used when game is won)
 * Reveals hidden, flagged, and questioned cells
 */
export function revealAllCells(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => ({
      ...cell,
      status: 'revealed' as const,
    }))
  )
}

/**
 * Perform chord operation on a revealed cell
 * Reveals all unflagged neighbors if the number of flagged neighbors matches adjacentMines
 *
 * @returns Object with:
 *   - success: Whether the chord was valid and executed
 *   - board: The updated board (same as input if chord was invalid)
 *   - hitMine: Whether a mine was revealed (game over condition)
 */
export function chordCell(
  board: Board,
  row: number,
  col: number
): { success: boolean; board: Board; hitMine: boolean } {
  const cell = board[row][col]

  // Validate: cell must be revealed
  if (cell.status !== 'revealed') {
    return { success: false, board, hitMine: false }
  }

  // Validate: cell must have adjacent mines (no-op on empty cells)
  if (cell.adjacentMines === 0) {
    return { success: false, board, hitMine: false }
  }

  // Get all neighbors
  const neighbors = getCellNeighbors(board, row, col)

  // Count flagged neighbors
  const flaggedCount = neighbors.filter((n) => n.status === 'flagged').length

  // Validate: flagged count must match adjacent mines
  if (flaggedCount !== cell.adjacentMines) {
    return { success: false, board, hitMine: false }
  }

  // Reveal all hidden (unflagged) neighbors
  let updatedBoard = board
  let hitMine = false

  for (const neighbor of neighbors) {
    // Skip if already revealed or flagged
    if (neighbor.status !== 'hidden') {
      continue
    }

    // Check if this neighbor is a mine before revealing
    if (neighbor.isMine) {
      hitMine = true
    }

    // Reveal the neighbor (this will trigger flood fill if it's empty)
    updatedBoard = revealCell(updatedBoard, neighbor.row, neighbor.col)
  }

  return { success: true, board: updatedBoard, hitMine }
}
