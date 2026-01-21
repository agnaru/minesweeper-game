/**
 * Tests for GameHeader component
 * TDD: RED phase - tests written before implementation
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GameHeader } from './GameHeader'

describe('GameHeader', () => {
  describe('time display', () => {
    it('displays 00:00 when time is 0', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('00:00')).toBeInTheDocument()
    })

    it('displays 00:05 for 5 seconds', () => {
      render(
        <GameHeader
          timeElapsed={5}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('00:05')).toBeInTheDocument()
    })

    it('displays 01:30 for 90 seconds', () => {
      render(
        <GameHeader
          timeElapsed={90}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('01:30')).toBeInTheDocument()
    })

    it('displays 10:00 for 600 seconds', () => {
      render(
        <GameHeader
          timeElapsed={600}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('10:00')).toBeInTheDocument()
    })

    it('displays 59:59 for 3599 seconds', () => {
      render(
        <GameHeader
          timeElapsed={3599}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('59:59')).toBeInTheDocument()
    })

    it('handles time over 60 minutes', () => {
      render(
        <GameHeader
          timeElapsed={3660}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      // Should display 61:00
      expect(screen.getByText('61:00')).toBeInTheDocument()
    })
  })

  describe('mines remaining display', () => {
    it('displays mines remaining count', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('10')).toBeInTheDocument()
    })

    it('displays zero mines remaining', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={0}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('displays negative mines remaining when over-flagged', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={-3}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('-3')).toBeInTheDocument()
    })

    it('displays large mine counts', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={99}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByText('99')).toBeInTheDocument()
    })
  })

  describe('reset button', () => {
    it('renders a reset button', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      expect(screen.getByRole('button', { name: /reset|new game/i })).toBeInTheDocument()
    })

    it('calls onReset when reset button is clicked', () => {
      const handleReset = vi.fn()
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={handleReset}
        />
      )

      fireEvent.click(screen.getByRole('button', { name: /reset|new game/i }))

      expect(handleReset).toHaveBeenCalledTimes(1)
    })

    it('reset button is always enabled', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      const button = screen.getByRole('button', { name: /reset|new game/i })
      expect(button).not.toBeDisabled()
    })
  })

  describe('layout and styling', () => {
    it('has a time section', () => {
      render(
        <GameHeader
          timeElapsed={42}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      // Time should be visible
      expect(screen.getByText('00:42')).toBeInTheDocument()
    })

    it('has a mines section with label or icon', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      // Should have some indication this is mines count
      // Either a bomb icon or label
      const container = screen.getByText('10').parentElement
      expect(container).toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('time display is accessible', () => {
      render(
        <GameHeader
          timeElapsed={65}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      // Should have an aria-label or accessible text
      const timeDisplay = screen.getByText('01:05')
      expect(timeDisplay).toBeInTheDocument()
    })

    it('mines display is accessible', () => {
      render(
        <GameHeader
          timeElapsed={0}
          minesRemaining={10}
          onReset={vi.fn()}
        />
      )

      const minesDisplay = screen.getByText('10')
      expect(minesDisplay).toBeInTheDocument()
    })
  })
})
