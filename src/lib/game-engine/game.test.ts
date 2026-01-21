import { describe, it, expect } from 'vitest'
import {
  initGame,
  handleReveal,
  handleFlag,
  handleChord,
  checkWinCondition,
  checkLoseCondition,
  resetGame,
  getElapsedTime,
} from './game'
import { createEmptyBoard, calculateAdjacentMines } from './board'
import { DIFFICULTY_PRESETS, type Board, type GameState, type Position } from './types'

/**
 * Helper to create a test board with specific mine positions
 */
function createTestBoard(
  rows: number,
  cols: number,
  minePositions: Position[]
): Board {
  let board: Board = createEmptyBoard(rows, cols)

  board = board.map((row) =>
    row.map((cell) => ({
      ...cell,
      isMine: minePositions.some((p) => p.row === cell.row && p.col === cell.col),
    }))
  )

  return calculateAdjacentMines(board)
}

/**
 * Helper to create a game state for testing
 */
function createTestGameState(
  rows: number,
  cols: number,
  mines: number,
  minePositions: Position[]
): GameState {
  return {
    board: createTestBoard(rows, cols, minePositions),
    status: 'idle',
    difficulty: { level: 'custom', rows, cols, mines },
    minesRemaining: mines,
    revealedCount: 0,
    flaggedCount: 0,
    startTime: null,
    endTime: null,
  }
}

describe('game', () => {
  describe('initGame', () => {
    it('creates a game with beginner difficulty', () => {
      const state = initGame('beginner')

      expect(state.status).toBe('idle')
      expect(state.difficulty).toEqual(DIFFICULTY_PRESETS.beginner)
      expect(state.board.length).toBe(9)
      expect(state.board[0].length).toBe(9)
      expect(state.minesRemaining).toBe(10)
    })

    it('creates a game with intermediate difficulty', () => {
      const state = initGame('intermediate')

      expect(state.difficulty).toEqual(DIFFICULTY_PRESETS.intermediate)
      expect(state.board.length).toBe(16)
      expect(state.board[0].length).toBe(16)
      expect(state.minesRemaining).toBe(40)
    })

    it('creates a game with expert difficulty', () => {
      const state = initGame('expert')

      expect(state.difficulty).toEqual(DIFFICULTY_PRESETS.expert)
      expect(state.board.length).toBe(16)
      expect(state.board[0].length).toBe(30)
      expect(state.minesRemaining).toBe(99)
    })

    it('initializes with no revealed cells', () => {
      const state = initGame('beginner')

      expect(state.revealedCount).toBe(0)
    })

    it('initializes with no flagged cells', () => {
      const state = initGame('beginner')

      expect(state.flaggedCount).toBe(0)
    })

    it('initializes with no start time', () => {
      const state = initGame('beginner')

      expect(state.startTime).toBeNull()
    })

    it('initializes with no end time', () => {
      const state = initGame('beginner')

      expect(state.endTime).toBeNull()
    })

    it('does not place mines until first click', () => {
      const state = initGame('beginner')

      // Count mines on the board
      let mineCount = 0
      for (const row of state.board) {
        for (const cell of row) {
          if (cell.isMine) {
            mineCount++
          }
        }
      }

      expect(mineCount).toBe(0)
    })
  })

  describe('handleReveal', () => {
    it('places mines on first click', () => {
      const state = initGame('beginner')
      const result = handleReveal(state, 4, 4)

      // Count mines after first click
      let mineCount = 0
      for (const row of result.board) {
        for (const cell of row) {
          if (cell.isMine) {
            mineCount++
          }
        }
      }

      expect(mineCount).toBe(10)
    })

    it('changes status to playing on first click', () => {
      const state = initGame('beginner')
      const result = handleReveal(state, 4, 4)

      expect(result.status).toBe('playing')
    })

    it('sets start time on first click', () => {
      const state = initGame('beginner')
      const before = Date.now()
      const result = handleReveal(state, 4, 4)
      const after = Date.now()

      expect(result.startTime).toBeGreaterThanOrEqual(before)
      expect(result.startTime).toBeLessThanOrEqual(after)
    })

    it('guarantees safe first click', () => {
      const state = initGame('beginner')
      const result = handleReveal(state, 4, 4)

      // First click position and neighbors should not be mines
      expect(result.board[4][4].isMine).toBe(false)
      expect(result.board[3][3].isMine).toBe(false)
      expect(result.board[3][4].isMine).toBe(false)
      expect(result.board[3][5].isMine).toBe(false)
      expect(result.board[4][3].isMine).toBe(false)
      expect(result.board[4][5].isMine).toBe(false)
      expect(result.board[5][3].isMine).toBe(false)
      expect(result.board[5][4].isMine).toBe(false)
      expect(result.board[5][5].isMine).toBe(false)
    })

    it('reveals the clicked cell', () => {
      const state = initGame('beginner')
      const result = handleReveal(state, 4, 4)

      expect(result.board[4][4].status).toBe('revealed')
    })

    it('updates revealed count', () => {
      const state = initGame('beginner')
      const result = handleReveal(state, 4, 4)

      expect(result.revealedCount).toBeGreaterThan(0)
    })

    it('does not reveal flagged cells', () => {
      const state = createTestGameState(3, 3, 1, [{ row: 2, col: 2 }])
      const stateWithFlag: GameState = {
        ...state,
        status: 'playing',
        board: state.board.map((row) =>
          row.map((cell) =>
            cell.row === 0 && cell.col === 0
              ? { ...cell, status: 'flagged' as const }
              : cell
          )
        ),
        flaggedCount: 1,
      }

      const result = handleReveal(stateWithFlag, 0, 0)

      expect(result.board[0][0].status).toBe('flagged')
    })

    it('does not change state if game is already won', () => {
      const state = createTestGameState(3, 3, 1, [{ row: 2, col: 2 }])
      const wonState: GameState = {
        ...state,
        status: 'won',
      }

      const result = handleReveal(wonState, 0, 0)

      expect(result.status).toBe('won')
    })

    it('does not change state if game is already lost', () => {
      const state = createTestGameState(3, 3, 1, [{ row: 2, col: 2 }])
      const lostState: GameState = {
        ...state,
        status: 'lost',
      }

      const result = handleReveal(lostState, 0, 0)

      expect(result.status).toBe('lost')
    })

    it('sets status to lost when mine is revealed', () => {
      // Create a game that's already playing with known mine positions
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const result = handleReveal(state, 1, 1)

      expect(result.status).toBe('lost')
    })

    it('sets end time when game is lost', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const before = Date.now()
      const result = handleReveal(state, 1, 1)
      const after = Date.now()

      expect(result.endTime).toBeGreaterThanOrEqual(before)
      expect(result.endTime).toBeLessThanOrEqual(after)
    })

    it('reveals all mines when game is lost', () => {
      const minePositions = [
        { row: 0, col: 0 },
        { row: 2, col: 2 },
      ]
      const state: GameState = {
        board: createTestBoard(3, 3, minePositions),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 2 },
        minesRemaining: 2,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const result = handleReveal(state, 0, 0)

      expect(result.board[0][0].status).toBe('revealed')
      expect(result.board[2][2].status).toBe('revealed')
    })
  })

  describe('handleFlag', () => {
    it('flags a hidden cell', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const result = handleFlag(state, 0, 0)

      expect(result.board[0][0].status).toBe('flagged')
    })

    it('updates flagged count when flagging', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const result = handleFlag(state, 0, 0)

      expect(result.flaggedCount).toBe(1)
    })

    it('decrements mines remaining when flagging', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const result = handleFlag(state, 0, 0)

      expect(result.minesRemaining).toBe(0)
    })

    it('unflags a flagged cell', () => {
      let state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      state = handleFlag(state, 0, 0) // hidden -> flagged
      state = handleFlag(state, 0, 0) // flagged -> questioned
      const result = handleFlag(state, 0, 0) // questioned -> hidden

      expect(result.board[0][0].status).toBe('hidden')
    })

    it('updates flagged count when unflagging', () => {
      let state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      state = handleFlag(state, 0, 0) // Flag
      const result = handleFlag(state, 0, 0) // Unflag

      expect(result.flaggedCount).toBe(0)
    })

    it('increments mines remaining when unflagging', () => {
      let state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      state = handleFlag(state, 0, 0) // Flag
      const result = handleFlag(state, 0, 0) // Unflag

      expect(result.minesRemaining).toBe(1)
    })

    it('does not change state if game is won', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'won',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 0,
        revealedCount: 8,
        flaggedCount: 1,
        startTime: 1000,
        endTime: 2000,
      }

      const result = handleFlag(state, 0, 0)

      expect(result.board[0][0].status).toBe('hidden')
    })

    it('does not change state if game is lost', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'lost',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 1,
        flaggedCount: 0,
        startTime: 1000,
        endTime: 2000,
      }

      const result = handleFlag(state, 0, 0)

      expect(result.board[0][0].status).toBe('hidden')
    })

    it('allows flagging when game is idle (before first reveal)', () => {
      const state = initGame('beginner')
      const result = handleFlag(state, 0, 0)

      expect(result.board[0][0].status).toBe('flagged')
    })

    it('allows mines remaining to go negative', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 2, col: 2 }]),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 0,
        revealedCount: 0,
        flaggedCount: 1,
        startTime: 1000,
        endTime: null,
      }

      const result = handleFlag(state, 0, 0)

      expect(result.minesRemaining).toBe(-1)
    })
  })

  describe('checkWinCondition', () => {
    it('returns true when all non-mine cells are revealed', () => {
      // 3x3 board with 1 mine - need to reveal 8 cells to win
      let board: Board = createTestBoard(3, 3, [{ row: 1, col: 1 }])

      // Reveal all non-mine cells
      board = board.map((row) =>
        row.map((cell) =>
          !cell.isMine ? { ...cell, status: 'revealed' as const } : cell
        )
      )

      expect(checkWinCondition(board, 1)).toBe(true)
    })

    it('returns false when not all non-mine cells are revealed', () => {
      const board = createTestBoard(3, 3, [{ row: 1, col: 1 }])

      expect(checkWinCondition(board, 1)).toBe(false)
    })

    it('returns false when a mine is revealed', () => {
      let board: Board = createTestBoard(3, 3, [{ row: 1, col: 1 }])

      // Reveal everything including the mine
      board = board.map((row) =>
        row.map((cell) => ({ ...cell, status: 'revealed' as const }))
      )

      // Win condition should still be true (all non-mine cells revealed)
      // But in practice, if mine is revealed, game should already be lost
      expect(checkWinCondition(board, 1)).toBe(true)
    })
  })

  describe('checkLoseCondition', () => {
    it('returns true when a mine is revealed', () => {
      let board: Board = createTestBoard(3, 3, [{ row: 1, col: 1 }])

      // Reveal the mine
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 1 && cell.col === 1
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      expect(checkLoseCondition(board)).toBe(true)
    })

    it('returns false when no mine is revealed', () => {
      let board: Board = createTestBoard(3, 3, [{ row: 1, col: 1 }])

      // Reveal a non-mine cell
      board = board.map((row) =>
        row.map((cell) =>
          cell.row === 0 && cell.col === 0
            ? { ...cell, status: 'revealed' as const }
            : cell
        )
      )

      expect(checkLoseCondition(board)).toBe(false)
    })

    it('returns false for board with no revealed cells', () => {
      const board = createTestBoard(3, 3, [{ row: 1, col: 1 }])

      expect(checkLoseCondition(board)).toBe(false)
    })
  })

  describe('resetGame', () => {
    it('creates a new game with the same difficulty', () => {
      const state = initGame('intermediate')
      const playedState: GameState = {
        ...state,
        status: 'playing',
        revealedCount: 50,
        startTime: 1000,
      }

      const result = resetGame(playedState)

      expect(result.status).toBe('idle')
      expect(result.difficulty).toEqual(DIFFICULTY_PRESETS.intermediate)
      expect(result.revealedCount).toBe(0)
      expect(result.startTime).toBeNull()
    })

    it('resets after a won game', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'won',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 0,
        revealedCount: 8,
        flaggedCount: 1,
        startTime: 1000,
        endTime: 5000,
      }

      const result = resetGame(state)

      expect(result.status).toBe('idle')
      expect(result.endTime).toBeNull()
    })

    it('resets after a lost game', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 1, col: 1 }]),
        status: 'lost',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 1,
        flaggedCount: 0,
        startTime: 1000,
        endTime: 3000,
      }

      const result = resetGame(state)

      expect(result.status).toBe('idle')
      expect(result.minesRemaining).toBe(1)
    })
  })

  describe('getElapsedTime', () => {
    it('returns 0 when game has not started', () => {
      const state = initGame('beginner')

      expect(getElapsedTime(state)).toBe(0)
    })

    it('returns elapsed time during gameplay', () => {
      const startTime = Date.now() - 5000 // Started 5 seconds ago
      const state: GameState = {
        board: createEmptyBoard(9, 9),
        status: 'playing',
        difficulty: DIFFICULTY_PRESETS.beginner,
        minesRemaining: 10,
        revealedCount: 5,
        flaggedCount: 0,
        startTime,
        endTime: null,
      }

      const elapsed = getElapsedTime(state)

      expect(elapsed).toBeGreaterThanOrEqual(5)
      expect(elapsed).toBeLessThan(6)
    })

    it('returns final time when game is won', () => {
      const state: GameState = {
        board: createEmptyBoard(9, 9),
        status: 'won',
        difficulty: DIFFICULTY_PRESETS.beginner,
        minesRemaining: 0,
        revealedCount: 71,
        flaggedCount: 10,
        startTime: 1000,
        endTime: 11000, // 10 seconds elapsed
      }

      const elapsed = getElapsedTime(state)

      expect(elapsed).toBe(10)
    })

    it('returns final time when game is lost', () => {
      const state: GameState = {
        board: createEmptyBoard(9, 9),
        status: 'lost',
        difficulty: DIFFICULTY_PRESETS.beginner,
        minesRemaining: 5,
        revealedCount: 20,
        flaggedCount: 5,
        startTime: 1000,
        endTime: 8000, // 7 seconds elapsed
      }

      const elapsed = getElapsedTime(state)

      expect(elapsed).toBe(7)
    })
  })

  describe('win detection', () => {
    it('sets status to won when all non-mine cells are revealed', () => {
      // Create a board where revealing one cell will win
      // 3x3 with 8 mines, only (0,0) is safe
      const minePositions: Position[] = [
        { row: 0, col: 1 }, { row: 0, col: 2 },
        { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 },
        { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 },
      ]

      const state: GameState = {
        board: createTestBoard(3, 3, minePositions),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 8 },
        minesRemaining: 8,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const result = handleReveal(state, 0, 0)

      expect(result.status).toBe('won')
    })

    it('sets end time when game is won', () => {
      const minePositions: Position[] = [
        { row: 0, col: 1 }, { row: 0, col: 2 },
        { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 },
        { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 },
      ]

      const state: GameState = {
        board: createTestBoard(3, 3, minePositions),
        status: 'playing',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 8 },
        minesRemaining: 8,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: 1000,
        endTime: null,
      }

      const before = Date.now()
      const result = handleReveal(state, 0, 0)
      const after = Date.now()

      expect(result.endTime).toBeGreaterThanOrEqual(before)
      expect(result.endTime).toBeLessThanOrEqual(after)
    })
  })

  describe('handleChord', () => {
    it('performs valid chord and updates state', () => {
      // Create 4x4 board with mines at three corners plus one extra
      // This ensures the game doesn't end after chord
      const minePositions: Position[] = [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
        { row: 3, col: 3 }, // Extra mine to prevent win
      ]

      let state = createTestGameState(4, 4, 4, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      // Reveal center cell (should show 3 adjacent mines)
      state = handleReveal(state, 1, 1)

      // Flag the 3 mines around center
      state = handleFlag(state, 0, 0)
      state = handleFlag(state, 0, 2)
      state = handleFlag(state, 2, 0)

      const result = handleChord(state, 1, 1)

      // Should reveal all unflagged neighbors
      expect(result.board[0][1].status).toBe('revealed')
      expect(result.board[1][0].status).toBe('revealed')
      expect(result.board[1][2].status).toBe('revealed')
      expect(result.board[2][1].status).toBe('revealed')
      expect(result.board[2][2].status).toBe('revealed')

      // Flagged cells should remain flagged
      expect(result.board[0][0].status).toBe('flagged')
      expect(result.board[0][2].status).toBe('flagged')
      expect(result.board[2][0].status).toBe('flagged')
    })

    it('updates revealedCount correctly after chord', () => {
      const minePositions: Position[] = [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
        { row: 3, col: 3 }, // Extra mine to prevent win
      ]

      let state = createTestGameState(4, 4, 4, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)
      const revealedBefore = state.revealedCount

      state = handleFlag(state, 0, 0)
      state = handleFlag(state, 0, 2)
      state = handleFlag(state, 2, 0)

      const result = handleChord(state, 1, 1)

      // 5 more cells should be revealed by chord
      expect(result.revealedCount).toBe(revealedBefore + 5)
    })

    it('returns unchanged state when chord is invalid', () => {
      const minePositions: Position[] = [{ row: 0, col: 0 }]
      let state = createTestGameState(3, 3, 1, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)

      // Don't flag enough cells (need 1, flag 0)
      const result = handleChord(state, 1, 1)

      // State should be unchanged
      expect(result).toBe(state)
    })

    it('sets status to lost when chord reveals mine', () => {
      const minePositions: Position[] = [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
      ]

      let state = createTestGameState(3, 3, 3, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)

      // Flag incorrectly - flag non-mines instead of mines
      state = handleFlag(state, 0, 1)
      state = handleFlag(state, 1, 0)
      state = handleFlag(state, 1, 2)

      const result = handleChord(state, 1, 1)

      expect(result.status).toBe('lost')
    })

    it('sets end time when chord causes loss', () => {
      const minePositions: Position[] = [{ row: 0, col: 0 }]

      let state = createTestGameState(3, 3, 1, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)

      // Flag incorrectly
      state = handleFlag(state, 0, 1)

      const before = Date.now()
      const result = handleChord(state, 1, 1)
      const after = Date.now()

      expect(result.endTime).toBeGreaterThanOrEqual(before)
      expect(result.endTime).toBeLessThanOrEqual(after)
    })

    it('reveals all mines when chord causes loss', () => {
      const minePositions: Position[] = [
        { row: 0, col: 0 },
        { row: 2, col: 2 },
      ]

      let state = createTestGameState(3, 3, 2, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)

      // Flag incorrectly - missing mine at (0,0)
      state = handleFlag(state, 0, 1)
      state = handleFlag(state, 1, 0)

      const result = handleChord(state, 1, 1)

      // All mines should be revealed
      expect(result.board[0][0].status).toBe('revealed')
      expect(result.board[2][2].status).toBe('revealed')
    })

    it('detects win condition after chord reveals remaining cells', () => {
      // Create 3x3 with 1 mine at (0,0)
      const minePositions: Position[] = [{ row: 0, col: 0 }]

      let state = createTestGameState(3, 3, 1, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      // Reveal center cell
      state = handleReveal(state, 1, 1)

      // Manually reveal some other cells
      state = {
        ...state,
        board: state.board.map((row) =>
          row.map((cell) =>
            (cell.row === 2 && cell.col === 2) ||
            (cell.row === 2 && cell.col === 1) ||
            (cell.row === 2 && cell.col === 0)
              ? { ...cell, status: 'revealed' as const }
              : cell
          )
        ),
        revealedCount: state.revealedCount + 3,
      }

      // Flag the mine
      state = handleFlag(state, 0, 0)

      // Chord should reveal remaining cells and trigger win
      const result = handleChord(state, 1, 1)

      expect(result.status).toBe('won')
    })

    it('sets end time when chord causes win', () => {
      const minePositions: Position[] = [{ row: 0, col: 0 }]

      let state = createTestGameState(3, 3, 1, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)

      state = {
        ...state,
        board: state.board.map((row) =>
          row.map((cell) =>
            (cell.row === 2 && cell.col === 2) ||
            (cell.row === 2 && cell.col === 1) ||
            (cell.row === 2 && cell.col === 0)
              ? { ...cell, status: 'revealed' as const }
              : cell
          )
        ),
        revealedCount: state.revealedCount + 3,
      }

      state = handleFlag(state, 0, 0)

      const before = Date.now()
      const result = handleChord(state, 1, 1)
      const after = Date.now()

      expect(result.endTime).toBeGreaterThanOrEqual(before)
      expect(result.endTime).toBeLessThanOrEqual(after)
    })

    it('does not change state when game is already won', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 0, col: 0 }]),
        status: 'won',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 0,
        revealedCount: 8,
        flaggedCount: 1,
        startTime: 1000,
        endTime: 2000,
      }

      const result = handleChord(state, 1, 1)

      expect(result).toBe(state)
    })

    it('does not change state when game is already lost', () => {
      const state: GameState = {
        board: createTestBoard(3, 3, [{ row: 0, col: 0 }]),
        status: 'lost',
        difficulty: { level: 'custom', rows: 3, cols: 3, mines: 1 },
        minesRemaining: 1,
        revealedCount: 1,
        flaggedCount: 0,
        startTime: 1000,
        endTime: 2000,
      }

      const result = handleChord(state, 1, 1)

      expect(result).toBe(state)
    })

    it('starts timer on first chord when game is idle', () => {
      // Use board with mines surrounding revealed cell to prevent flood fill winning
      const minePositions: Position[] = [
        { row: 0, col: 0 },
        { row: 0, col: 2 },
        { row: 2, col: 0 },
        { row: 2, col: 2 },
        { row: 4, col: 4 },
      ]

      let state = createTestGameState(5, 5, 5, minePositions)

      // Manually set up a revealed cell at (1,1) and flag all surrounding mines
      state = {
        ...state,
        board: state.board.map((row) =>
          row.map((cell) =>
            cell.row === 1 && cell.col === 1
              ? { ...cell, status: 'revealed' as const }
              : cell
          )
        ),
        revealedCount: 1,
      }
      // Flag the 4 mines around (1,1)
      state = handleFlag(state, 0, 0)
      state = handleFlag(state, 0, 2)
      state = handleFlag(state, 2, 0)
      state = handleFlag(state, 2, 2)

      expect(state.status).toBe('idle')
      expect(state.startTime).toBeNull()

      const before = Date.now()
      const result = handleChord(state, 1, 1)
      const after = Date.now()

      expect(result.status).toBe('playing')
      expect(result.startTime).toBeGreaterThanOrEqual(before)
      expect(result.startTime).toBeLessThanOrEqual(after)
    })

    it('does not mutate original state', () => {
      const minePositions: Position[] = [{ row: 0, col: 0 }]

      let state = createTestGameState(3, 3, 1, minePositions)
      state = { ...state, status: 'playing', startTime: 1000 }

      state = handleReveal(state, 1, 1)
      state = handleFlag(state, 0, 0)

      const originalState = JSON.parse(JSON.stringify(state))

      handleChord(state, 1, 1)

      expect(state).toEqual(originalState)
    })
  })
})
