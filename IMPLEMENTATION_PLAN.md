# Implementation Plan: Minesweeper Game

## Requirements Restatement

Build a complete Minesweeper game with:
- React + TypeScript + Vite for frontend framework
- TailwindCSS for styling
- Separated architecture: game logic (model) and UI (view)
- Classic Minesweeper gameplay mechanics:
  - Configurable grid sizes (Beginner: 9x9, Intermediate: 16x16, Expert: 30x16)
  - Mine placement and counting
  - Cell revealing (single click)
  - Flag placement (right click or long press)
  - Win/lose conditions
  - Timer and mine counter
  - Game state management (New, Playing, Won, Lost)

## Architecture Overview

```
src/
├── lib/
│   ├── game-engine/        # Pure game logic (no React)
│   │   ├── types.ts        # TypeScript definitions
│   │   ├── board.ts        # Board generation, mine placement
│   │   ├── cell.ts         # Cell state management
│   │   └── game.ts         # Game state machine
│   └── utils/
│       └── validators.ts   # Input validation
├── hooks/
│   └── useGame.ts          # React hook wrapping game logic
├── components/
│   ├── Game.tsx            # Main game container
│   ├── Board.tsx           # Grid renderer
│   ├── Cell.tsx            # Individual cell component
│   ├── GameHeader.tsx      # Timer, mine counter, reset button
│   └── DifficultySelector.tsx  # Beginner/Intermediate/Expert
└── App.tsx                 # Root component
```

## Implementation Phases

### Phase 1: Project Setup & Foundation
**Goal**: Initialize project with all dependencies and tooling

**Tasks**:
1. Initialize Vite + React + TypeScript project
2. Install and configure TailwindCSS
3. Set up project structure (directories)
4. Configure TypeScript strict mode
5. Add testing framework (Vitest + Testing Library)
6. Create base configuration files

**Files Created**:
- `package.json`
- `vite.config.ts`
- `tailwind.config.js`
- `tsconfig.json`
- `vitest.config.ts`
- `index.html`
- `src/main.tsx`
- `src/App.tsx`

**Acceptance Criteria**:
- Dev server runs successfully
- TailwindCSS classes work
- TypeScript compilation passes
- Test runner works

---

### Phase 2: Core Game Logic (Model Layer)
**Goal**: Implement pure game logic independent of UI

**Tasks**:
1. Define TypeScript types and interfaces
2. Implement board generation algorithm
3. Implement mine placement (random, guaranteed safe first click)
4. Implement adjacent mine counting
5. Implement cell reveal logic (flood fill for empty cells)
6. Implement flag toggle logic
7. Implement win/lose condition checking
8. Create game state machine

**Files Created**:
- `src/lib/game-engine/types.ts`
- `src/lib/game-engine/board.ts`
- `src/lib/game-engine/cell.ts`
- `src/lib/game-engine/game.ts`
- `src/lib/utils/validators.ts`

**Key Algorithms**:
- **Mine Placement**: Fisher-Yates shuffle or random coordinate generation
- **Adjacent Count**: 8-directional neighbor scan
- **Flood Fill**: Recursive or queue-based BFS for revealing empty cells
- **Win Condition**: All non-mine cells revealed OR all mines flagged

**Acceptance Criteria**:
- Unit tests for all game logic functions (80%+ coverage)
- Game logic works independently (no React dependencies)
- Immutable state updates (no mutations)

---

### Phase 3: React Integration Layer
**Goal**: Bridge game logic with React components

**Tasks**:
1. Create `useGame` custom hook
2. Implement game state management (useState/useReducer)
3. Implement timer logic (useEffect)
4. Add event handlers (reveal, flag, reset)
5. Expose game state and actions to components

**Files Created**:
- `src/hooks/useGame.ts`
- `src/hooks/useTimer.ts`

**State Management**:
```typescript
interface GameState {
  board: Cell[][]
  status: 'new' | 'playing' | 'won' | 'lost'
  minesRemaining: number
  timeElapsed: number
  difficulty: 'beginner' | 'intermediate' | 'expert'
}
```

**Acceptance Criteria**:
- Hook manages complete game lifecycle
- State updates trigger re-renders correctly
- Timer starts on first click
- Integration tests for hook

---

### Phase 4: UI Components
**Goal**: Build React components for game interface

**Tasks**:
1. Create `Cell` component with visual states
2. Create `Board` component (grid layout)
3. Create `GameHeader` component (timer, counter, reset)
4. Create `DifficultySelector` component
5. Create `Game` container component
6. Style with TailwindCSS (colors, hover states, animations)

**Files Created**:
- `src/components/Game.tsx`
- `src/components/Board.tsx`
- `src/components/Cell.tsx`
- `src/components/GameHeader.tsx`
- `src/components/DifficultySelector.tsx`

**Visual States**:
- **Hidden**: Unrevealed cell (gray, raised)
- **Revealed**: Flat, number or empty
- **Flagged**: Flag icon (red)
- **Mine**: Bomb icon (black)
- **Exploded**: Red mine (when clicked)

**Acceptance Criteria**:
- Responsive grid layout
- Proper click and right-click handling
- Visual feedback for all states
- Accessible (keyboard navigation)

---

### Phase 5: Testing & Polish
**Goal**: Ensure quality and handle edge cases

**Tasks**:
1. Write unit tests for game logic (80%+ coverage)
2. Write integration tests for components
3. Write E2E test for complete game flow (Playwright)
4. Add error boundaries
5. Optimize performance (React.memo if needed)
6. Add animations (cell reveal, win/lose)
7. Mobile responsive design
8. Cross-browser testing

**Testing Coverage**:
- Unit: All game-engine functions
- Integration: useGame hook, component interactions
- E2E: Complete game win/lose scenarios

**Acceptance Criteria**:
- All tests pass
- 80%+ code coverage
- No console errors
- Works on mobile and desktop
- Performance: <16ms render time

---

### Phase 6: Advanced Features (Optional)
**Goal**: Enhance gameplay experience

**Optional Enhancements**:
1. Custom difficulty (user-defined grid size and mine count)
2. High scores / leaderboard (localStorage)
3. Sound effects (reveal, flag, win, lose)
4. Dark mode support
5. Undo functionality
6. Hint system
7. Statistics tracking

---

## Dependencies

**Core**:
- React 18+
- TypeScript 5+
- Vite 5+
- TailwindCSS 3+

**Testing**:
- Vitest
- @testing-library/react
- @testing-library/user-event
- Playwright (E2E)

**Optional**:
- clsx (conditional classes)
- zustand (if complex state management needed)

---

## Risks & Mitigations

### HIGH RISK: First-click Mine Hit
**Problem**: Player clicks mine on first move
**Mitigation**: Implement "guaranteed safe first click" - regenerate board if first click is mine

### MEDIUM RISK: Flood Fill Performance
**Problem**: Large empty areas cause slow reveals
**Mitigation**: Use iterative BFS instead of recursion, debounce reveals

### MEDIUM RISK: Touch Device Interactions
**Problem**: No right-click on mobile for flags
**Mitigation**: Implement long-press for flag, add flag/reveal mode toggle

### LOW RISK: State Synchronization
**Problem**: Timer and board state get out of sync
**Mitigation**: Single source of truth in useGame hook

### LOW RISK: Browser Compatibility
**Problem**: Context menu on right-click
**Mitigation**: `preventDefault()` on contextmenu event

---

## Estimated Complexity: MEDIUM

**Time Breakdown**:
- Phase 1 (Setup): 1 hour
- Phase 2 (Game Logic): 3-4 hours
- Phase 3 (React Integration): 2-3 hours
- Phase 4 (UI Components): 3-4 hours
- Phase 5 (Testing): 3-4 hours
- Phase 6 (Optional): 2-3 hours
- **Total**: 12-19 hours

---

## Implementation Order

1. **Phase 1**: Project setup (mandatory)
2. **Phase 2**: Game logic (TDD approach - write tests first)
3. **Phase 3**: React hooks (bridge layer)
4. **Phase 4**: UI components (visual layer)
5. **Phase 5**: Testing and polish (quality assurance)
6. **Phase 6**: Advanced features (if time permits)

---

## Success Metrics

- All tests pass (80%+ coverage)
- No TypeScript errors
- No console.log statements
- Playable game with all core features
- Responsive on mobile and desktop
- Follows immutability principles
- Clean separation: game logic vs UI

---

## Questions for Clarification

1. **Difficulty Levels**: Start with all three (Beginner/Intermediate/Expert) or just Beginner?
2. **Mobile Priority**: Should mobile experience be prioritized equally with desktop?
3. **Persistence**: Should game state persist on page refresh (localStorage)?
4. **Scoring**: Include timer-based scoring system?
5. **Visual Style**: Prefer classic Minesweeper look or modern flat design?

---

**WAITING FOR CONFIRMATION**:

Ready to proceed with this plan? Please respond with:
- "yes" or "proceed" to start implementation
- "modify: [your changes]" to adjust the plan
- Answers to clarification questions above
