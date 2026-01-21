import { describe, it, expect } from 'vitest'
import {
  createEmptyBoard,
  placeMines,
  calculateAdjacentMines,
  generateBoard,
  isValidPosition,
  countTotalMines,
} from './board'
import type { Board, Position } from './types'

describe('board', () => {
  describe('isValidPosition', () => {
    it('returns true for valid positions within board bounds', () => {
      expect(isValidPosition(5, 5, 0, 0)).toBe(true)
      expect(isValidPosition(5, 5, 4, 4)).toBe(true)
      expect(isValidPosition(5, 5, 2, 3)).toBe(true)
    })

    it('returns false for negative row', () => {
      expect(isValidPosition(5, 5, -1, 0)).toBe(false)
    })

    it('returns false for negative col', () => {
      expect(isValidPosition(5, 5, 0, -1)).toBe(false)
    })

    it('returns false for row >= rows', () => {
      expect(isValidPosition(5, 5, 5, 0)).toBe(false)
      expect(isValidPosition(5, 5, 10, 0)).toBe(false)
    })

    it('returns false for col >= cols', () => {
      expect(isValidPosition(5, 5, 0, 5)).toBe(false)
      expect(isValidPosition(5, 5, 0, 10)).toBe(false)
    })
  })

  describe('createEmptyBoard', () => {
    it('creates a board with correct dimensions', () => {
      const board = createEmptyBoard(5, 8)

      expect(board.length).toBe(5)
      expect(board[0].length).toBe(8)
    })

    it('creates cells with correct row and col indices', () => {
      const board = createEmptyBoard(3, 4)

      expect(board[0][0].row).toBe(0)
      expect(board[0][0].col).toBe(0)
      expect(board[2][3].row).toBe(2)
      expect(board[2][3].col).toBe(3)
    })

    it('creates all cells as hidden non-mines', () => {
      const board = createEmptyBoard(3, 3)

      for (const row of board) {
        for (const cell of row) {
          expect(cell.isMine).toBe(false)
          expect(cell.status).toBe('hidden')
          expect(cell.adjacentMines).toBe(0)
        }
      }
    })

    it('handles 1x1 board', () => {
      const board = createEmptyBoard(1, 1)

      expect(board.length).toBe(1)
      expect(board[0].length).toBe(1)
    })

    it('handles large board', () => {
      const board = createEmptyBoard(30, 50)

      expect(board.length).toBe(30)
      expect(board[0].length).toBe(50)
    })
  })

  describe('placeMines', () => {
    it('places the correct number of mines', () => {
      const board = createEmptyBoard(9, 9)
      const mineCount = 10
      const result = placeMines(board, mineCount, null)

      const actualMines = countTotalMines(result)
      expect(actualMines).toBe(mineCount)
    })

    it('does not place mines on safe zone when first click is provided', () => {
      const board = createEmptyBoard(9, 9)
      const firstClick: Position = { row: 4, col: 4 }
      const result = placeMines(board, 10, firstClick)

      // Check the 3x3 area around first click is mine-free
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const r = firstClick.row + dr
          const c = firstClick.col + dc
          if (isValidPosition(9, 9, r, c)) {
            expect(result[r][c].isMine).toBe(false)
          }
        }
      }
    })

    it('places mines correctly when first click is on edge', () => {
      const board = createEmptyBoard(5, 5)
      const firstClick: Position = { row: 0, col: 0 }
      const result = placeMines(board, 5, firstClick)

      // First click and valid neighbors should be safe
      expect(result[0][0].isMine).toBe(false)
      expect(result[0][1].isMine).toBe(false)
      expect(result[1][0].isMine).toBe(false)
      expect(result[1][1].isMine).toBe(false)
    })

    it('places mines correctly when first click is on corner', () => {
      const board = createEmptyBoard(5, 5)
      const firstClick: Position = { row: 4, col: 4 }
      const result = placeMines(board, 5, firstClick)

      // Bottom-right corner should be safe
      expect(result[4][4].isMine).toBe(false)
      expect(result[3][4].isMine).toBe(false)
      expect(result[4][3].isMine).toBe(false)
      expect(result[3][3].isMine).toBe(false)
    })

    it('does not mutate the original board', () => {
      const board = createEmptyBoard(5, 5)
      const originalBoard = JSON.parse(JSON.stringify(board))
      placeMines(board, 5, null)

      expect(board).toEqual(originalBoard)
    })

    it('handles placing mines without first click (null)', () => {
      const board = createEmptyBoard(5, 5)
      const result = placeMines(board, 10, null)

      expect(countTotalMines(result)).toBe(10)
    })

    it('handles maximum mines (all cells except safe zone)', () => {
      const board = createEmptyBoard(5, 5)
      const firstClick: Position = { row: 2, col: 2 }
      // 25 cells - 9 safe zone = 16 max mines
      const result = placeMines(board, 16, firstClick)

      expect(countTotalMines(result)).toBe(16)
    })
  })

  describe('calculateAdjacentMines', () => {
    it('calculates correct count for cell surrounded by mines', () => {
      // Create a board where center cell is surrounded by 8 mines
      let board: Board = createEmptyBoard(3, 3)

      // Place mines around the center
      const minePositions: Position[] = [
        { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 },
        { row: 1, col: 0 },                     { row: 1, col: 2 },
        { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 },
      ]

      board = board.map((row, ri) =>
        row.map((cell, ci) => ({
          ...cell,
          isMine: minePositions.some((p) => p.row === ri && p.col === ci),
        }))
      )

      const result = calculateAdjacentMines(board)
      expect(result[1][1].adjacentMines).toBe(8)
    })

    it('calculates correct count for corner cell', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Place mine at (0, 1)
      board = board.map((row, ri) =>
        row.map((cell, ci) => ({
          ...cell,
          isMine: ri === 0 && ci === 1,
        }))
      )

      const result = calculateAdjacentMines(board)
      expect(result[0][0].adjacentMines).toBe(1)
    })

    it('returns 0 for cell with no adjacent mines', () => {
      const board = createEmptyBoard(5, 5)
      const result = calculateAdjacentMines(board)

      expect(result[2][2].adjacentMines).toBe(0)
    })

    it('does not count the cell itself as adjacent', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Place mine at center
      board = board.map((row, ri) =>
        row.map((cell, ci) => ({
          ...cell,
          isMine: ri === 1 && ci === 1,
        }))
      )

      const result = calculateAdjacentMines(board)
      // The mine cell itself should not count itself
      expect(result[1][1].adjacentMines).toBe(0)
    })

    it('does not mutate the original board', () => {
      const board = createEmptyBoard(3, 3)
      const originalBoard = JSON.parse(JSON.stringify(board))
      calculateAdjacentMines(board)

      expect(board).toEqual(originalBoard)
    })

    it('correctly counts mines for edge cells', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Place mines at corners
      board = board.map((row, ri) =>
        row.map((cell, ci) => ({
          ...cell,
          isMine: (ri === 0 || ri === 2) && (ci === 0 || ci === 2),
        }))
      )

      const result = calculateAdjacentMines(board)
      // Top edge middle should have 2 adjacent mines (top-left, top-right)
      expect(result[0][1].adjacentMines).toBe(2)
      // Left edge middle should have 2 adjacent mines (top-left, bottom-left)
      expect(result[1][0].adjacentMines).toBe(2)
      // Center should have 4 adjacent mines (all corners)
      expect(result[1][1].adjacentMines).toBe(4)
    })
  })

  describe('countTotalMines', () => {
    it('returns 0 for empty board', () => {
      const board = createEmptyBoard(5, 5)
      expect(countTotalMines(board)).toBe(0)
    })

    it('counts mines correctly', () => {
      let board: Board = createEmptyBoard(3, 3)

      // Place 3 mines
      board = board.map((row, ri) =>
        row.map((cell, ci) => ({
          ...cell,
          isMine: (ri === 0 && ci === 0) || (ri === 1 && ci === 1) || (ri === 2 && ci === 2),
        }))
      )

      expect(countTotalMines(board)).toBe(3)
    })
  })

  describe('generateBoard', () => {
    it('generates a board with correct dimensions', () => {
      const board = generateBoard(9, 9, 10, null)

      expect(board.length).toBe(9)
      expect(board[0].length).toBe(9)
    })

    it('places correct number of mines', () => {
      const board = generateBoard(9, 9, 10, null)

      expect(countTotalMines(board)).toBe(10)
    })

    it('calculates adjacent mine counts', () => {
      const board = generateBoard(5, 5, 5, null)

      // At least some cells should have adjacentMines > 0
      let hasAdjacentCounts = false
      for (const row of board) {
        for (const cell of row) {
          if (cell.adjacentMines > 0) {
            hasAdjacentCounts = true
            break
          }
        }
      }

      expect(hasAdjacentCounts).toBe(true)
    })

    it('guarantees safe first click', () => {
      const firstClick: Position = { row: 4, col: 4 }
      const board = generateBoard(9, 9, 10, firstClick)

      // First click position should not be a mine
      expect(board[4][4].isMine).toBe(false)

      // Neighbors should also be safe
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const r = firstClick.row + dr
          const c = firstClick.col + dc
          if (isValidPosition(9, 9, r, c)) {
            expect(board[r][c].isMine).toBe(false)
          }
        }
      }
    })

    it('handles large board with many mines', () => {
      const board = generateBoard(16, 30, 99, null)

      expect(board.length).toBe(16)
      expect(board[0].length).toBe(30)
      expect(countTotalMines(board)).toBe(99)
    })
  })
})
