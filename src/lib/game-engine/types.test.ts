import { describe, it, expect } from 'vitest'
import {
  DIFFICULTY_PRESETS,
  createCustomDifficulty,
  type Cell,
  type GameState,
  type Difficulty,
} from './types'

describe('types', () => {
  describe('DIFFICULTY_PRESETS', () => {
    it('defines beginner difficulty as 9x9 with 10 mines', () => {
      expect(DIFFICULTY_PRESETS.beginner).toEqual({
        level: 'beginner',
        rows: 9,
        cols: 9,
        mines: 10,
      })
    })

    it('defines intermediate difficulty as 16x16 with 40 mines', () => {
      expect(DIFFICULTY_PRESETS.intermediate).toEqual({
        level: 'intermediate',
        rows: 16,
        cols: 16,
        mines: 40,
      })
    })

    it('defines expert difficulty as 16x30 with 99 mines', () => {
      expect(DIFFICULTY_PRESETS.expert).toEqual({
        level: 'expert',
        rows: 16,
        cols: 30,
        mines: 99,
      })
    })
  })

  describe('createCustomDifficulty', () => {
    it('creates a custom difficulty with specified dimensions', () => {
      const difficulty = createCustomDifficulty(20, 25, 50)

      expect(difficulty).toEqual({
        level: 'custom',
        rows: 20,
        cols: 25,
        mines: 50,
      })
    })

    it('allows minimum values', () => {
      const difficulty = createCustomDifficulty(1, 1, 0)

      expect(difficulty.rows).toBe(1)
      expect(difficulty.cols).toBe(1)
      expect(difficulty.mines).toBe(0)
    })

    it('allows large values', () => {
      const difficulty = createCustomDifficulty(100, 100, 999)

      expect(difficulty.rows).toBe(100)
      expect(difficulty.cols).toBe(100)
      expect(difficulty.mines).toBe(999)
    })
  })

  describe('Cell type', () => {
    it('can represent a hidden empty cell', () => {
      const cell: Cell = {
        row: 0,
        col: 0,
        isMine: false,
        adjacentMines: 0,
        status: 'hidden',
      }

      expect(cell.isMine).toBe(false)
      expect(cell.status).toBe('hidden')
    })

    it('can represent a mine cell', () => {
      const cell: Cell = {
        row: 5,
        col: 3,
        isMine: true,
        adjacentMines: 0,
        status: 'hidden',
      }

      expect(cell.isMine).toBe(true)
    })

    it('can represent a revealed cell with adjacent mines', () => {
      const cell: Cell = {
        row: 2,
        col: 2,
        isMine: false,
        adjacentMines: 3,
        status: 'revealed',
      }

      expect(cell.adjacentMines).toBe(3)
      expect(cell.status).toBe('revealed')
    })

    it('can represent a flagged cell', () => {
      const cell: Cell = {
        row: 1,
        col: 1,
        isMine: true,
        adjacentMines: 0,
        status: 'flagged',
      }

      expect(cell.status).toBe('flagged')
    })
  })

  describe('GameState type', () => {
    it('can represent an idle game', () => {
      const difficulty: Difficulty = DIFFICULTY_PRESETS.beginner
      const state: GameState = {
        board: [],
        status: 'idle',
        difficulty,
        minesRemaining: 10,
        revealedCount: 0,
        flaggedCount: 0,
        startTime: null,
        endTime: null,
      }

      expect(state.status).toBe('idle')
      expect(state.startTime).toBeNull()
    })

    it('can represent a playing game', () => {
      const state: GameState = {
        board: [],
        status: 'playing',
        difficulty: DIFFICULTY_PRESETS.intermediate,
        minesRemaining: 35,
        revealedCount: 10,
        flaggedCount: 5,
        startTime: 1000,
        endTime: null,
      }

      expect(state.status).toBe('playing')
      expect(state.startTime).toBe(1000)
      expect(state.endTime).toBeNull()
    })

    it('can represent a won game', () => {
      const state: GameState = {
        board: [],
        status: 'won',
        difficulty: DIFFICULTY_PRESETS.beginner,
        minesRemaining: 0,
        revealedCount: 71,
        flaggedCount: 10,
        startTime: 1000,
        endTime: 5000,
      }

      expect(state.status).toBe('won')
      expect(state.endTime).not.toBeNull()
    })

    it('can represent a lost game', () => {
      const state: GameState = {
        board: [],
        status: 'lost',
        difficulty: DIFFICULTY_PRESETS.expert,
        minesRemaining: 50,
        revealedCount: 100,
        flaggedCount: 49,
        startTime: 1000,
        endTime: 3000,
      }

      expect(state.status).toBe('lost')
    })
  })
})
