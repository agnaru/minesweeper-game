/**
 * Game Engine - Public API
 * Re-exports all game logic functions and types
 */

// Types
export type {
  Cell,
  Board,
  Position,
  CellStatus,
  GameStatus,
  GameState,
  Difficulty,
  DifficultyLevel,
} from './types'

export { DIFFICULTY_PRESETS, createCustomDifficulty } from './types'

// Board operations
export {
  createEmptyBoard,
  placeMines,
  calculateAdjacentMines,
  generateBoard,
  isValidPosition,
  countTotalMines,
} from './board'

// Cell operations
export {
  getCellNeighbors,
  toggleFlag,
  cycleCell,
  revealCell,
  revealAllMines,
  revealAllCells,
  countRevealedCells,
  countFlaggedCells,
  countQuestionedCells,
  chordCell,
} from './cell'

// Game state machine
export {
  initGame,
  handleReveal,
  handleFlag,
  handleChord,
  checkWinCondition,
  checkLoseCondition,
  resetGame,
  getElapsedTime,
} from './game'
