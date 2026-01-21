/**
 * Core TypeScript types for Minesweeper game engine
 * All types are immutable - use readonly where appropriate
 */

/**
 * Possible visual/interaction states of a cell
 * - hidden: Not yet revealed
 * - revealed: Clicked and visible
 * - flagged: Marked as mine (🚩)
 * - questioned: Uncertain about mine (?)
 */
export type CellStatus = 'hidden' | 'revealed' | 'flagged' | 'questioned'

/**
 * Game status state machine
 * - idle: Game initialized but no moves made
 * - playing: First cell clicked, game in progress
 * - won: All non-mine cells revealed
 * - lost: Mine cell revealed
 */
export type GameStatus = 'idle' | 'playing' | 'won' | 'lost'

/**
 * Difficulty presets
 */
export type DifficultyLevel = 'beginner' | 'intermediate' | 'expert' | 'custom'

/**
 * Difficulty configuration
 */
export interface Difficulty {
  readonly level: DifficultyLevel
  readonly rows: number
  readonly cols: number
  readonly mines: number
}

/**
 * Represents a single cell on the Minesweeper board
 */
export interface Cell {
  readonly row: number
  readonly col: number
  readonly isMine: boolean
  readonly adjacentMines: number
  readonly status: CellStatus
}

/**
 * Position on the board
 */
export interface Position {
  readonly row: number
  readonly col: number
}

/**
 * The game board - a 2D grid of cells
 */
export type Board = ReadonlyArray<ReadonlyArray<Cell>>

/**
 * Complete game state
 */
export interface GameState {
  readonly board: Board
  readonly status: GameStatus
  readonly difficulty: Difficulty
  readonly minesRemaining: number
  readonly revealedCount: number
  readonly flaggedCount: number
  readonly startTime: number | null
  readonly endTime: number | null
}

/**
 * Difficulty presets
 */
export const DIFFICULTY_PRESETS: Record<Exclude<DifficultyLevel, 'custom'>, Difficulty> = {
  beginner: { level: 'beginner', rows: 9, cols: 9, mines: 10 },
  intermediate: { level: 'intermediate', rows: 16, cols: 16, mines: 40 },
  expert: { level: 'expert', rows: 16, cols: 30, mines: 99 },
} as const

/**
 * Create a custom difficulty
 */
export function createCustomDifficulty(rows: number, cols: number, mines: number): Difficulty {
  return {
    level: 'custom',
    rows,
    cols,
    mines,
  }
}
