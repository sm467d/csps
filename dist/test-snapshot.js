#!/usr/bin/env tsx
import { SimulationEngine } from './core/engine/SimulationEngine.js';
import { TimelineType, GeographicalRegion } from './core/models/initialization.js';
import { ActionType, ActionCategory, ActionStatus } from './core/models/actions/index.js';
import { v4 as uuidv4 } from 'uuid';
console.log('🎮 GAME STATE SNAPSHOT FOR UI DEVELOPMENT\n');
console.log('='.repeat(60));
// Initialize game with standard config
const config = {
    timelineType: TimelineType.SANDBOX,
    startingBudget: 10000000,
    regionSize: 1.0,
    enabledRegions: [
        { region: GeographicalRegion.NORTH_AMERICA, size: 1.0, enabled: true },
        { region: GeographicalRegion.EUROPE, size: 0.8, enabled: true },
        { region: GeographicalRegion.ASIA_PACIFIC, size: 1.2, enabled: true }
    ],
    startingRegion: GeographicalRegion.NORTH_AMERICA,
    competitorLandscape: { count: 3, competitors: [] },
    options: {
        tickSpeed: 1,
        difficultyScaling: 0.5,
        pauseOnEvents: false,
        autoSave: false,
        weights: {
            demandVolatility: 0.3,
            powerPriceVolatility: 0.2,
            researchSpeed: 1.0,
            eventFrequency: 0.4,
            competitorAggressiveness: 0.5,
            carbonRegulationStrictness: 0.3,
            supplyChainStability: 0.7
        }
    }
};
const engine = new SimulationEngine(config);
// Simulate 3 months of gameplay with basic actions
console.log('\n📅 SIMULATING 3 MONTHS OF GAMEPLAY...\n');
// Month 1: Build initial datacenter
engine.queueAction({
    id: uuidv4(),
    type: ActionType.BUILD_DATACENTER,
    category: ActionCategory.CONSTRUCTION,
    status: ActionStatus.QUEUED,
    displayName: 'Build DC in NA',
    description: 'Initial datacenter',
    name: 'DC-NA-001',
    region: GeographicalRegion.NORTH_AMERICA,
    tier: 3,
    requirements: { cash: 500000 },
    effects: { immediateCost: 500000 },
    duration: 5,
    progress: 0,
    queuedAt: 0
});
// Run 30 ticks (1 month)
for (let i = 0; i < 30; i++) {
    engine.singleTick();
}
// Month 2: Deploy racks
const state1 = engine.getState();
const dc = state1.datacenters[0];
if (dc) {
    // Deploy CPU racks
    for (let i = 0; i < 5; i++) {
        engine.queueAction({
            id: uuidv4(),
            type: ActionType.DEPLOY_RACKS,
            category: ActionCategory.IMMEDIATE,
            status: ActionStatus.QUEUED,
            displayName: 'Deploy CPU Rack',
            description: 'Deploy compute capacity',
            datacenterId: dc.id,
            quantity: 1,
            rackType: 'cpu',
            requirements: { cash: 24000 },
            effects: { immediateCost: 24000 },
            duration: 2,
            progress: 0,
            queuedAt: 30
        });
    }
    // Deploy GPU racks
    for (let i = 0; i < 2; i++) {
        engine.queueAction({
            id: uuidv4(),
            type: ActionType.DEPLOY_RACKS,
            category: ActionCategory.IMMEDIATE,
            status: ActionStatus.QUEUED,
            displayName: 'Deploy GPU Rack',
            description: 'Deploy GPU capacity',
            datacenterId: dc.id,
            quantity: 1,
            rackType: 'gpu',
            requirements: { cash: 20000 },
            effects: { immediateCost: 20000 },
            duration: 2,
            progress: 0,
            queuedAt: 30
        });
    }
}
// Run another 30 ticks
for (let i = 0; i < 30; i++) {
    engine.singleTick();
}
// Month 3: Set pricing and research
engine.queueAction({
    id: uuidv4(),
    type: ActionType.SET_REGIONAL_PRICING,
    category: ActionCategory.IMMEDIATE,
    status: ActionStatus.QUEUED,
    displayName: 'Set Pricing',
    description: 'Competitive pricing',
    region: GeographicalRegion.NORTH_AMERICA,
    pricing: { vcpuPrice: 20, gpuPrice: 200, storagePrice: 0.2 },
    requirements: {},
    effects: {},
    duration: 0,
    progress: 0,
    queuedAt: 60
});
// Run final 30 ticks
for (let i = 0; i < 30; i++) {
    engine.singleTick();
}
// Get final state
const finalState = engine.getState();
const lastTick = engine.getLastTickResult();
// Print comprehensive state snapshot
console.log('\n📊 FINAL GAME STATE (Month 3)\n');
console.log('='.repeat(60));
console.log('\n💰 FINANCIAL STATE:');
console.log(`  Cash: $${finalState.player.cash.toLocaleString()}`);
console.log(`  Revenue: $${(lastTick?.financials?.totalRevenue || 0).toLocaleString()}/month`);
console.log(`  OpEx: $${(lastTick?.financials?.totalOpex || 0).toLocaleString()}/month`);
console.log(`  CapEx: $${(lastTick?.financials?.totalCapex || 0).toLocaleString()}/month`);
console.log(`  Profit: $${(lastTick?.financials?.totalProfit || 0).toLocaleString()}/month`);
console.log('\n🏢 INFRASTRUCTURE:');
console.log(`  Datacenters: ${finalState.datacenters.length}`);
finalState.datacenters.forEach((dc, i) => {
    console.log(`\n  DC ${i + 1}: ${dc.name}`);
    console.log(`    Status: ${dc.status}`);
    console.log(`    Region: ${dc.region}`);
    console.log(`    Tier: ${dc.tier}`);
    console.log(`    Racks Deployed: ${dc.deployedRacks?.length || 0}`);
    console.log(`    Total Capacity:`);
    console.log(`      vCPU: ${dc.totalCapacity?.vcpu || 0}`);
    console.log(`      GPU: ${dc.totalCapacity?.gpu || 0}`);
    console.log(`      Storage: ${dc.totalCapacity?.storage || 0} TB`);
    console.log(`    Utilization: ${dc.utilizationPercent || 0}%`);
    console.log(`    Power: ${dc.power?.deployedMW || 0} MW`);
    console.log(`    Monthly Cost: $${(dc.monthlyCost || 0).toLocaleString()}`);
});
console.log('\n🌍 REGIONAL MARKETS:');
finalState.regionalMarkets.forEach(market => {
    if (market.region === GeographicalRegion.NORTH_AMERICA ||
        market.region === GeographicalRegion.EUROPE ||
        market.region === GeographicalRegion.ASIA_PACIFIC) {
        console.log(`\n  ${market.region}:`);
        console.log(`    Demand: vCPU=${market.demand?.vcpu || 0}, GPU=${market.demand?.gpu || 0}, Storage=${market.demand?.storage || 0}`);
        console.log(`    Supply: vCPU=${market.supply?.vcpu || 0}, GPU=${market.supply?.gpu || 0}, Storage=${market.supply?.storage || 0}`);
        console.log(`    Power Price: $${market.powerPrice || 0.1}/kWh`);
        console.log(`    Market Share: ${market.playerMarketShare || 0}%`);
        console.log(`    Competitors: ${finalState.competitors?.length || 0}`);
    }
});
console.log('\n🔬 RESEARCH:');
console.log(`  Active Projects: ${finalState.research.activeProjects.length}`);
console.log(`  Available Nodes: ${finalState.research.nodes.filter(n => n.status === 'available').length}`);
console.log(`  Completed: ${finalState.research.nodes.filter(n => n.status === 'completed').length}`);
console.log(`  Monthly Budget: $${(finalState.research.budget || 0).toLocaleString()}`);
console.log('\n📈 COMPANY METRICS:');
console.log(`  Total vCPU: ${finalState.player.metrics?.totalCapacity?.vcpu || 0}`);
console.log(`  Total GPU: ${finalState.player.metrics?.totalCapacity?.gpu || 0}`);
console.log(`  Total Storage: ${finalState.player.metrics?.totalCapacity?.storage || 0} TB`);
console.log(`  Monthly Revenue: $${finalState.player.financials?.revenue?.current?.toLocaleString() || 0}`);
console.log(`  Monthly OpEx: $${finalState.player.financials?.opex?.current?.toLocaleString() || 0}`);
console.log(`  Profit Margin: ${((finalState.player.financials?.profit?.current || 0) / (finalState.player.financials?.revenue?.current || 1) * 100).toFixed(1)}%`);
console.log('\n⚡ ACTIONS QUEUE:');
console.log(`  Pending Actions: ${finalState.pendingActions.length}`);
console.log(`  Completed Actions: 0`); // completedActions field removed
console.log('\n🎮 GAME STATE:');
console.log(`  Current Tick: ${finalState.currentTick}`);
console.log(`  Game Time: Year ${finalState.gameTime.years}, Month ${finalState.gameTime.months}`);
console.log(`  Game Speed: 1x`); // gameSpeed field removed
console.log(`  Paused: ${finalState.isPaused}`);
console.log('\n' + '='.repeat(60));
console.log('\n✅ SNAPSHOT COMPLETE - Ready for UI Development!\n');
// Export state for UI
console.log('📦 EXPORTED STATE STRUCTURE:\n');
console.log(JSON.stringify({
    financial: {
        cash: finalState.player.cash,
        revenue: finalState.player.financials?.revenue?.current || 0,
        opex: finalState.player.financials?.opex?.current || 0,
        profit: finalState.player.financials?.profit?.current || 0
    },
    infrastructure: {
        datacenterCount: finalState.datacenters.length,
        totalCapacity: finalState.company.totalCapacity,
        utilization: finalState.datacenters[0]?.utilizationPercent || 0
    },
    markets: finalState.regionalMarkets.map(m => ({
        region: m.region,
        demand: m.demand,
        supply: m.supply,
        marketShare: m.playerMarketShare
    })),
    research: {
        active: finalState.research.activeProjects.length,
        available: finalState.research.nodes.filter(n => n.status === 'available').length,
        completed: finalState.research.nodes.filter(n => n.status === 'completed').length
    },
    gameTime: finalState.gameTime
}, null, 2));
//# sourceMappingURL=test-snapshot.js.map