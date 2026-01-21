/**
 * Board - Grid container for Minesweeper cells
 * Uses CSS Grid for responsive layout
 */

import type { Board as BoardType, Position } from '@/lib/game-engine'
import { Cell } from './Cell'

interface BoardProps {
  readonly board: BoardType
  readonly onReveal: (row: number, col: number) => void
  readonly onFlag: (row: number, col: number) => void
  readonly onChord: (row: number, col: number) => void
  readonly disabled: boolean
  readonly explodedCell?: Position | null
}

export function Board({ board, onReveal, onFlag, onChord, disabled, explodedCell = null }: BoardProps) {
  const cols = board[0]?.length ?? 0

  return (
    <div
      className="grid gap-0"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      }}
      role="grid"
      aria-label="Minesweeper board"
    >
      {board.map((row) =>
        row.map((cell) => {
          const isExploded =
            explodedCell !== null &&
            cell.row === explodedCell.row &&
            cell.col === explodedCell.col

          return (
            <Cell
              key={`${cell.row}-${cell.col}`}
              cell={cell}
              onClick={() => onReveal(cell.row, cell.col)}
              onContextMenu={() => onFlag(cell.row, cell.col)}
              onChord={() => onChord(cell.row, cell.col)}
              disabled={disabled}
              isExploded={isExploded}
            />
          )
        })
      )}
    </div>
  )
}
