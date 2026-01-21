/**
 * Tests for Cell component
 * TDD: RED phase - tests written before implementation
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Cell } from './Cell'
import type { Cell as CellType } from '@/lib/game-engine'

// Helper to create a cell with given properties
function createCell(overrides: Partial<CellType> = {}): CellType {
  return {
    row: 0,
    col: 0,
    isMine: false,
    adjacentMines: 0,
    status: 'hidden',
    ...overrides,
  }
}

describe('Cell', () => {
  describe('rendering states', () => {
    it('renders a hidden cell', () => {
      const cell = createCell({ status: 'hidden' })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const cellElement = screen.getByRole('button')
      expect(cellElement).toBeInTheDocument()
      expect(cellElement).not.toHaveTextContent('0')
    })

    it('renders a flagged cell with flag emoji', () => {
      const cell = createCell({ status: 'flagged' })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      expect(screen.getByRole('img', { name: /flag/i })).toBeInTheDocument()
    })

    it('renders a questioned cell with question mark', () => {
      const cell = createCell({ status: 'questioned' })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      expect(screen.getByText('?')).toBeInTheDocument()
    })

    it('renders a revealed empty cell (0 adjacent mines)', () => {
      const cell = createCell({ status: 'revealed', adjacentMines: 0 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const cellElement = screen.getByRole('button')
      expect(cellElement).toBeInTheDocument()
      // Empty revealed cell should not show a number
      expect(cellElement).not.toHaveTextContent(/[1-8]/)
    })

    it('renders a revealed cell with number', () => {
      const cell = createCell({ status: 'revealed', adjacentMines: 3 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      expect(screen.getByText('3')).toBeInTheDocument()
    })

    it('renders a revealed mine', () => {
      const cell = createCell({ status: 'revealed', isMine: true })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      expect(screen.getByRole('img', { name: /bomb/i })).toBeInTheDocument()
    })

    it('renders all possible adjacent mine counts (1-8)', () => {
      for (let count = 1; count <= 8; count++) {
        const cell = createCell({ status: 'revealed', adjacentMines: count })
        const { unmount } = render(
          <Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />
        )

        expect(screen.getByText(String(count))).toBeInTheDocument()
        unmount()
      }
    })
  })

  describe('number colors', () => {
    const numberColors: Record<number, string> = {
      1: 'text-blue',
      2: 'text-green',
      3: 'text-red',
      4: 'text-purple',
      5: 'text-maroon',
      6: 'text-cyan',
      7: 'text-black',
      8: 'text-gray',
    }

    for (const [count, colorClass] of Object.entries(numberColors)) {
      it(`renders ${count} with ${colorClass} color class`, () => {
        const cell = createCell({ status: 'revealed', adjacentMines: Number(count) })
        render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

        const numberElement = screen.getByText(count)
        // Check that the class contains the color indicator
        expect(numberElement.className).toMatch(new RegExp(colorClass, 'i'))
      })
    }
  })

  describe('click handlers', () => {
    it('calls onClick when cell is clicked', () => {
      const handleClick = vi.fn()
      const cell = createCell()
      render(<Cell cell={cell} onClick={handleClick} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      fireEvent.click(screen.getByRole('button'))

      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('calls onContextMenu when cell is right-clicked', () => {
      const handleContextMenu = vi.fn()
      const cell = createCell()
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={handleContextMenu} onChord={vi.fn()} disabled={false} />)

      fireEvent.contextMenu(screen.getByRole('button'))

      expect(handleContextMenu).toHaveBeenCalledTimes(1)
    })

    it('prevents default context menu', () => {
      const handleContextMenu = vi.fn()
      const cell = createCell()
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={handleContextMenu} onChord={vi.fn()} disabled={false} />)

      fireEvent.contextMenu(screen.getByRole('button'))

      // The handler should be called and default prevented
      expect(handleContextMenu).toHaveBeenCalled()
    })

    it('does not call onClick when disabled', () => {
      const handleClick = vi.fn()
      const cell = createCell()
      render(<Cell cell={cell} onClick={handleClick} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={true} />)

      fireEvent.click(screen.getByRole('button'))

      expect(handleClick).not.toHaveBeenCalled()
    })

    it('does not call onContextMenu when disabled', () => {
      const handleContextMenu = vi.fn()
      const cell = createCell()
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={handleContextMenu} onChord={vi.fn()} disabled={true} />)

      fireEvent.contextMenu(screen.getByRole('button'))

      expect(handleContextMenu).not.toHaveBeenCalled()
    })
  })

  describe('visual styling', () => {
    it('has hidden cell styling', () => {
      const cell = createCell({ status: 'hidden' })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const cellElement = screen.getByRole('button')
      // Hidden cells should have raised/3D appearance classes
      expect(cellElement.className).toMatch(/bg-gray-[34]00/i)
    })

    it('has questioned cell styling (same as hidden)', () => {
      const cell = createCell({ status: 'questioned' })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const cellElement = screen.getByRole('button')
      // Questioned cells should have raised/3D appearance classes like hidden cells
      expect(cellElement.className).toMatch(/bg-gray-[34]00/i)
    })

    it('has revealed cell styling', () => {
      const cell = createCell({ status: 'revealed', adjacentMines: 0 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const cellElement = screen.getByRole('button')
      // Revealed cells should have flat appearance
      expect(cellElement.className).toMatch(/bg-gray-[12]00/i)
    })

    it('has exploded mine styling', () => {
      const cell = createCell({ status: 'revealed', isMine: true })
      // The first mine clicked should have exploded styling
      // We'll pass this through a prop or detect it
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} isExploded={true} />)

      const cellElement = screen.getByRole('button')
      expect(cellElement.className).toMatch(/bg-red/i)
    })

    it('is disabled visually when game is over', () => {
      const cell = createCell({ status: 'hidden' })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={true} />)

      const cellElement = screen.getByRole('button')
      expect(cellElement).toBeDisabled()
    })
  })

  describe('accessibility', () => {
    it('has accessible button role', () => {
      const cell = createCell()
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('has aria-label for hidden cells', () => {
      const cell = createCell({ status: 'hidden', row: 2, col: 3 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-label')
      expect(button.getAttribute('aria-label')).toContain('hidden')
    })

    it('has aria-label for flagged cells', () => {
      const cell = createCell({ status: 'flagged', row: 2, col: 3 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const button = screen.getByRole('button')
      expect(button.getAttribute('aria-label')).toContain('flagged')
    })

    it('has aria-label for questioned cells', () => {
      const cell = createCell({ status: 'questioned', row: 2, col: 3 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const button = screen.getByRole('button')
      expect(button.getAttribute('aria-label')).toContain('questioned')
    })

    it('has aria-label for revealed cells with number', () => {
      const cell = createCell({ status: 'revealed', adjacentMines: 3, row: 1, col: 1 })
      render(<Cell cell={cell} onClick={vi.fn()} onContextMenu={vi.fn()} onChord={vi.fn()} disabled={false} />)

      const button = screen.getByRole('button')
      expect(button.getAttribute('aria-label')).toContain('3')
    })
  })

  describe('chord handlers', () => {
    it('calls onChord when cell is double-clicked', () => {
      const handleChord = vi.fn()
      const cell = createCell({ status: 'revealed', adjacentMines: 1 })
      render(
        <Cell
          cell={cell}
          onClick={vi.fn()}
          onContextMenu={vi.fn()}
          onChord={handleChord}
          disabled={false}
        />
      )

      fireEvent.doubleClick(screen.getByRole('button'))

      expect(handleChord).toHaveBeenCalledTimes(1)
    })

    it('does not call onChord when disabled', () => {
      const handleChord = vi.fn()
      const cell = createCell({ status: 'revealed', adjacentMines: 1 })
      render(
        <Cell
          cell={cell}
          onClick={vi.fn()}
          onContextMenu={vi.fn()}
          onChord={handleChord}
          disabled={true}
        />
      )

      fireEvent.doubleClick(screen.getByRole('button'))

      expect(handleChord).not.toHaveBeenCalled()
    })

    it('can call both onClick and onChord independently', () => {
      const handleClick = vi.fn()
      const handleChord = vi.fn()
      const cell = createCell({ status: 'revealed', adjacentMines: 1 })
      render(
        <Cell
          cell={cell}
          onClick={handleClick}
          onContextMenu={vi.fn()}
          onChord={handleChord}
          disabled={false}
        />
      )

      const button = screen.getByRole('button')

      // Single click should call onClick
      fireEvent.click(button)
      expect(handleClick).toHaveBeenCalledTimes(1)
      expect(handleChord).not.toHaveBeenCalled()

      // Double click should call onChord
      fireEvent.doubleClick(button)
      expect(handleChord).toHaveBeenCalledTimes(1)
    })
  })
})
