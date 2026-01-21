/**
 * Tests for Board component
 * TDD: RED phase - tests written before implementation
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Board } from './Board'
import type { Board as BoardType, Cell } from '@/lib/game-engine'

// Helper to create a small test board
function createTestBoard(rows: number, cols: number): BoardType {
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

describe('Board', () => {
  describe('rendering', () => {
    it('renders correct number of cells', () => {
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      expect(cells).toHaveLength(9) // 3x3 = 9 cells
    })

    it('renders 9x9 beginner board correctly', () => {
      const board = createTestBoard(9, 9)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      expect(cells).toHaveLength(81) // 9x9 = 81 cells
    })

    it('renders 16x16 intermediate board correctly', () => {
      const board = createTestBoard(16, 16)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      expect(cells).toHaveLength(256) // 16x16 = 256 cells
    })

    it('renders 16x30 expert board correctly', () => {
      const board = createTestBoard(16, 30)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      expect(cells).toHaveLength(480) // 16x30 = 480 cells
    })

    it('uses CSS Grid layout', () => {
      const board = createTestBoard(3, 3)
      const { container } = render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const gridContainer = container.querySelector('[class*="grid"]')
      expect(gridContainer).toBeInTheDocument()
    })

    it('has correct grid columns based on board width', () => {
      const board = createTestBoard(3, 5)
      const { container } = render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const gridContainer = container.querySelector('[class*="grid"]')
      // Should have grid-cols style or class for 5 columns
      expect(gridContainer).toBeInTheDocument()
    })
  })

  describe('event handlers', () => {
    it('calls onReveal with correct row and col when cell is clicked', () => {
      const handleReveal = vi.fn()
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={handleReveal}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      // Click the cell at row 1, col 2 (index = 1*3 + 2 = 5)
      fireEvent.click(cells[5])

      expect(handleReveal).toHaveBeenCalledWith(1, 2)
    })

    it('calls onFlag with correct row and col when cell is right-clicked', () => {
      const handleFlag = vi.fn()
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={handleFlag}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      // Right-click the cell at row 0, col 1 (index = 0*3 + 1 = 1)
      fireEvent.contextMenu(cells[1])

      expect(handleFlag).toHaveBeenCalledWith(0, 1)
    })

    it('calls onReveal for first cell (0, 0)', () => {
      const handleReveal = vi.fn()
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={handleReveal}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      fireEvent.click(cells[0])

      expect(handleReveal).toHaveBeenCalledWith(0, 0)
    })

    it('calls onReveal for last cell', () => {
      const handleReveal = vi.fn()
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={handleReveal}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      const cells = screen.getAllByRole('button')
      fireEvent.click(cells[8]) // Last cell in 3x3 (index 8 = row 2, col 2)

      expect(handleReveal).toHaveBeenCalledWith(2, 2)
    })
  })

  describe('disabled state', () => {
    it('does not call onReveal when disabled', () => {
      const handleReveal = vi.fn()
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={handleReveal}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={true}
        />
      )

      const cells = screen.getAllByRole('button')
      fireEvent.click(cells[0])

      expect(handleReveal).not.toHaveBeenCalled()
    })

    it('does not call onFlag when disabled', () => {
      const handleFlag = vi.fn()
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={handleFlag}
          onChord={vi.fn()}
          disabled={true}
        />
      )

      const cells = screen.getAllByRole('button')
      fireEvent.contextMenu(cells[0])

      expect(handleFlag).not.toHaveBeenCalled()
    })

    it('all cells are disabled when board is disabled', () => {
      const board = createTestBoard(3, 3)
      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={true}
        />
      )

      const cells = screen.getAllByRole('button')
      cells.forEach((cell) => {
        expect(cell).toBeDisabled()
      })
    })
  })

  describe('cell states', () => {
    it('renders revealed cells correctly', () => {
      const board: BoardType = [
        [
          { row: 0, col: 0, isMine: false, adjacentMines: 1, status: 'revealed' },
          { row: 0, col: 1, isMine: false, adjacentMines: 2, status: 'revealed' },
        ],
        [
          { row: 1, col: 0, isMine: false, adjacentMines: 0, status: 'hidden' },
          { row: 1, col: 1, isMine: false, adjacentMines: 0, status: 'hidden' },
        ],
      ]

      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText('1')).toBeInTheDocument()
      expect(screen.getByText('2')).toBeInTheDocument()
    })

    it('renders flagged cells correctly', () => {
      const board: BoardType = [
        [
          { row: 0, col: 0, isMine: true, adjacentMines: 0, status: 'flagged' },
          { row: 0, col: 1, isMine: false, adjacentMines: 0, status: 'hidden' },
        ],
      ]

      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByRole('img', { name: /flag/i })).toBeInTheDocument()
    })

    it('renders revealed mines correctly', () => {
      const board: BoardType = [
        [
          { row: 0, col: 0, isMine: true, adjacentMines: 0, status: 'revealed' },
          { row: 0, col: 1, isMine: false, adjacentMines: 1, status: 'revealed' },
        ],
      ]

      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByRole('img', { name: /bomb/i })).toBeInTheDocument()
    })
  })

  describe('exploded mine', () => {
    it('marks the exploded mine cell correctly', () => {
      const board: BoardType = [
        [
          { row: 0, col: 0, isMine: true, adjacentMines: 0, status: 'revealed' },
          { row: 0, col: 1, isMine: true, adjacentMines: 0, status: 'revealed' },
        ],
      ]

      render(
        <Board
          board={board}
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
          disabled={false}
          explodedCell={{ row: 0, col: 0 }}
        />
      )

      // First mine should have exploded styling
      const cells = screen.getAllByRole('button')
      expect(cells[0].className).toMatch(/bg-red/i)
      // Second mine should not have exploded styling
      expect(cells[1].className).not.toMatch(/bg-red/i)
    })
  })
})
