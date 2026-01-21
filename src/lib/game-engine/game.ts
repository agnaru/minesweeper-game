/**
 * Game state machine for Minesweeper
 * All functions are pure and immutable - they never mutate input
 */

import type { Board, DifficultyLevel, GameState, GameStatus } from './types'
import { DIFFICULTY_PRESETS } from './types'
import { createEmptyBoard, generateBoard } from './board'
import { revealCell, cycleCell, revealAllMines, revealAllCells, countRevealedCells, countFlaggedCells, chordCell } from './cell'

/**
 * Check if the win condition is met
 * Win: All non-mine cells are revealed
 */
export function checkWinCondition(board: Board, mineCount: number): boolean {
  const totalCells = board.length * board[0].length
  const revealedCount = countRevealedCells(board)
  const nonMineCells = totalCells - mineCount

  return revealedCount >= nonMineCells
}

/**
 * Check if the lose condition is met
 * Lose: Any mine cell is revealed
 */
export function checkLoseCondition(board: Board): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine && cell.status === 'revealed') {
        return true
      }
    }
  }
  return false
}

/**
 * Initialize a new game with the specified difficulty
 * Mines are not placed until first click (ensures safe first click)
 */
export function initGame(difficultyLevel: Exclude<DifficultyLevel, 'custom'>): GameState {
  const difficulty = DIFFICULTY_PRESETS[difficultyLevel]

  return {
    board: createEmptyBoard(difficulty.rows, difficulty.cols),
    status: 'idle',
    difficulty,
    minesRemaining: difficulty.mines,
    revealedCount: 0,
    flaggedCount: 0,
    startTime: null,
    endTime: null,
  }
}

/**
 * Handle revealing a cell
 * - On first reveal: places mines and starts the game
 * - During gameplay: reveals the cell and checks win/lose
 */
export function handleReveal(state: GameState, row: number, col: number): GameState {
  // Cannot reveal if game is already over
  if (state.status === 'won' || state.status === 'lost') {
    return state
  }

  // Cannot reveal if cell is flagged
  if (state.board[row][col].status === 'flagged') {
    return state
  }

  // Cannot reveal if cell is already revealed
  if (state.board[row][col].status === 'revealed') {
    return state
  }

  let newBoard: Board = state.board
  let newStatus: GameStatus = state.status
  let startTime = state.startTime
  let endTime = state.endTime

  // First click - place mines and start the game
  if (state.status === 'idle') {
    const { rows, cols, mines } = state.difficulty
    newBoard = generateBoard(rows, cols, mines, { row, col })
    newStatus = 'playing'
    startTime = Date.now()
  }

  // Reveal the cell
  newBoard = revealCell(newBoard, row, col)

  // Check lose condition
  if (checkLoseCondition(newBoard)) {
    newBoard = revealAllMines(newBoard)
    newStatus = 'lost'
    endTime = Date.now()
  }
  // Check win condition
  else if (newStatus === 'playing' && checkWinCondition(newBoard, state.difficulty.mines)) {
    newBoard = revealAllCells(newBoard) // Reveal all cells on win
    newStatus = 'won'
    endTime = Date.now()
  }

  return {
    ...state,
    board: newBoard,
    status: newStatus,
    revealedCount: countRevealedCells(newBoard),
    startTime,
    endTime,
  }
}

/**
 * Handle cycling through cell states (hidden → flagged → questioned → hidden)
 */
export function handleFlag(state: GameState, row: number, col: number): GameState {
  // Cannot cycle if game is already over
  if (state.status === 'won' || state.status === 'lost') {
    return state
  }

  // Cannot cycle if cell is already revealed
  if (state.board[row][col].status === 'revealed') {
    return state
  }

  const prevStatus = state.board[row][col].status
  const newBoard = cycleCell(state.board, row, col)
  const newStatus = newBoard[row][col].status
  const newFlaggedCount = countFlaggedCells(newBoard)

  // Update mines remaining based on flag state changes
  // Only count flagged cells, not questioned cells
  let minesRemaining = state.minesRemaining

  if (prevStatus !== 'flagged' && newStatus === 'flagged') {
    // Transitioning to flagged state
    minesRemaining--
  } else if (prevStatus === 'flagged' && newStatus !== 'flagged') {
    // Transitioning away from flagged state
    minesRemaining++
  }
  // No change if transitioning between hidden and questioned

  return {
    ...state,
    board: newBoard,
    flaggedCount: newFlaggedCount,
    minesRemaining,
  }
}

/**
 * Reset the game with the same difficulty
 */
export function resetGame(state: GameState): GameState {
  const { rows, cols, mines } = state.difficulty

  return {
    board: createEmptyBoard(rows, cols),
    status: 'idle',
    difficulty: state.difficulty,
    minesRemaining: mines,
    revealedCount: 0,
    flaggedCount: 0,
    startTime: null,
    endTime: null,
  }
}

/**
 * Get the elapsed time in seconds
 */
export function getElapsedTime(state: GameState): number {
  if (state.startTime === null) {
    return 0
  }

  const endTime = state.endTime ?? Date.now()
  return Math.floor((endTime - state.startTime) / 1000)
}

/**
 * Handle chord operation on a revealed cell
 * Reveals all unflagged neighbors if the number of flagged neighbors matches adjacentMines
 */
export function handleChord(state: GameState, row: number, col: number): GameState {
  // Cannot chord if game is already over
  if (state.status === 'won' || state.status === 'lost') {
    return state
  }

  // Attempt to perform chord
  const chordResult = chordCell(state.board, row, col)

  // If chord was invalid, return unchanged state
  if (!chordResult.success) {
    return state
  }

  let newBoard = chordResult.board
  let newStatus: GameStatus = state.status
  let startTime = state.startTime
  let endTime = state.endTime

  // Start the game if it was idle
  if (state.status === 'idle') {
    newStatus = 'playing'
    startTime = Date.now()
  }

  // Check if chord revealed a mine (game lost)
  if (chordResult.hitMine) {
    newBoard = revealAllMines(newBoard)
    newStatus = 'lost'
    endTime = Date.now()
  }
  // Check win condition
  else if (newStatus === 'playing' && checkWinCondition(newBoard, state.difficulty.mines)) {
    newBoard = revealAllCells(newBoard) // Reveal all cells on win
    newStatus = 'won'
    endTime = Date.now()
  }

  return {
    ...state,
    board: newBoard,
    status: newStatus,
    revealedCount: countRevealedCells(newBoard),
    startTime,
    endTime,
  }
}
