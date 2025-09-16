import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SimulationEngine } from '../../engine/SimulationEngine.js';
import { TimelineType, GeographicalRegion } from '../../models/initialization.js';
import { ActionType, } from '../../models/actions/index.js';
import { v4 as uuidv4 } from 'uuid';
describe('SimulationEngine Integration', () => {
    let engine;
    let initialization;
    beforeEach(() => {
        initialization = {
            timelineType: TimelineType.SANDBOX,
            startingBudget: 10000000,
            regionSize: 1.0,
            enabledRegions: [
                {
                    region: GeographicalRegion.NORTH_AMERICA,
                    size: 1.0,
                    enabled: true,
                },
                {
                    region: GeographicalRegion.EUROPE,
                    size: 0.8,
                    enabled: true,
                },
            ],
            startingRegion: GeographicalRegion.NORTH_AMERICA,
            competitorLandscape: {
                count: 0,
                competitors: [],
            },
            options: {
                tickSpeed: 10, // Fast for testing
                difficultyScaling: 0.5,
                pauseOnEvents: false,
                autoSave: false,
                weights: {
                    demandVolatility: 0.2,
                    powerPriceVolatility: 0.1,
                    researchSpeed: 2.0, // Faster research for testing
                    eventFrequency: 0,
                    competitorAggressiveness: 0,
                    carbonRegulationStrictness: 0.2,
                    supplyChainStability: 0.9,
                },
            },
        };
        engine = new SimulationEngine(initialization);
    });
    afterEach(() => {
        if (engine.getStatus().isRunning) {
            engine.stop();
        }
    });
    describe('Engine Lifecycle', () => {
        it('should initialize with correct state', () => {
            const state = engine.getState();
            const status = engine.getStatus();
            expect(state.player.cash).toBe(10000000);
            expect(state.currentTick).toBe(0);
            expect(state.gameTime).toEqual({ months: 0, years: 0 });
            expect(status.isRunning).toBe(false);
            expect(status.isPaused).toBe(false);
        });
        it('should start and stop correctly', async () => {
            expect(engine.getStatus().isRunning).toBe(false);
            engine.start();
            expect(engine.getStatus().isRunning).toBe(true);
            expect(engine.getStatus().isPaused).toBe(false);
            // Wait for a few ticks
            await new Promise(resolve => setTimeout(resolve, 50));
            engine.stop();
            expect(engine.getStatus().isRunning).toBe(false);
            expect(engine.getState().currentTick).toBeGreaterThan(0);
        });
        it('should pause and resume correctly', async () => {
            engine.start();
            // Run for a bit
            await new Promise(resolve => setTimeout(resolve, 30));
            const tickBeforePause = engine.getState().currentTick;
            engine.pause();
            expect(engine.getStatus().isPaused).toBe(true);
            expect(engine.getStatus().isRunning).toBe(true);
            // Wait while paused
            await new Promise(resolve => setTimeout(resolve, 30));
            expect(engine.getState().currentTick).toBe(tickBeforePause);
            engine.resume();
            expect(engine.getStatus().isPaused).toBe(false);
            // Should continue running
            await new Promise(resolve => setTimeout(resolve, 30));
            expect(engine.getState().currentTick).toBeGreaterThan(tickBeforePause);
            engine.stop();
        });
        it('should handle tick callbacks', async () => {
            const tickResults = [];
            engine.onTick((result) => {
                tickResults.push(result);
            });
            engine.start();
            await new Promise(resolve => setTimeout(resolve, 50));
            engine.stop();
            expect(tickResults.length).toBeGreaterThan(0);
            tickResults.forEach(result => {
                expect(result).toHaveProperty('tick');
                expect(result).toHaveProperty('gameTime');
                expect(result).toHaveProperty('financials');
                expect(result).toHaveProperty('events');
            });
        });
    });
    describe('Action Processing Integration', () => {
        it('should process build datacenter action end-to-end', async () => {
            const buildAction = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build Datacenter',
                description: 'Build DC in North America',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'Test DC',
                tier: 3,
                requirements: {
                    cash: 2000000,
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 2000000,
                    ongoingCost: 60000,
                    capacityAdded: {
                        racks: 100,
                        power: 1000,
                        cooling: 1000,
                    },
                },
                duration: 10, // Short for testing
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            const result = engine.queueAction(buildAction);
            expect(result.success).toBe(true);
            const initialCash = engine.getState().player.cash;
            // Start simulation
            engine.start();
            // Wait for construction to complete
            await new Promise(resolve => setTimeout(resolve, 150));
            engine.stop();
            const finalState = engine.getState();
            // Check datacenter was built
            expect(finalState.datacenters.length).toBe(1);
            expect(finalState.datacenters[0].name).toBe('Test DC');
            expect(finalState.datacenters[0].region).toBe(GeographicalRegion.NORTH_AMERICA);
            // Check cash was deducted
            expect(finalState.player.cash).toBeLessThan(initialCash);
        });
        it('should handle sequential actions correctly', async () => {
            // Queue pricing action
            const pricingAction = {
                id: uuidv4(),
                type: ActionType.SET_REGIONAL_PRICING,
                category: 'operations',
                status: 'queued',
                displayName: 'Set Pricing',
                description: 'Update NA pricing',
                region: GeographicalRegion.NORTH_AMERICA,
                pricing: {
                    vcpuPrice: 15,
                    gpuPrice: 150,
                    storagePrice: 0.15,
                },
                requirements: {},
                effects: {
                    marketShareImpact: 0,
                    demandImpact: 0,
                },
                duration: 0,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(pricingAction);
            // Queue build action
            const buildAction = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build Datacenter',
                description: 'Build DC',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'DC-001',
                tier: 3,
                requirements: {
                    cash: 2000000,
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 2000000,
                    ongoingCost: 60000,
                    capacityAdded: {
                        racks: 100,
                        power: 1000,
                        cooling: 1000,
                    },
                },
                duration: 10,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(buildAction);
            engine.start();
            // Wait for both actions to process
            await new Promise(resolve => setTimeout(resolve, 200));
            engine.stop();
            const state = engine.getState();
            // Check pricing was applied
            const market = state.regionalMarkets.find(m => m.region === GeographicalRegion.NORTH_AMERICA);
            expect(market?.pricing.vcpu).toBe(15);
            // Check datacenter was built
            expect(state.datacenters.length).toBe(1);
        });
        it('should handle concurrent actions in different regions', async () => {
            // Build in North America
            const buildNA = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build DC NA',
                description: 'Build in NA',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'DC-NA',
                tier: 3,
                requirements: {
                    cash: 2000000,
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 2000000,
                    ongoingCost: 60000,
                    capacityAdded: {
                        racks: 100,
                        power: 1000,
                        cooling: 1000,
                    },
                },
                duration: 10,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            // Build in Europe
            const buildEU = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build DC EU',
                description: 'Build in EU',
                region: GeographicalRegion.EUROPE,
                name: 'DC-EU',
                tier: 3,
                requirements: {
                    cash: 2500000,
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 2500000,
                    ongoingCost: 70000,
                    capacityAdded: {
                        racks: 100,
                        power: 1000,
                        cooling: 1000,
                    },
                },
                duration: 10,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(buildNA);
            engine.queueAction(buildEU);
            engine.start();
            await new Promise(resolve => setTimeout(resolve, 200));
            engine.stop();
            const state = engine.getState();
            // Both datacenters should be built
            expect(state.datacenters.length).toBe(2);
            const naDC = state.datacenters.find(dc => dc.region === GeographicalRegion.NORTH_AMERICA);
            const euDC = state.datacenters.find(dc => dc.region === GeographicalRegion.EUROPE);
            expect(naDC).toBeDefined();
            expect(euDC).toBeDefined();
            expect(naDC?.name).toBe('DC-NA');
            expect(euDC?.name).toBe('DC-EU');
        });
    });
    describe('Financial Integration', () => {
        it('should generate revenue from deployed infrastructure', async () => {
            // First build a datacenter
            const buildAction = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build Datacenter',
                description: 'Build DC',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'Revenue DC',
                tier: 3,
                requirements: {
                    cash: 2000000,
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 2000000,
                    ongoingCost: 60000,
                    capacityAdded: {
                        racks: 100,
                        power: 1000,
                        cooling: 1000,
                    },
                },
                duration: 5,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(buildAction);
            // Start and wait for datacenter to be built
            engine.start();
            await new Promise(resolve => setTimeout(resolve, 100));
            // Now deploy racks
            const deployAction = {
                id: uuidv4(),
                type: ActionType.DEPLOY_RACKS,
                category: 'operations',
                status: 'queued',
                displayName: 'Deploy Racks',
                description: 'Deploy racks',
                datacenterId: engine.getState().datacenters[0]?.id || '',
                quantity: 10,
                config: {
                    vcpu: 24,
                    gpu: 2,
                    storage: 60,
                    memory: 128,
                    networkBandwidth: 10,
                },
                requirements: {
                    cash: 50000,
                    datacenterSpace: 10,
                    power: 20,
                    cooling: 20,
                },
                effects: {
                    immediateCost: 50000,
                    ongoingCost: 500,
                    capacityAdded: {
                        vcpu: 240,
                        gpu: 20,
                        storage: 600,
                    },
                },
                duration: 3,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(deployAction);
            // Wait for racks to deploy
            await new Promise(resolve => setTimeout(resolve, 100));
            // Set pricing
            const pricingAction = {
                id: uuidv4(),
                type: ActionType.SET_REGIONAL_PRICING,
                category: 'operations',
                status: 'queued',
                displayName: 'Set Pricing',
                description: 'Set pricing',
                region: GeographicalRegion.NORTH_AMERICA,
                pricing: {
                    vcpuPrice: 15,
                    gpuPrice: 150,
                    storagePrice: 0.15,
                },
                requirements: {},
                effects: {
                    marketShareImpact: 0,
                    demandImpact: 0,
                },
                duration: 0,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(pricingAction);
            // Record financials
            const financialResults = [];
            let lastMonth = -1;
            engine.onTick((result) => {
                if (result.gameTime.months !== lastMonth) {
                    lastMonth = result.gameTime.months;
                    financialResults.push(result.financials);
                }
            });
            // Run for enough time to see revenue generation
            await new Promise(resolve => setTimeout(resolve, 500));
            engine.stop();
            // Should have generated some revenue
            const lastFinancials = financialResults[financialResults.length - 1];
            expect(lastFinancials).toBeDefined();
            expect(lastFinancials.totalRevenue).toBeGreaterThan(0);
        });
        it('should track costs correctly', async () => {
            let monthlyReports = [];
            let lastMonth = -1;
            engine.onTick((result) => {
                if (result.gameTime.months !== lastMonth) {
                    lastMonth = result.gameTime.months;
                    monthlyReports.push({
                        months: result.gameTime.months,
                        financials: result.financials,
                    });
                }
            });
            // Build expensive infrastructure
            const buildAction = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build Datacenter',
                description: 'Build DC',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'Expensive DC',
                tier: 4,
                requirements: {
                    cash: 3000000,
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 3000000,
                    ongoingCost: 100000,
                    capacityAdded: {
                        racks: 150,
                        power: 1500,
                        cooling: 1500,
                    },
                },
                duration: 5,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(buildAction);
            engine.start();
            // Run for multiple months
            await new Promise(resolve => setTimeout(resolve, 1000));
            engine.stop();
            // Check that costs are tracked
            expect(monthlyReports.length).toBeGreaterThan(0);
            // After datacenter is built, opex should increase
            const laterReports = monthlyReports.slice(-2);
            if (laterReports.length >= 2) {
                expect(laterReports[1].financials.totalOpex).toBeGreaterThan(0);
            }
        });
    });
    describe('Market Simulation Integration', () => {
        it('should simulate market demand changes', async () => {
            const marketSnapshots = [];
            // Capture initial state
            const initialState = engine.getState();
            marketSnapshots.push({
                tick: 0,
                markets: JSON.parse(JSON.stringify(initialState.regionalMarkets)),
            });
            engine.onTick((result) => {
                // Capture every 30 ticks (one month)
                if (result.tick % 30 === 0 && result.tick > 0) { // Every month
                    const state = engine.getState();
                    marketSnapshots.push({
                        tick: result.tick,
                        markets: JSON.parse(JSON.stringify(state.regionalMarkets)),
                    });
                }
            });
            engine.start();
            // Run for several months
            await new Promise(resolve => setTimeout(resolve, 500));
            engine.stop();
            expect(marketSnapshots.length).toBeGreaterThan(1);
            // Market demand should change over time
            const firstSnapshot = marketSnapshots[0];
            const lastSnapshot = marketSnapshots[marketSnapshots.length - 1];
            const firstNAMarket = firstSnapshot.markets.find((m) => m.region === GeographicalRegion.NORTH_AMERICA);
            const lastNAMarket = lastSnapshot.markets.find((m) => m.region === GeographicalRegion.NORTH_AMERICA);
            // Demand should have changed (grown with some volatility)
            expect(lastNAMarket.demand.vcpu).not.toBe(firstNAMarket.demand.vcpu);
        });
    });
    describe('Game Over Conditions', () => {
        it('should detect bankruptcy', async () => {
            // Modify initial state to have very low cash
            engine = new SimulationEngine({
                ...initialization,
                startingBudget: 100, // Very low budget
            });
            let gameOverDetected = false;
            let gameOverReason = '';
            engine.onTick((result) => {
                if (result.gameOver) {
                    gameOverDetected = true;
                    gameOverReason = result.gameOverReason || '';
                }
            });
            // Build expensive datacenter that will bankrupt the player
            const expensiveAction = {
                id: uuidv4(),
                type: ActionType.BUILD_DATACENTER,
                category: 'infrastructure',
                status: 'queued',
                displayName: 'Build Datacenter',
                description: 'Expensive DC',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'Bankruptcy DC',
                tier: 4,
                requirements: {
                    cash: 50, // Can afford initial
                    researchCompleted: [],
                    regionPresence: false,
                },
                effects: {
                    immediateCost: 50,
                    ongoingCost: 1000, // High ongoing cost
                    capacityAdded: {
                        racks: 10,
                        power: 100,
                        cooling: 100,
                    },
                },
                duration: 2,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(expensiveAction);
            engine.start();
            // Run until bankruptcy
            await new Promise(resolve => setTimeout(resolve, 1000));
            engine.stop();
            expect(gameOverDetected).toBe(true);
            expect(gameOverReason.toLowerCase()).toContain('bankrupt');
        });
    });
    describe('Save and Load', () => {
        it('should save and restore game state', () => {
            // Set up initial state
            const pricingAction = {
                id: uuidv4(),
                type: ActionType.SET_REGIONAL_PRICING,
                category: 'operations',
                status: 'queued',
                displayName: 'Set Pricing',
                description: 'Set pricing',
                region: GeographicalRegion.NORTH_AMERICA,
                pricing: {
                    vcpuPrice: 25,
                    gpuPrice: 250,
                    storagePrice: 0.25,
                },
                requirements: {},
                effects: {
                    marketShareImpact: 0,
                    demandImpact: 0,
                },
                duration: 0,
                progress: 0,
                startedAt: null,
                completedAt: null,
            };
            engine.queueAction(pricingAction);
            // Run for a bit
            engine.singleTick();
            engine.singleTick();
            // Save state
            const savedState = engine.saveGame();
            expect(savedState).toBeDefined();
            expect(savedState.gameState).toBeDefined();
            expect(savedState.metadata).toBeDefined();
            expect(savedState.metadata.version).toBeDefined();
            expect(savedState.metadata.timestamp).toBeDefined();
            // Create new engine and load state
            const newEngine = new SimulationEngine(initialization);
            const loadResult = newEngine.loadGame(savedState);
            expect(loadResult).toBe(true);
            // Verify state was restored
            const restoredState = newEngine.getState();
            expect(restoredState.currentTick).toBe(2);
            const market = restoredState.regionalMarkets.find(m => m.region === GeographicalRegion.NORTH_AMERICA);
            expect(market?.pricing.vcpu).toBe(25);
        });
    });
});
//# sourceMappingURL=SimulationEngine.test.js.map