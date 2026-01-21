/**
 * Tests for DifficultySelector component
 * TDD: RED phase - tests written before implementation
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DifficultySelector } from './DifficultySelector'

describe('DifficultySelector', () => {
  describe('rendering', () => {
    it('renders beginner option', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByRole('button', { name: /beginner/i })).toBeInTheDocument()
    })

    it('renders intermediate option', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByRole('button', { name: /intermediate/i })).toBeInTheDocument()
    })

    it('renders expert option', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByRole('button', { name: /expert/i })).toBeInTheDocument()
    })

    it('renders all three difficulty options', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const buttons = screen.getAllByRole('button')
      expect(buttons).toHaveLength(3)
    })
  })

  describe('current selection', () => {
    it('highlights beginner when selected', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const beginnerBtn = screen.getByRole('button', { name: /beginner/i })
      // Should have some indication it's selected (aria-pressed or different styling)
      expect(beginnerBtn).toHaveAttribute('aria-pressed', 'true')
    })

    it('highlights intermediate when selected', () => {
      render(
        <DifficultySelector
          current="intermediate"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const intermediateBtn = screen.getByRole('button', { name: /intermediate/i })
      expect(intermediateBtn).toHaveAttribute('aria-pressed', 'true')
    })

    it('highlights expert when selected', () => {
      render(
        <DifficultySelector
          current="expert"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const expertBtn = screen.getByRole('button', { name: /expert/i })
      expect(expertBtn).toHaveAttribute('aria-pressed', 'true')
    })

    it('non-selected options are not highlighted', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const intermediateBtn = screen.getByRole('button', { name: /intermediate/i })
      const expertBtn = screen.getByRole('button', { name: /expert/i })

      expect(intermediateBtn).toHaveAttribute('aria-pressed', 'false')
      expect(expertBtn).toHaveAttribute('aria-pressed', 'false')
    })
  })

  describe('onChange handler', () => {
    it('calls onChange with beginner when beginner is clicked', () => {
      const handleChange = vi.fn()
      render(
        <DifficultySelector
          current="intermediate"
          onChange={handleChange}
          disabled={false}
        />
      )

      fireEvent.click(screen.getByRole('button', { name: /beginner/i }))

      expect(handleChange).toHaveBeenCalledWith('beginner')
    })

    it('calls onChange with intermediate when intermediate is clicked', () => {
      const handleChange = vi.fn()
      render(
        <DifficultySelector
          current="beginner"
          onChange={handleChange}
          disabled={false}
        />
      )

      fireEvent.click(screen.getByRole('button', { name: /intermediate/i }))

      expect(handleChange).toHaveBeenCalledWith('intermediate')
    })

    it('calls onChange with expert when expert is clicked', () => {
      const handleChange = vi.fn()
      render(
        <DifficultySelector
          current="beginner"
          onChange={handleChange}
          disabled={false}
        />
      )

      fireEvent.click(screen.getByRole('button', { name: /expert/i }))

      expect(handleChange).toHaveBeenCalledWith('expert')
    })

    it('does not call onChange when current difficulty is clicked', () => {
      const handleChange = vi.fn()
      render(
        <DifficultySelector
          current="beginner"
          onChange={handleChange}
          disabled={false}
        />
      )

      fireEvent.click(screen.getByRole('button', { name: /beginner/i }))

      // Should not call onChange because already selected
      expect(handleChange).not.toHaveBeenCalled()
    })
  })

  describe('disabled state', () => {
    it('disables all buttons when disabled is true', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={true}
        />
      )

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button).toBeDisabled()
      })
    })

    it('does not call onChange when disabled', () => {
      const handleChange = vi.fn()
      render(
        <DifficultySelector
          current="beginner"
          onChange={handleChange}
          disabled={true}
        />
      )

      fireEvent.click(screen.getByRole('button', { name: /intermediate/i }))

      expect(handleChange).not.toHaveBeenCalled()
    })

    it('enables all buttons when disabled is false', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button).not.toBeDisabled()
      })
    })
  })

  describe('difficulty info display', () => {
    it('displays beginner grid size (9x9)', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText(/9x9/)).toBeInTheDocument()
    })

    it('displays beginner mine count (10)', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText(/10/)).toBeInTheDocument()
    })

    it('displays intermediate grid size (16x16)', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText(/16.*16|16x16/i)).toBeInTheDocument()
    })

    it('displays intermediate mine count (40)', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText(/40/)).toBeInTheDocument()
    })

    it('displays expert grid size (30x16)', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText(/30.*16|16x30/i)).toBeInTheDocument()
    })

    it('displays expert mine count (99)', () => {
      render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      expect(screen.getByText(/99/)).toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('has button group role', () => {
      const { container } = render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const group = container.querySelector('[role="group"]')
      expect(group).toBeInTheDocument()
    })

    it('has aria-label on button group', () => {
      const { container } = render(
        <DifficultySelector
          current="beginner"
          onChange={vi.fn()}
          disabled={false}
        />
      )

      const group = container.querySelector('[role="group"]')
      expect(group).toHaveAttribute('aria-label')
    })
  })
})
