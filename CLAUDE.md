# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cloud Service Provider (CSP) Simulation Game - A strategic business simulation where players manage a cloud infrastructure company. The game simulates datacenter operations, regional markets, research investments, and competition.

## Architecture

### Core Components

- **Backend Core** (`/core/`): TypeScript game engine with state management, market simulation, and business logic
  - `/models/`: Game state definitions (Company, DataCenter, Market, Research)
  - `/engine/`: Simulation processors (EventSystem, MarketSimulator, RevenueCalculator)
  - `/models/actions/`: Action definitions for player operations

- **API Server** (`/api/`): Express.js + Socket.io real-time game server
  - Manages game sessions and multiplayer sync
  - WebSocket-based for real-time updates

- **Frontend** (`/site/site/`): React 18 + TypeScript UI
  - State: Zustand for game state, TanStack Query for server sync
  - UI: Radix UI primitives + Tailwind CSS
  - Data viz: Recharts for graphs, TanStack Table for grids

## Development Commands

### Backend Core
```bash
npm test          # Run full game simulation test
npm test:quick    # Quick simulation test  
npm run build     # Compile TypeScript
npm run dev       # Watch mode with auto-reload
```

### API Server
```bash
cd api
npm run dev       # Start development server with hot reload
npm run build     # Build for production
npm start         # Run production server
```

### Frontend
```bash
cd site/site
npm run dev       # Start Vite dev server (port 5173)
npm run build     # Production build
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

## Key Game Concepts

### Game State Structure
- **Company**: Player's company with financials, reputation, carbon footprint
- **DataCenter**: Physical infrastructure with racks, cooling, power management
- **RegionalMarket**: Demand patterns, pricing, competition per region
- **Research**: Tech tree with tracks (Compute, Storage, Cooling, etc.)
- **Actions**: Player commands (BuildDatacenter, DeployRacks, SetPricing, etc.)

### Simulation Loop
1. Actions are queued and validated
2. StateManager processes actions each tick
3. MarketSimulator updates demand/pricing
4. RevenueCalculator computes income
5. EventSystem triggers market/operational events
6. Frontend polls for updates via Socket.io

## Testing Strategy

- Backend: `test.ts` runs full simulation scenarios
- Use `quick` mode for rapid iteration, `full` for comprehensive testing
- Frontend: Component testing with React Testing Library (when implemented)

## Current Development Focus

The project is in early development (MVP stage):
- Core simulation engine is functional
- Basic API server implemented
- Frontend architecture defined but UI components in progress
- No competitors implemented yet (competitorLandscape.count = 0)

## Important Files

- `/test.ts`: Main simulation test harness
- `/core/models/gamestate/index.ts`: Central game state definition
- `/core/engine/SimulationEngine.ts`: Main game loop
- `/api/server.ts`: API server entry point
- `/site/site/src/App.tsx`: Frontend root component
- `/site/FRONTEND_ARCHITECTURE.md`: Detailed UI component planning