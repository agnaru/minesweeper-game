/**
 * GameHeader - Displays game status, timer, mines remaining, and reset button
 */

interface GameHeaderProps {
  readonly timeElapsed: number
  readonly minesRemaining: number
  readonly onReset: () => void
}

/**
 * Format time as MM:SS
 */
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function GameHeader({ timeElapsed, minesRemaining, onReset }: GameHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-gray-200 p-3 rounded-t-lg border-b-2 border-gray-400">
      {/* Mines remaining */}
      <div
        className="flex items-center gap-2 bg-black text-red-500 font-mono text-xl px-3 py-1 rounded"
        aria-label={`Mines remaining: ${minesRemaining}`}
      >
        <span role="img" aria-label="bomb">&#128163;</span>
        <span className="min-w-[2rem] text-right">{minesRemaining}</span>
      </div>

      {/* Reset button */}
      <button
        type="button"
        onClick={onReset}
        className="w-10 h-10 bg-gray-300 border-2 border-t-white border-l-white border-b-gray-500 border-r-gray-500 rounded text-2xl flex items-center justify-center hover:bg-gray-200 active:border-gray-400 active:border"
        aria-label="New Game"
      >
        <span role="img" aria-hidden="true">&#128578;</span>
      </button>

      {/* Timer */}
      <div
        className="flex items-center gap-2 bg-black text-red-500 font-mono text-xl px-3 py-1 rounded"
        aria-label={`Time elapsed: ${formatTime(timeElapsed)}`}
      >
        <span role="img" aria-label="clock">&#128337;</span>
        <span className="min-w-[3.5rem]">{formatTime(timeElapsed)}</span>
      </div>
    </div>
  )
}
