import { SimulationEngine } from '../engine/SimulationEngine.js';
import { TimelineType, GeographicalRegion } from '../models/initialization.js';
import { ActionType, ActionCategory } from '../models/actions/index.js';
import { v4 as uuidv4 } from 'uuid';
// Test configuration
const TEST_MODE = process.argv[2] || 'full'; // 'quick' or 'full'
console.log(`🚀 CSP Sim Backend Test (${TEST_MODE} mode)\n`);
// Game initialization
const gameInit = {
    timelineType: TimelineType.SANDBOX,
    startingBudget: 10000000, // $10M
    regionSize: 1.0,
    enabledRegions: [
        {
            region: GeographicalRegion.NORTH_AMERICA,
            size: 1.0,
            enabled: true
        },
        {
            region: GeographicalRegion.EUROPE,
            size: 0.8,
            enabled: true
        }
    ],
    startingRegion: GeographicalRegion.NORTH_AMERICA,
    competitorLandscape: {
        count: 0, // No competitors for MVP
        competitors: []
    },
    options: {
        tickSpeed: TEST_MODE === 'quick' ? 100 : 200, // Faster for testing
        difficultyScaling: 0.5,
        pauseOnEvents: false,
        autoSave: false,
        weights: {
            demandVolatility: 0.3,
            powerPriceVolatility: 0.2,
            researchSpeed: 1.0,
            eventFrequency: TEST_MODE === 'quick' ? 0 : 0.1,
            competitorAggressiveness: 0,
            carbonRegulationStrictness: 0.3,
            supplyChainStability: 0.8
        }
    }
};
// Create and configure engine
const engine = new SimulationEngine(gameInit);
// Track state for logging
let lastMonth = -1;
let tickCount = 0;
engine.onTick((result) => {
    tickCount++;
    const state = engine.getState();
    // Show progress indicators for long-running actions
    if (tickCount % 10 === 0 && TEST_MODE !== 'quick') {
        const inProgressActions = state.pendingActions.filter(a => a.status === 'in_progress');
        if (inProgressActions.length > 0) {
            process.stdout.write('.');
            inProgressActions.forEach(action => {
                if (action.displayName === 'Build Datacenter' && action.progress) {
                    process.stdout.write(` [DC: ${Math.round(action.progress)}%]`);
                }
            });
        }
    }
    if (result.gameTime.months !== lastMonth) {
        lastMonth = result.gameTime.months;
        console.log(`\n📅 Year ${result.gameTime.years}, Month ${result.gameTime.months}`);
        console.log(`💰 Cash: $${engine.getState().player.cash.toLocaleString()}`);
        console.log(`📈 Revenue: $${result.financials.totalRevenue.toLocaleString()}/month`);
        console.log(`📉 OpEx: $${result.financials.totalOpex.toLocaleString()}/month`);
        // Show construction status
        const constructing = state.pendingActions.filter(a => a.type === ActionType.BUILD_DATACENTER && a.status === 'in_progress');
        if (constructing.length > 0) {
            console.log('🚧 Construction in progress:');
            constructing.forEach(c => {
                console.log(`  - ${c.description}: ${Math.round(c.progress || 0)}% complete`);
            });
        }
        if (result.events.length > 0) {
            console.log('📢 Events:');
            result.events.forEach(e => console.log(`  - ${e.title}: ${e.description}`));
        }
    }
    if (result.gameOver) {
        console.log(`\n🎮 GAME OVER: ${result.gameOverReason}`);
        engine.stop();
        process.exit(0);
    }
});
// === SETUP INITIAL ACTIONS ===
console.log('📋 Setting up initial game state...\n');
// 1. Set budget allocation
engine.queueAction({
    id: uuidv4(),
    type: ActionType.SET_BUDGET_ALLOCATION,
    category: ActionCategory.IMMEDIATE,
    playerId: 'player',
    queuedAt: 0,
    duration: 0,
    requirements: {},
    status: 'queued',
    progress: 0,
    displayName: 'Set Budget Allocation',
    description: 'Setting initial budget allocation',
    canCancel: false,
    params: {
        allocation: {
            capex: 50, // 50% for building
            opex: 30, // 30% for operations
            rnd: 20 // 20% for research
        },
        transitionStrategy: 'immediate'
    }
});
// 2. Set regional pricing
engine.queueAction({
    id: uuidv4(),
    type: ActionType.SET_REGIONAL_PRICING,
    category: ActionCategory.IMMEDIATE,
    playerId: 'player',
    queuedAt: 0,
    duration: 0,
    requirements: {},
    status: 'queued',
    progress: 0,
    displayName: 'Set Pricing',
    description: 'Setting North America pricing',
    canCancel: false,
    params: {
        region: GeographicalRegion.NORTH_AMERICA,
        pricing: {
            vcpuPrice: 15, // $15/vCPU/month
            gpuPrice: 150, // $150/GPU/month
            storagePrice: 2, // $2/TB/month
            egressPrice: 0.08 // $0.08/GB
        },
        strategy: 'immediate'
    }
});
// 3. Build first datacenter
const buildDuration = TEST_MODE === 'quick' ? 0 : 60; // Immediate in quick mode
engine.queueAction({
    id: uuidv4(),
    type: ActionType.BUILD_DATACENTER,
    category: ActionCategory.CONSTRUCTION,
    playerId: 'player',
    queuedAt: 0,
    duration: buildDuration,
    requirements: {
        cash: 2000000
    },
    status: 'queued',
    progress: 0,
    displayName: 'Build Datacenter',
    description: 'Building first datacenter in North America',
    canCancel: true,
    cancellationPenalty: 0.3,
    params: {
        name: 'DC-NA-001',
        region: GeographicalRegion.NORTH_AMERICA,
        power: {
            provisionedMW: 10
        },
        cooling: {
            type: 'air',
            capacity: 100
        },
        space: {
            totalTiles: 1000
        },
        redundancy: 'N+1',
        networkTier: 'tier_3',
        automationLevel: 30,
        coloSlots: 0,
        estimatedBuildCost: 2000000,
        estimatedMonthlyCost: 50000,
        estimatedConstructionTime: buildDuration / 30 // Convert ticks to months
    }
});
// 4. Start research (if not quick mode)
if (TEST_MODE !== 'quick') {
    engine.queueAction({
        id: uuidv4(),
        type: ActionType.START_RESEARCH,
        category: ActionCategory.RESEARCH,
        playerId: 'player',
        queuedAt: 0,
        duration: 30,
        requirements: {
            cash: 100000
        },
        status: 'queued',
        progress: 0,
        displayName: 'Start Research',
        description: 'Research improved cooling',
        canCancel: true,
        params: {
            researchNodeId: 'hw-cooling-1',
            monthlyBudget: 50000,
            researchSlots: 1,
            accelerate: false
        }
    });
}
// === START SIMULATION ===
console.log('🎮 Starting simulation...\n');
engine.start();
// === DEPLOY RACKS WHEN DATACENTER IS READY ===
let naRacksDone = false;
let euRacksDone = false;
const checkForDatacenter = setInterval(() => {
    const state = engine.getState();
    if (state.datacenters.length > 0 && !naRacksDone) {
        const dc = state.datacenters[0];
        if (dc.status === 'operational') {
            console.log('\n🏗️ Datacenter operational! Deploying racks...\n');
            engine.queueAction({
                id: uuidv4(),
                type: ActionType.DEPLOY_RACKS,
                category: ActionCategory.IMMEDIATE,
                playerId: 'player',
                queuedAt: engine.getStatus().currentTick,
                duration: 0,
                requirements: {
                    cash: 500000
                },
                status: 'queued',
                progress: 0,
                displayName: 'Deploy Racks',
                description: 'Deploying initial rack configuration',
                canCancel: false,
                params: {
                    datacenterId: dc.id,
                    rackDeployment: {
                        cpuRacks: 10,
                        gpuRacks: 5,
                        storageRacks: 5
                    },
                    strategy: 'immediate'
                }
            });
            naRacksDone = true;
            // In quick mode, build second datacenter immediately
            if (TEST_MODE === 'quick') {
                console.log('Building second datacenter in Europe...\n');
                engine.queueAction({
                    id: uuidv4(),
                    type: ActionType.BUILD_DATACENTER,
                    category: ActionCategory.CONSTRUCTION,
                    playerId: 'player',
                    queuedAt: engine.getStatus().currentTick,
                    duration: 0,
                    requirements: {
                        cash: 1500000
                    },
                    status: 'queued',
                    progress: 0,
                    displayName: 'Build Datacenter',
                    description: 'Building datacenter in Europe',
                    canCancel: false,
                    params: {
                        name: 'DC-EU-001',
                        region: GeographicalRegion.EUROPE,
                        power: {
                            provisionedMW: 8
                        },
                        cooling: {
                            type: 'air',
                            capacity: 80
                        },
                        space: {
                            totalTiles: 800
                        },
                        redundancy: 'N',
                        networkTier: 'tier_2',
                        automationLevel: 40,
                        coloSlots: 5,
                        estimatedBuildCost: 1500000,
                        estimatedMonthlyCost: 40000,
                        estimatedConstructionTime: 0
                    }
                });
                // Don't clear interval yet, need to deploy EU racks
            }
        }
    }
    // Check for second datacenter in quick mode
    if (TEST_MODE === 'quick' && state.datacenters.length > 1 && !euRacksDone) {
        const dc2 = state.datacenters[1];
        if (dc2.status === 'operational') {
            console.log('Deploying racks to European datacenter...\n');
            engine.queueAction({
                id: uuidv4(),
                type: ActionType.DEPLOY_RACKS,
                category: ActionCategory.IMMEDIATE,
                playerId: 'player',
                queuedAt: engine.getStatus().currentTick,
                duration: 0,
                requirements: {
                    cash: 300000
                },
                status: 'queued',
                progress: 0,
                displayName: 'Deploy Racks',
                description: 'Deploying racks to EU datacenter',
                canCancel: false,
                params: {
                    datacenterId: dc2.id,
                    rackDeployment: {
                        cpuRacks: 5,
                        gpuRacks: 2,
                        storageRacks: 3
                    },
                    strategy: 'immediate'
                }
            });
            euRacksDone = true;
            clearInterval(checkForDatacenter);
        }
    }
}, 1000);
// === RUN DURATION ===
const runDuration = TEST_MODE === 'quick' ? 5000 : 30000; // 5s quick, 30s full
setTimeout(() => {
    clearInterval(checkForDatacenter);
    console.log('\n📊 Final Summary:');
    const finalState = engine.getState();
    const financials = engine.getFinancials();
    console.log(`\n💵 Financial Status:`);
    console.log(`  Total Cash: $${finalState.player.cash.toLocaleString()}`);
    console.log(`  Monthly Revenue: $${financials.totalRevenue.toLocaleString()}`);
    console.log(`  Monthly OpEx: $${financials.totalOpex.toLocaleString()}`);
    console.log(`  Monthly Profit: $${financials.netProfit.toLocaleString()}`);
    console.log(`\n🏢 Infrastructure:`);
    console.log(`  Datacenters: ${finalState.datacenters.length}`);
    finalState.datacenters.forEach(dc => {
        console.log(`    - ${dc.name} (${dc.region}): ${dc.deployedRacks.length} racks`);
        console.log(`      Capacity: ${dc.totalCapacity.vcpu} vCPUs, ${dc.totalCapacity.gpu} GPUs, ${dc.totalCapacity.storage}TB`);
        console.log(`      Utilization: ${dc.utilizationPercent}%`);
    });
    console.log(`\n📈 Market Performance:`);
    finalState.regionalMarkets.forEach(market => {
        const regionData = financials.byRegion[market.region];
        if (regionData) {
            console.log(`  ${market.region}:`);
            console.log(`    Market Share: ${regionData.marketShare?.toFixed(2) || 0}%`);
            console.log(`    Revenue: $${regionData.revenue.toLocaleString()}`);
            console.log(`    Demand Captured: ${regionData.capturedDemand.vcpu} vCPUs, ${regionData.capturedDemand.gpu} GPUs`);
        }
    });
    console.log(`\n🔬 Research:`);
    const completedResearch = finalState.research.nodes.filter(n => n.status === 'completed');
    const inProgressResearch = finalState.research.nodes.filter(n => n.status === 'in_progress');
    console.log(`  Completed: ${completedResearch.length} nodes`);
    console.log(`  In Progress: ${inProgressResearch.length} nodes`);
    console.log(`\n✅ Test completed successfully!`);
    engine.stop();
    process.exit(0);
}, runDuration);
// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...');
    engine.stop();
    process.exit(0);
});
//# sourceMappingURL=test.js.map