/**
 * Cell - Individual cell component for Minesweeper board
 * Handles all visual states and click interactions
 */

import type { Cell as CellType } from '@/lib/game-engine'

interface CellProps {
  readonly cell: CellType
  readonly onClick: () => void
  readonly onContextMenu: () => void
  readonly onChord: () => void
  readonly disabled: boolean
  readonly isExploded?: boolean
}

/**
 * Color classes for adjacent mine numbers
 * Classic Minesweeper color scheme
 */
const NUMBER_COLORS: Record<number, string> = {
  1: 'text-blue-600',
  2: 'text-green-600',
  3: 'text-red-600',
  4: 'text-purple-700',
  5: 'text-maroon-700',
  6: 'text-cyan-600',
  7: 'text-black',
  8: 'text-gray-500',
}

/**
 * Get aria-label for a cell based on its state
 */
function getAriaLabel(cell: CellType): string {
  const position = `row ${cell.row + 1}, column ${cell.col + 1}`

  if (cell.status === 'hidden') {
    return `Cell ${position}, hidden`
  }

  if (cell.status === 'flagged') {
    return `Cell ${position}, flagged`
  }

  if (cell.status === 'questioned') {
    return `Cell ${position}, questioned`
  }

  // Revealed
  if (cell.isMine) {
    return `Cell ${position}, mine`
  }

  if (cell.adjacentMines === 0) {
    return `Cell ${position}, empty`
  }

  return `Cell ${position}, ${cell.adjacentMines} adjacent mines`
}

/**
 * Get the content to display inside the cell
 */
function getCellContent(cell: CellType): React.ReactNode {
  if (cell.status === 'flagged') {
    return <span role="img" aria-label="flag">&#128681;</span>
  }

  if (cell.status === 'questioned') {
    return <span className="text-gray-700 font-bold">?</span>
  }

  if (cell.status === 'hidden') {
    return null
  }

  // Revealed cell
  if (cell.isMine) {
    return <span role="img" aria-label="bomb">&#128163;</span>
  }

  if (cell.adjacentMines === 0) {
    return null
  }

  return (
    <span className={`font-bold ${NUMBER_COLORS[cell.adjacentMines] || ''}`}>
      {cell.adjacentMines}
    </span>
  )
}

/**
 * Get base CSS classes for a cell based on its state
 */
function getCellClasses(cell: CellType, disabled: boolean, isExploded: boolean): string {
  const baseClasses = [
    'w-8',
    'h-8',
    'flex',
    'items-center',
    'justify-center',
    'text-sm',
    'font-mono',
    'select-none',
    'transition-colors',
    'duration-75',
  ]

  if (cell.status === 'hidden' || cell.status === 'flagged' || cell.status === 'questioned') {
    baseClasses.push(
      'bg-gray-400',
      'border-2',
      'border-t-gray-200',
      'border-l-gray-200',
      'border-b-gray-500',
      'border-r-gray-500'
    )

    if (!disabled) {
      baseClasses.push('hover:bg-gray-300', 'cursor-pointer')
    }
  } else {
    // Revealed
    if (cell.isMine && isExploded) {
      baseClasses.push('bg-red-500', 'border', 'border-gray-300')
    } else if (cell.isMine) {
      baseClasses.push('bg-gray-100', 'border', 'border-gray-300')
    } else {
      baseClasses.push('bg-gray-100', 'border', 'border-gray-300')
    }
  }

  if (disabled) {
    baseClasses.push('cursor-default')
  }

  return baseClasses.join(' ')
}

export function Cell({ cell, onClick, onContextMenu, onChord, disabled, isExploded = false }: CellProps) {
  const handleClick = () => {
    if (!disabled) {
      onClick()
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!disabled) {
      onContextMenu()
    }
  }

  const handleDoubleClick = () => {
    if (!disabled) {
      onChord()
    }
  }

  return (
    <button
      type="button"
      className={getCellClasses(cell, disabled, isExploded)}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onDoubleClick={handleDoubleClick}
      disabled={disabled}
      aria-label={getAriaLabel(cell)}
    >
      {getCellContent(cell)}
    </button>
  )
}
