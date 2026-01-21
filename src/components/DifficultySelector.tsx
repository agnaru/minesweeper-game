/**
 * DifficultySelector - Button group for selecting game difficulty
 */

import type { DifficultyLevel } from '@/lib/game-engine'
import { DIFFICULTY_PRESETS } from '@/lib/game-engine'

interface DifficultySelectorProps {
  readonly current: Exclude<DifficultyLevel, 'custom'>
  readonly onChange: (level: Exclude<DifficultyLevel, 'custom'>) => void
  readonly disabled: boolean
}

type DifficultyOption = Exclude<DifficultyLevel, 'custom'>

const DIFFICULTY_OPTIONS: readonly DifficultyOption[] = ['beginner', 'intermediate', 'expert'] as const

const DIFFICULTY_LABELS: Record<DifficultyOption, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  expert: 'Expert',
}

export function DifficultySelector({ current, onChange, disabled }: DifficultySelectorProps) {
  const handleClick = (level: DifficultyOption) => {
    // Don't trigger change if clicking the already selected difficulty
    if (level !== current) {
      onChange(level)
    }
  }

  return (
    <div
      role="group"
      aria-label="Difficulty selection"
      className="flex flex-wrap gap-2 justify-center mb-4"
    >
      {DIFFICULTY_OPTIONS.map((level) => {
        const isSelected = level === current
        const preset = DIFFICULTY_PRESETS[level]

        return (
          <button
            key={level}
            type="button"
            onClick={() => handleClick(level)}
            disabled={disabled}
            aria-pressed={isSelected}
            className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${
                isSelected
                  ? 'bg-blue-600 text-white border-2 border-blue-700'
                  : 'bg-gray-200 text-gray-700 border-2 border-gray-300 hover:bg-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="font-bold">{DIFFICULTY_LABELS[level]}</div>
            <div className="text-xs opacity-80">
              {preset.cols}x{preset.rows}, {preset.mines} mines
            </div>
          </button>
        )
      })}
    </div>
  )
}
