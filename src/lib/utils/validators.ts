/**
 * Input validation utilities using Zod
 * Provides type-safe validation for game inputs
 */

import { z } from 'zod'

/**
 * Board dimension constraints
 */
const MIN_DIMENSION = 5
const MAX_DIMENSION = 50
const SAFE_ZONE_SIZE = 9 // 3x3 area around first click

/**
 * Schema for board dimensions
 */
export const BoardDimensionsSchema = z.object({
  rows: z.number().int().min(MIN_DIMENSION).max(MAX_DIMENSION),
  cols: z.number().int().min(MIN_DIMENSION).max(MAX_DIMENSION),
})

/**
 * Schema for difficulty configuration
 * Mine count is validated against max possible (totalCells - safeZone)
 */
export const DifficultyConfigSchema = z
  .object({
    rows: z.number().int().min(MIN_DIMENSION).max(MAX_DIMENSION),
    cols: z.number().int().min(MIN_DIMENSION).max(MAX_DIMENSION),
    mines: z.number().int().min(1),
  })
  .refine(
    (data) => {
      const totalCells = data.rows * data.cols
      const maxMines = totalCells - SAFE_ZONE_SIZE
      return data.mines <= maxMines
    },
    {
      message: 'Too many mines for board size',
      path: ['mines'],
    }
  )

/**
 * Schema for cell position
 */
export const PositionSchema = z.object({
  row: z.number().int().min(0),
  col: z.number().int().min(0),
})

/**
 * Create a position schema with bounds checking
 */
function createBoundedPositionSchema(maxRows: number, maxCols: number) {
  return z.object({
    row: z.number().int().min(0).max(maxRows - 1),
    col: z.number().int().min(0).max(maxCols - 1),
  })
}

/**
 * Result type for validation
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: z.ZodError }

/**
 * Validate difficulty configuration
 */
export function validateDifficultyConfig(
  config: unknown
): ValidationResult<z.infer<typeof DifficultyConfigSchema>> {
  const result = DifficultyConfigSchema.safeParse(config)

  if (result.success) {
    return { success: true, data: result.data }
  }

  return { success: false, error: result.error }
}

/**
 * Validate position with board bounds
 */
export function validatePosition(
  position: unknown,
  maxRows: number,
  maxCols: number
): ValidationResult<z.infer<typeof PositionSchema>> {
  const schema = createBoundedPositionSchema(maxRows, maxCols)
  const result = schema.safeParse(position)

  if (result.success) {
    return { success: true, data: result.data }
  }

  return { success: false, error: result.error }
}

/**
 * Validate board dimensions
 */
export function validateBoardDimensions(
  rows: number,
  cols: number
): ValidationResult<{ rows: number; cols: number }> {
  const result = BoardDimensionsSchema.safeParse({ rows, cols })

  if (result.success) {
    return { success: true, data: result.data }
  }

  return { success: false, error: result.error }
}
