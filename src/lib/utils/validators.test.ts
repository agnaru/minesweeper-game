import { describe, it, expect } from 'vitest'
import {
  validateDifficultyConfig,
  validatePosition,
  validateBoardDimensions,
  DifficultyConfigSchema,
  PositionSchema,
} from './validators'

describe('validators', () => {
  describe('validateDifficultyConfig', () => {
    it('validates valid beginner difficulty', () => {
      const config = { rows: 9, cols: 9, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(config)
      }
    })

    it('validates valid intermediate difficulty', () => {
      const config = { rows: 16, cols: 16, mines: 40 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(true)
    })

    it('validates valid expert difficulty', () => {
      const config = { rows: 16, cols: 30, mines: 99 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(true)
    })

    it('rejects rows less than minimum (5)', () => {
      const config = { rows: 4, cols: 9, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects cols less than minimum (5)', () => {
      const config = { rows: 9, cols: 4, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects rows greater than maximum (50)', () => {
      const config = { rows: 51, cols: 9, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects cols greater than maximum (50)', () => {
      const config = { rows: 9, cols: 51, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects mines less than minimum (1)', () => {
      const config = { rows: 9, cols: 9, mines: 0 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects too many mines (more than cells minus safe zone)', () => {
      // 5x5 board = 25 cells, safe zone = 9, max mines = 16
      const config = { rows: 5, cols: 5, mines: 17 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('allows maximum valid mines', () => {
      // 5x5 board = 25 cells, safe zone = 9, max mines = 16
      const config = { rows: 5, cols: 5, mines: 16 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(true)
    })

    it('rejects non-integer rows', () => {
      const config = { rows: 9.5, cols: 9, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects non-integer cols', () => {
      const config = { rows: 9, cols: 9.5, mines: 10 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })

    it('rejects non-integer mines', () => {
      const config = { rows: 9, cols: 9, mines: 10.5 }
      const result = validateDifficultyConfig(config)

      expect(result.success).toBe(false)
    })
  })

  describe('validatePosition', () => {
    it('validates valid position', () => {
      const position = { row: 5, col: 5 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(position)
      }
    })

    it('validates position at origin', () => {
      const position = { row: 0, col: 0 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(true)
    })

    it('validates position at max bounds', () => {
      const position = { row: 8, col: 8 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(true)
    })

    it('rejects negative row', () => {
      const position = { row: -1, col: 5 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(false)
    })

    it('rejects negative col', () => {
      const position = { row: 5, col: -1 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(false)
    })

    it('rejects row out of bounds', () => {
      const position = { row: 9, col: 5 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(false)
    })

    it('rejects col out of bounds', () => {
      const position = { row: 5, col: 9 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(false)
    })

    it('rejects non-integer row', () => {
      const position = { row: 5.5, col: 5 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(false)
    })

    it('rejects non-integer col', () => {
      const position = { row: 5, col: 5.5 }
      const result = validatePosition(position, 9, 9)

      expect(result.success).toBe(false)
    })
  })

  describe('validateBoardDimensions', () => {
    it('validates valid dimensions', () => {
      const result = validateBoardDimensions(9, 9)

      expect(result.success).toBe(true)
    })

    it('validates minimum dimensions', () => {
      const result = validateBoardDimensions(5, 5)

      expect(result.success).toBe(true)
    })

    it('validates maximum dimensions', () => {
      const result = validateBoardDimensions(50, 50)

      expect(result.success).toBe(true)
    })

    it('rejects dimensions below minimum', () => {
      const result = validateBoardDimensions(4, 9)

      expect(result.success).toBe(false)
    })

    it('rejects dimensions above maximum', () => {
      const result = validateBoardDimensions(51, 9)

      expect(result.success).toBe(false)
    })
  })

  describe('schemas can be used directly', () => {
    it('DifficultyConfigSchema parses valid input', () => {
      const result = DifficultyConfigSchema.safeParse({ rows: 9, cols: 9, mines: 10 })

      expect(result.success).toBe(true)
    })

    it('PositionSchema parses valid input', () => {
      const result = PositionSchema.safeParse({ row: 5, col: 5 })

      expect(result.success).toBe(true)
    })
  })
})
