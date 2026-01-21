import { describe, it, expect } from 'vitest'
import {
  revealCell,
  toggleFlag,
  cycleCell,
  getCellNeighbors,
  revealAllMines,
  revealAllCells,
  countRevealedCells,
  countFlaggedCells,
  countQuestionedCells,
  chordCell,
} from './cell'
import { createEmptyBoard, calculateAdjacentMines } from './board'
import type { Board, Position } from './types'

/**
 * Helper to create a test board with specific mine positions
 */
function createTestBoard(
  rows: number,
  cols: number,
  minePositions: Position[]
): Board {
  let board: Board = createEmptyBoard(rows, cols)

  board = board.map((row) =>
    row.map((cell) => ({
      ...cell,
      isMine: minePositions.some((p) => p.row === cell.row && p.col === cell.col),
    }))
  )

  return calculateAdjacentMines(board)
}

describe('cell', () => {
  describe('getCellNeighbors', () => {
    it('returns 8 neighbors for center cell', () => {
      const board = createEmptyBoard(5, 5)
      const neighbors = getCellNeighbors(board, 2, 2)

      expect(neighbors.length).toBe(8)
    })

    it('returns 3 neighbors for corner cell', () => {
      const board = createEmptyBoard(5, 5)

      // Top-left corner
      expect(getCellNeighbors(board, 0, 0).length).toBe(3)
      // Top-right corner
      expect(getCellNeighbors(board, 0, 4).length).toBe(3)
      // Bottom-left corner
      expect(getCellNeighbors(board, 4, 0).length).toBe(3)
      // Bottom-right corner
      expect(getCellNeighbors(board, 4, 4).length).toBe(3)
    })

    it('returns 5 neighbors for edge cell (non-corner)', () => {
      const board = createEmptyBoard(5, 5)

      // Top edge
      expect(getCellNeighbors(board, 0, 2).length).toBe(5)
      // Left edge
      expect(getCellNeighbors(board, 2, 0).length).toBe(5)
      // Right edge
      expect(getCellNeighbors(board, 2, 4).length).toBe(5)
      // Bottom edge
      expect(getCellNeighbors(board, 4, 2).length).toBe(5)
    })

    it('returns correct neighbor cells', () => {
      const board = createEmptyBoard(3, 3)
      const neighbors = getCellNeighbors(board, 1, 1)

      const positions = neighbors.map((c) => ({ row: c.row, col: c.col }))

      expect(positions).toContainEqual({ row: 0, col: 0 })
      expect(positions).toContainEqual({ row: 0, col: 1 })
      expect(positions).toContainEqual({ row: 0, col: 2 })
      expect(positions).toContainEqual({ row: 1, col: 0 })
      expect(positions).toContainEqual({ row: 1, col: 2 })
      expect(positions).toContainEqual({ row: 2, col: 0 })
      expect(positions).toContainEqual({ row: 2, col: 1 })
      expect(positions).toContainEqual({ row: 2, col: 2 })
    })

    it('does not include the cell itself in neighbors', () => {
      const board = createEmptyBoard(3, 3)
      const neighbors = getCellNeighbors(board, 1, 1)

      const positions = neighbors.map((c) => ({ row: c.row, col: c.col }))
      expect(positions).not.toContainEqual({ row: 1, col: 1 })
    })
  })

  describe('toggleFlag', () => {
    it('flags a hidden cell', () => {
      const board = createEmptyBoard(3, 3)
      const result = toggleFlag(board, 1, 1)

      expect(result[1][1].status).toBe('flagged')
    })

    it('unflags a flagged cell', () => {
      let board: Board = createEmptyBoard(3, 3)
      board = toggleFlag(board, 1, 1) // Flag it
      const result = toggleFlag(board, 1, 1) // Unflag it

      expect(result[1][1].status).toBe('hidden')
    })

    it('does not change a revealed cell', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Manually reveal a cell
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      const result = toggleFlag(board, 1, 1)
      expect(result[1][1].status).toBe('revealed')
    })

    it('does not mutate the original board', () => {
      const board = createEmptyBoard(3, 3)
      const originalBoard = JSON.parse(JSON.stringify(board))

      toggleFlag(board, 1, 1)

      expect(board).toEqual(originalBoard)
    })

    it('only modifies the target cell', () => {
      const board = createEmptyBoard(3, 3)
      const result = toggleFlag(board, 1, 1)

      // Check that other cells are unchanged
      expect(result[0][0].status).toBe('hidden')
      expect(result[0][1].status).toBe('hidden')
      expect(result[2][2].status).toBe('hidden')
    })
  })

  describe('cycleCell', () => {
    it('cycles hidden → flagged', () => {
      const board = createEmptyBoard(3, 3)
      const result = cycleCell(board, 1, 1)

      expect(result[1][1].status).toBe('flagged')
    })

    it('cycles flagged → questioned', () => {
      let board: Board = createEmptyBoard(3, 3)
      board = cycleCell(board, 1, 1) // hidden → flagged
      const result = cycleCell(board, 1, 1) // flagged → questioned

      expect(result[1][1].status).toBe('questioned')
    })

    it('cycles questioned → hidden', () => {
      let board: Board = createEmptyBoard(3, 3)
      board = cycleCell(board, 1, 1) // hidden → flagged
      board = cycleCell(board, 1, 1) // flagged → questioned
      const result = cycleCell(board, 1, 1) // questioned → hidden

      expect(result[1][1].status).toBe('hidden')
    })

    it('completes full cycle: hidden → flagged → questioned → hidden', () => {
      let board: Board = createEmptyBoard(3, 3)

      expect(board[1][1].status).toBe('hidden')

      board = cycleCell(board, 1, 1)
      expect(board[1][1].status).toBe('flagged')

      board = cycleCell(board, 1, 1)
      expect(board[1][1].status).toBe('questioned')

      board = cycleCell(board, 1, 1)
      expect(board[1][1].status).toBe('hidden')
    })

    it('does not change a revealed cell', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Manually reveal a cell
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      const result = cycleCell(board, 1, 1)
      expect(result[1][1].status).toBe('revealed')
    })

    it('does not mutate the original board', () => {
      const board = createEmptyBoard(3, 3)
      const originalBoard = JSON.parse(JSON.stringify(board))

      cycleCell(board, 1, 1)

      expect(board).toEqual(originalBoard)
    })

    it('only modifies the target cell', () => {
      const board = createEmptyBoard(3, 3)
      const result = cycleCell(board, 1, 1)

      // Check that other cells are unchanged
      expect(result[0][0].status).toBe('hidden')
      expect(result[0][1].status).toBe('hidden')
      expect(result[2][2].status).toBe('hidden')
    })
  })

  describe('revealCell', () => {
    it('reveals a single cell with adjacent mines', () => {
      // Create board with mine at (0, 0)
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])
      const result = revealCell(board, 1, 1)

      expect(result[1][1].status).toBe('revealed')
      // Should not reveal other cells since (1,1) has adjacent mine
      expect(result[0][1].status).toBe('hidden')
    })

    it('performs flood fill for empty cell', () => {
      // Create board with mine at far corner only
      const board = createTestBoard(5, 5, [{ row: 4, col: 4 }])
      const result = revealCell(board, 0, 0)

      // The empty area should be revealed via flood fill
      expect(result[0][0].status).toBe('revealed')
      expect(result[0][1].status).toBe('revealed')
      expect(result[1][0].status).toBe('revealed')
      expect(result[1][1].status).toBe('revealed')
    })

    it('stops flood fill at numbered cells', () => {
      // Mine at (2, 2), reveal from (0, 0)
      const board = createTestBoard(5, 5, [{ row: 2, col: 2 }])
      const result = revealCell(board, 0, 0)

      // Cells adjacent to mine should be revealed but numbered
      expect(result[1][1].status).toBe('revealed')
      expect(result[1][1].adjacentMines).toBe(1)

      // Mine should not be revealed
      expect(result[2][2].status).toBe('hidden')
    })

    it('does not reveal flagged cells during flood fill', () => {
      const board = createTestBoard(5, 5, [{ row: 4, col: 4 }])
      // Flag a cell
      const boardWithFlag = toggleFlag(board, 1, 1)
      const result = revealCell(boardWithFlag, 0, 0)

      // Flagged cell should remain flagged
      expect(result[1][1].status).toBe('flagged')
    })

    it('does not change already revealed cells', () => {
      const board = createTestBoard(3, 3, [{ row: 2, col: 2 }])

      // Manually reveal a cell
      const boardWithRevealed: Board = board.map((row) =>
        row.map((cell) =>
          cell.row === 0 && cell.col === 0
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      const result = revealCell(boardWithRevealed, 0, 0)

      // Should still be revealed, no changes
      expect(result[0][0].status).toBe('revealed')
    })

    it('reveals a mine cell', () => {
      const board = createTestBoard(3, 3, [{ row: 1, col: 1 }])
      const result = revealCell(board, 1, 1)

      expect(result[1][1].status).toBe('revealed')
      expect(result[1][1].isMine).toBe(true)
    })

    it('does not mutate the original board', () => {
      const board = createTestBoard(5, 5, [{ row: 4, col: 4 }])
      const originalBoard = JSON.parse(JSON.stringify(board))

      revealCell(board, 0, 0)

      expect(board).toEqual(originalBoard)
    })

    it('handles revealing corner cells correctly', () => {
      const board = createTestBoard(3, 3, [{ row: 1, col: 1 }])
      const result = revealCell(board, 0, 0)

      expect(result[0][0].status).toBe('revealed')
      expect(result[0][0].adjacentMines).toBe(1)
    })

    it('handles large flood fill efficiently', () => {
      // Create a large board with mine only at bottom-right
      const board = createTestBoard(20, 20, [{ row: 19, col: 19 }])
      const result = revealCell(board, 0, 0)

      // Should reveal most of the board
      let revealedCount = 0
      for (const row of result) {
        for (const cell of row) {
          if (cell.status === 'revealed') {
            revealedCount++
          }
        }
      }

      // Most cells should be revealed (except mine and possibly some adjacent)
      expect(revealedCount).toBeGreaterThan(350)
    })
  })

  describe('revealAllMines', () => {
    it('reveals all mine cells', () => {
      const minePositions = [
        { row: 0, col: 0 },
        { row: 1, col: 1 },
        { row: 2, col: 2 },
      ]
      const board = createTestBoard(3, 3, minePositions)
      const result = revealAllMines(board)

      expect(result[0][0].status).toBe('revealed')
      expect(result[1][1].status).toBe('revealed')
      expect(result[2][2].status).toBe('revealed')
    })

    it('does not reveal non-mine cells', () => {
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])
      const result = revealAllMines(board)

      expect(result[1][1].status).toBe('hidden')
      expect(result[2][2].status).toBe('hidden')
    })

    it('does not mutate the original board', () => {
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])
      const originalBoard = JSON.parse(JSON.stringify(board))

      revealAllMines(board)

      expect(board).toEqual(originalBoard)
    })

    it('preserves revealed state of non-mine cells', () => {
      let board = createTestBoard(3, 3, [{ row: 2, col: 2 }])

      // Reveal a cell first
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 0 && cell.col === 0
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      const result = revealAllMines(board)

      expect(result[0][0].status).toBe('revealed')
    })
  })

  describe('countRevealedCells', () => {
    it('returns 0 for board with no revealed cells', () => {
      const board = createEmptyBoard(5, 5)
      expect(countRevealedCells(board)).toBe(0)
    })

    it('counts revealed cells correctly', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Reveal 3 cells
      board = board.map((row) =>
        row.map((cell) =>
          (cell.row === 0 && cell.col === 0) ||
          (cell.row === 1 && cell.col === 1) ||
          (cell.row === 2 && cell.col === 2)
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      expect(countRevealedCells(board)).toBe(3)
    })

    it('does not count flagged cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'flagged' as const }
            : cell
        )
      )

      expect(countRevealedCells(board)).toBe(0)
    })
  })

  describe('countFlaggedCells', () => {
    it('returns 0 for board with no flagged cells', () => {
      const board = createEmptyBoard(5, 5)
      expect(countFlaggedCells(board)).toBe(0)
    })

    it('counts flagged cells correctly', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Flag 2 cells
      board = board.map((row) =>
        row.map((cell) =>
          (cell.row === 0 && cell.col === 0) ||
          (cell.row === 2 && cell.col === 2)
            ? { ...cell, status: 'flagged' as const }
            : cell
        )
      )

      expect(countFlaggedCells(board)).toBe(2)
    })

    it('does not count revealed cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      expect(countFlaggedCells(board)).toBe(0)
    })

    it('does not count questioned cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'questioned' as const }
            : cell
        )
      )

      expect(countFlaggedCells(board)).toBe(0)
    })
  })

  describe('countQuestionedCells', () => {
    it('returns 0 for board with no questioned cells', () => {
      const board = createEmptyBoard(5, 5)
      expect(countQuestionedCells(board)).toBe(0)
    })

    it('counts questioned cells correctly', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Mark 2 cells as questioned
      board = board.map((row) =>
        row.map((cell) =>
          (cell.row === 0 && cell.col === 0) ||
          (cell.row === 2 && cell.col === 2)
            ? { ...cell, status: 'questioned' as const }
            : cell
        )
      )

      expect(countQuestionedCells(board)).toBe(2)
    })

    it('does not count hidden cells', () => {
      const board = createEmptyBoard(3, 3)
      expect(countQuestionedCells(board)).toBe(0)
    })

    it('does not count flagged cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'flagged' as const }
            : cell
        )
      )

      expect(countQuestionedCells(board)).toBe(0)
    })

    it('does not count revealed cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      expect(countQuestionedCells(board)).toBe(0)
    })
  })

  describe('revealAllCells', () => {
    it('reveals all hidden cells', () => {
      const board = createEmptyBoard(3, 3)
      const result = revealAllCells(board)

      for (const row of result) {
        for (const cell of row) {
          expect(cell.status).toBe('revealed')
        }
      }
    })

    it('reveals all flagged cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Flag some cells
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 0 && cell.col === 0
            ? { ...cell, status: 'flagged' as const }
            : cell
        )
      )

      const result = revealAllCells(board)

      for (const row of result) {
        for (const cell of row) {
          expect(cell.status).toBe('revealed')
        }
      }
    })

    it('reveals all questioned cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Mark some cells as questioned
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'questioned' as const }
            : cell
        )
      )

      const result = revealAllCells(board)

      for (const row of result) {
        for (const cell of row) {
          expect(cell.status).toBe('revealed')
        }
      }
    })

    it('keeps already revealed cells as revealed', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Reveal a cell
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      const result = revealAllCells(board)

      expect(result[1][1].status).toBe('revealed')
    })

    it('reveals mixed state board correctly', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Mix of states
      board = board.map((row) =>
        row.map((cell) => {
          if (cell.row === 0 && cell.col === 0) {
            return { ...cell, status: 'flagged' as const }
          }
          if (cell.row === 1 && cell.col === 1) {
            return { ...cell, status: 'questioned' as const }
          }
          if (cell.row === 2 && cell.col === 2) {
            return { ...cell, status: 'revealed' as const }
          }
          return cell
        })
      )

      const result = revealAllCells(board)

      for (const row of result) {
        for (const cell of row) {
          expect(cell.status).toBe('revealed')
        }
      }
    })

    it('does not mutate the original board', () => {
      const board = createEmptyBoard(3, 3)
      const originalBoard = JSON.parse(JSON.stringify(board))

      revealAllCells(board)

      expect(board).toEqual(originalBoard)
    })
  })

  describe('chordCell', () => {
    it('performs valid chord and reveals unflagged neighbors', () => {
      // Create 3x3 board with mines at corners
      const board = createTestBoard(3, 3, [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
      ])

      // Reveal center cell (should show 3 adjacent mines)
      let updatedBoard = revealCell(board, 1, 1)
      expect(updatedBoard[1][1].adjacentMines).toBe(3)

      // Flag the 3 mines
      updatedBoard = toggleFlag(updatedBoard, 0, 0)
      updatedBoard = toggleFlag(updatedBoard, 0, 2)
      updatedBoard = toggleFlag(updatedBoard, 2, 0)

      // Perform chord on center cell
      const result = chordCell(updatedBoard, 1, 1)

      expect(result.success).toBe(true)
      expect(result.hitMine).toBe(false)

      // All unflagged neighbors should be revealed
      expect(result.board[0][1].status).toBe('revealed')
      expect(result.board[1][0].status).toBe('revealed')
      expect(result.board[1][2].status).toBe('revealed')
      expect(result.board[2][1].status).toBe('revealed')
      expect(result.board[2][2].status).toBe('revealed')

      // Flagged cells should remain flagged
      expect(result.board[0][0].status).toBe('flagged')
      expect(result.board[0][2].status).toBe('flagged')
      expect(result.board[2][0].status).toBe('flagged')
    })

    it('returns no-op when cell is not revealed', () => {
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])

      const result = chordCell(board, 1, 1)

      expect(result.success).toBe(false)
      expect(result.board).toBe(board)
    })

    it('returns no-op when cell has 0 adjacent mines', () => {
      const board = createTestBoard(5, 5, [{ row: 4, col: 4 }])

      // Reveal a cell with 0 adjacent mines
      let updatedBoard = revealCell(board, 0, 0)
      expect(updatedBoard[0][0].adjacentMines).toBe(0)

      const result = chordCell(updatedBoard, 0, 0)

      expect(result.success).toBe(false)
    })

    it('returns no-op when too few flags placed', () => {
      const board = createTestBoard(3, 3, [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
      ])

      // Reveal center cell (should show 3 adjacent mines)
      let updatedBoard = revealCell(board, 1, 1)

      // Flag only 2 out of 3 mines
      updatedBoard = toggleFlag(updatedBoard, 0, 0)
      updatedBoard = toggleFlag(updatedBoard, 0, 2)

      const result = chordCell(updatedBoard, 1, 1)

      expect(result.success).toBe(false)
    })

    it('returns no-op when too many flags placed', () => {
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])

      // Reveal center cell (should show 1 adjacent mine)
      let updatedBoard = revealCell(board, 1, 1)
      expect(updatedBoard[1][1].adjacentMines).toBe(1)

      // Flag 2 cells (more than adjacentMines count)
      updatedBoard = toggleFlag(updatedBoard, 0, 0)
      updatedBoard = toggleFlag(updatedBoard, 0, 1)

      const result = chordCell(updatedBoard, 1, 1)

      expect(result.success).toBe(false)
    })

    it('returns hitMine when incorrectly flagged cells reveal mine', () => {
      const board = createTestBoard(3, 3, [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
      ])

      // Reveal center cell (should show 3 adjacent mines)
      let updatedBoard = revealCell(board, 1, 1)

      // Flag 3 cells but one is wrong
      updatedBoard = toggleFlag(updatedBoard, 0, 0)
      updatedBoard = toggleFlag(updatedBoard, 0, 1) // Wrong - not a mine
      updatedBoard = toggleFlag(updatedBoard, 1, 0) // Wrong - not a mine

      const result = chordCell(updatedBoard, 1, 1)

      expect(result.success).toBe(true)
      expect(result.hitMine).toBe(true)

      // Mine at (0, 2) should be revealed (was not flagged)
      expect(result.board[0][2].status).toBe('revealed')
      expect(result.board[0][2].isMine).toBe(true)
    })

    it('triggers flood fill when chord reveals empty cells', () => {
      // Create 5x5 board with mine at far corner
      const board = createTestBoard(5, 5, [{ row: 4, col: 4 }])

      // Reveal cell at (3, 3) which has 1 adjacent mine
      let updatedBoard = revealCell(board, 3, 3)
      expect(updatedBoard[3][3].adjacentMines).toBe(1)

      // Flag the mine
      updatedBoard = toggleFlag(updatedBoard, 4, 4)

      // Perform chord on (3, 3)
      const result = chordCell(updatedBoard, 3, 3)

      expect(result.success).toBe(true)
      expect(result.hitMine).toBe(false)

      // Should trigger flood fill - many cells revealed
      const revealedCount = countRevealedCells(result.board)
      expect(revealedCount).toBeGreaterThan(10)

      // Cell at (2, 2) should be revealed via flood fill (0 adjacent mines)
      expect(result.board[2][2].status).toBe('revealed')
      expect(result.board[2][2].adjacentMines).toBe(0)
    })

    it('does not mutate the original board', () => {
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])
      let updatedBoard = revealCell(board, 1, 1)
      updatedBoard = toggleFlag(updatedBoard, 0, 0)

      const originalBoard = JSON.parse(JSON.stringify(updatedBoard))

      chordCell(updatedBoard, 1, 1)

      expect(updatedBoard).toEqual(originalBoard)
    })

    it('handles chord on cell with all neighbors flagged', () => {
      // Create 3x3 board with single mine at (0, 0)
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])

      // Reveal center cell
      let updatedBoard = revealCell(board, 1, 1)
      expect(updatedBoard[1][1].adjacentMines).toBe(1)

      // Flag all 8 neighbors
      for (let r = 0; r <= 2; r++) {
        for (let c = 0; c <= 2; c++) {
          if (r === 1 && c === 1) continue // Skip center
          if (updatedBoard[r][c].status === 'hidden') {
            updatedBoard = toggleFlag(updatedBoard, r, c)
          }
        }
      }

      const result = chordCell(updatedBoard, 1, 1)

      // Should fail because too many flags (8 flags but only 1 adjacent mine)
      expect(result.success).toBe(false)
    })

    it('handles chord on cell at board edge', () => {
      // Create 5x5 board with mine at (0, 0)
      const board = createTestBoard(5, 5, [{ row: 0, col: 0 }])

      // Reveal edge cell at (0, 2)
      let updatedBoard = revealCell(board, 0, 2)

      // No adjacent mines at (0, 2)
      expect(updatedBoard[0][2].adjacentMines).toBe(0)

      const result = chordCell(updatedBoard, 0, 2)

      // Should no-op because adjacentMines is 0
      expect(result.success).toBe(false)
    })

    it('handles chord on cell at board corner', () => {
      // Create 5x5 board with mine at (1, 1)
      const board = createTestBoard(5, 5, [{ row: 1, col: 1 }])

      // Reveal corner cell at (0, 0)
      let updatedBoard = revealCell(board, 0, 0)
      expect(updatedBoard[0][0].adjacentMines).toBe(1)

      // Flag the mine
      updatedBoard = toggleFlag(updatedBoard, 1, 1)

      const result = chordCell(updatedBoard, 0, 0)

      expect(result.success).toBe(true)
      expect(result.hitMine).toBe(false)

      // Should reveal the other 2 neighbors (corner has 3 neighbors total)
      expect(result.board[0][1].status).toBe('revealed')
      expect(result.board[1][0].status).toBe('revealed')
    })

    it('does not reveal already revealed neighbors', () => {
      const board = createTestBoard(3, 3, [{ row: 0, col: 0 }])

      // Reveal center and adjacent cells
      let updatedBoard = revealCell(board, 1, 1)
      updatedBoard = revealCell(updatedBoard, 0, 1)
      updatedBoard = revealCell(updatedBoard, 1, 0)

      expect(updatedBoard[1][1].adjacentMines).toBe(1)

      // Flag the mine
      updatedBoard = toggleFlag(updatedBoard, 0, 0)

      const result = chordCell(updatedBoard, 1, 1)

      expect(result.success).toBe(true)

      // Previously revealed cells should still be revealed
      expect(result.board[0][1].status).toBe('revealed')
      expect(result.board[1][0].status).toBe('revealed')
    })

    it('handles multiple mines in chord area correctly', () => {
      // Create 3x3 with mines at (0,0), (0,2), (2,0)
      const board = createTestBoard(3, 3, [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
      ])

      // Reveal center
      let updatedBoard = revealCell(board, 1, 1)
      expect(updatedBoard[1][1].adjacentMines).toBe(3)

      // Flag only 2 mines (missing one)
      updatedBoard = toggleFlag(updatedBoard, 0, 0)
      updatedBoard = toggleFlag(updatedBoard, 2, 0)

      const result = chordCell(updatedBoard, 1, 1)

      // Should fail - not enough flags
      expect(result.success).toBe(false)
    })
  })
})
