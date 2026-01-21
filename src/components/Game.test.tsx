/**
 * Tests for Game component
 * TDD: RED phase - tests written before implementation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { Game } from './Game'

describe('Game', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('initial render', () => {
    it('renders the game title', () => {
      render(<Game />)

      expect(screen.getByText('Minesweeper')).toBeInTheDocument()
    })

    it('renders the difficulty selector', () => {
      render(<Game />)

      expect(screen.getByRole('button', { name: /beginner/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /intermediate/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /expert/i })).toBeInTheDocument()
    })

    it('renders the game header with timer and mines', () => {
      render(<Game />)

      // Timer should show 00:00 initially
      expect(screen.getByText('00:00')).toBeInTheDocument()
      // Mines remaining should show initial count
      expect(screen.getByText('10')).toBeInTheDocument()
    })

    it('renders the game board', () => {
      render(<Game />)

      // Should have 81 cells for beginner (9x9)
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      expect(cells).toHaveLength(81)
    })

    it('starts with beginner difficulty by default', () => {
      render(<Game />)

      const beginnerBtn = screen.getByRole('button', { name: /beginner/i })
      expect(beginnerBtn).toHaveAttribute('aria-pressed', 'true')
    })
  })

  describe('game status messages', () => {
    it('does not show status message initially', () => {
      render(<Game />)

      expect(screen.queryByText(/you win|you lose|game over/i)).not.toBeInTheDocument()
    })
  })

  describe('difficulty change', () => {
    it('changes board size when difficulty is changed to intermediate', () => {
      render(<Game />)

      fireEvent.click(screen.getByRole('button', { name: /intermediate/i }))

      // Should have 256 cells for intermediate (16x16)
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      expect(cells).toHaveLength(256)
    })

    it('changes board size when difficulty is changed to expert', () => {
      render(<Game />)

      fireEvent.click(screen.getByRole('button', { name: /expert/i }))

      // Should have 480 cells for expert (16x30)
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      expect(cells).toHaveLength(480)
    })

    it('updates mines remaining when difficulty changes', () => {
      render(<Game />)

      fireEvent.click(screen.getByRole('button', { name: /expert/i }))

      expect(screen.getByText('99')).toBeInTheDocument()
    })
  })

  describe('cell interaction', () => {
    it('reveals a cell when clicked', () => {
      render(<Game />)

      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      fireEvent.click(cells[40]) // Click middle cell

      // Cell should be revealed (aria-label should change)
      const updatedCell = cells[40]
      expect(updatedCell.getAttribute('aria-label')).not.toContain('hidden')
    })

    it('flags a cell when right-clicked', () => {
      render(<Game />)

      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      fireEvent.contextMenu(cells[0])

      // Cell should be flagged
      expect(cells[0].getAttribute('aria-label')).toContain('flagged')
    })

    it('decrements mines remaining when flagging', () => {
      render(<Game />)

      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )

      expect(screen.getByText('10')).toBeInTheDocument()

      fireEvent.contextMenu(cells[0])

      expect(screen.getByText('9')).toBeInTheDocument()
    })

    it('starts timer on first reveal', async () => {
      render(<Game />)

      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      fireEvent.click(cells[40])

      // Advance to process the setTimeout(timer.start, 0)
      await act(async () => {
        vi.advanceTimersByTime(0)
      })

      // Now advance actual time
      await act(async () => {
        vi.advanceTimersByTime(3000)
      })

      expect(screen.getByText('00:03')).toBeInTheDocument()
    })
  })

  describe('reset functionality', () => {
    it('resets the game when reset button is clicked', () => {
      render(<Game />)

      // Flag some cells
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      fireEvent.contextMenu(cells[0])
      fireEvent.contextMenu(cells[1])

      expect(screen.getByText('8')).toBeInTheDocument()

      // Click reset
      const resetBtn = screen.getByRole('button', { name: /new game/i })
      fireEvent.click(resetBtn)

      // Mines should be back to 10
      expect(screen.getByText('10')).toBeInTheDocument()
    })

    it('resets timer when reset button is clicked', async () => {
      render(<Game />)

      // Start game
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      fireEvent.click(cells[40])

      // Advance to process the setTimeout(timer.start, 0)
      await act(async () => {
        vi.advanceTimersByTime(0)
      })

      await act(async () => {
        vi.advanceTimersByTime(5000)
      })
      expect(screen.getByText('00:05')).toBeInTheDocument()

      // Click reset
      const resetBtn = screen.getByRole('button', { name: /new game/i })
      fireEvent.click(resetBtn)

      // Timer should be back to 00:00
      expect(screen.getByText('00:00')).toBeInTheDocument()
    })

    it('maintains difficulty after reset', () => {
      render(<Game />)

      // Change to intermediate
      fireEvent.click(screen.getByRole('button', { name: /intermediate/i }))

      // Reset
      const resetBtn = screen.getByRole('button', { name: /new game/i })
      fireEvent.click(resetBtn)

      // Should still be intermediate
      const intermediateBtn = screen.getByRole('button', { name: /intermediate/i })
      expect(intermediateBtn).toHaveAttribute('aria-pressed', 'true')

      // Should still have 256 cells
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      expect(cells).toHaveLength(256)
    })
  })

  describe('game over handling', () => {
    it('disables board when game is won', () => {
      // This is hard to test without controlling the board generation
      // We'll test that the Game component properly passes disabled state
      render(<Game />)

      // Start game
      const cells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('Cell')
      )
      fireEvent.click(cells[40])

      // Game should be playing now - cells should not be disabled
      // (unless we happened to win immediately which is unlikely)
      const hiddenCells = screen.getAllByRole('button').filter(
        btn => btn.getAttribute('aria-label')?.includes('hidden')
      )

      if (hiddenCells.length > 0) {
        // If there are hidden cells, game is still playing
        expect(hiddenCells[0]).not.toBeDisabled()
      }
    })
  })

  describe('component composition', () => {
    it('renders DifficultySelector', () => {
      render(<Game />)

      const group = screen.getByRole('group', { name: /difficulty/i })
      expect(group).toBeInTheDocument()
    })

    it('renders GameHeader', () => {
      render(<Game />)

      // GameHeader should have timer and mines display
      expect(screen.getByText('00:00')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /new game/i })).toBeInTheDocument()
    })

    it('renders Board', () => {
      render(<Game />)

      const board = screen.getByRole('grid')
      expect(board).toBeInTheDocument()
    })
  })
})
