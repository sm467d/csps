# CSP Simulation Test Suite

## Overview

Comprehensive testing framework for the Cloud Service Provider simulation game engine using Vitest.

## Test Structure

```
core/tests/
├── unit/               # Unit tests for individual components
│   ├── engine/         # Engine component tests
│   ├── models/         # Data model tests  
│   └── actions/        # Action handler tests
├── integration/        # Integration tests
├── fixtures/           # Test data and mocks
├── utils/              # Test utilities
└── test.ts            # Original simulation test
```

## Running Tests

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch

# Run original simulation test
npm run test:sim        # Full simulation
npm run test:sim:quick  # Quick simulation
```

## Test Coverage

### ✅ Completed Tests

#### Unit Tests
- **StateManager** (`unit/engine/StateManager.test.ts`)
  - State access and cloning
  - Financial operations
  - Action management
  - Infrastructure management
  - Time progression
  - Research tracking

- **ActionProcessor** (`unit/engine/ActionProcessor.test.ts`)
  - Action validation (cash, research, datacenter requirements)
  - Action processing (immediate, long-running, concurrent)
  - Action execution for all types
  - Error handling

- **RevenueCalculator** (`unit/engine/RevenueCalculator.test.ts`)
  - Revenue calculation based on capacity and demand
  - Multi-region revenue aggregation
  - Cost calculation including operational and carbon tax
  - Profit and margin calculations
  - Service-level revenue breakdown

#### Integration Tests
- **SimulationEngine** (`integration/SimulationEngine.test.ts`)
  - Engine lifecycle (start, stop, pause, resume)
  - End-to-end action processing
  - Financial system integration
  - Market simulation
  - Game over conditions
  - Save/load functionality

### 🚧 Implementation Notes

Some tests are currently failing due to missing method implementations in the core engine classes. The test suite expects the following methods that need to be implemented:

#### StateManager Missing Methods
- `getPlayer()` - Get player state
- `getRegionalMarket(region)` - Get specific regional market
- `updateState(callback)` - Batch state updates
- `canAfford(amount)` - Check affordability
- `spendCash(amount)` - Deduct cash with validation
- `addCash(amount)` - Add cash to player
- `updateActionProgress(id, progress)` - Update action progress
- `removeAction(id)` - Remove completed action
- `getActionsByStatus(status)` - Filter actions by status
- `updateDatacenterStatus(id, status)` - Update datacenter status
- `getDatacenter(id)` - Get datacenter by ID
- `getDatacentersByRegion(region)` - Get regional datacenters
- `isResearchCompleted(nodes)` - Check research completion
- `hasRegionalPresence(region)` - Check if player has operational datacenter in region

#### RevenueCalculator Expected Behavior
- Should return object with: `totalRevenue`, `totalOpex`, `totalProfit`, `regionalRevenue`, `regionalOpex`, `serviceBreakdown`, `margins`
- Handle NaN cases when no capacity exists
- Calculate based on market pricing structure

## Test Fixtures

### Game State (`fixtures/gameState.fixture.ts`)
- `createMockGameState()` - Complete game state
- `createMockCompany()` - Player company
- `createMockDatacenter()` - Datacenter with racks
- `createMockResearchState()` - Research progress

### Actions (`fixtures/actions.fixture.ts`)
- `createMockBuildDatacenterAction()`
- `createMockDeployRacksAction()`
- `createMockSetPricingAction()`
- `createMockBudgetAllocationAction()`
- `createMockStartResearchAction()`

## Next Steps

1. **Implement missing methods** in core engine classes to match test expectations
2. **Add MarketSimulator tests** for market dynamics
3. **Add EventSystem tests** for game events
4. **Add ResearchProcessor tests** for tech tree progression
5. **Add model validation tests** for data integrity
6. **Set up CI/CD** with test automation
7. **Add performance benchmarks** for simulation speed

## Configuration

Tests are configured via `vitest.config.ts` with:
- Node environment
- Global test functions
- 10 second timeout
- Path aliases for cleaner imports
- Coverage reporting with v8

## Contributing

When adding new tests:
1. Place unit tests in appropriate subdirectory under `unit/`
2. Use fixtures for mock data
3. Follow existing naming conventions
4. Ensure tests are independent and deterministic
5. Add integration tests for cross-component interactions