# How to Run Minesweeper Game

## Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)

## Installation

Install all project dependencies:

```bash
npm install
```

## Running the Game

### Development Mode

Start the development server with hot module replacement:

```bash
npm run dev
```

The game will be available at `http://localhost:5173` (default Vite port)

### Production Build

Build the optimized production version:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Testing

### Run All Tests

```bash
npm run test
```

### Run Tests with Coverage Report

```bash
npm run test:coverage
```

Generates a coverage report showing test coverage percentage (target: 80%+)

### Run Tests with UI

```bash
npm run test:ui
```

Opens Vitest UI for interactive test running and debugging

## Code Quality

### Lint Check

```bash
npm run lint
```

Runs ESLint to check code quality and style consistency

## Project Structure

```
minesweeper-game/
├── src/
│   ├── components/       # React UI components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility libraries and game logic
│   ├── test/            # Test utilities and setup
│   ├── App.tsx          # Main application component
│   └── main.tsx         # Application entry point
├── public/              # Static assets
└── index.html           # HTML template
```

## Tech Stack

- React 19.2
- TypeScript 5.9
- Vite 7.2
- TailwindCSS 4.1
- Vitest (testing framework)

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Open browser at `http://localhost:5173`
5. Start playing!

## Development Workflow

1. Make code changes
2. Tests run automatically in watch mode
3. Verify changes in browser with hot reload
4. Run `npm run test:coverage` to ensure 80%+ coverage
5. Run `npm run lint` before committing
