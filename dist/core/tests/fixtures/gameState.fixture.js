import { GeographicalRegion } from '../../models/initialization.js';
import { DCStatus } from '../../models/gamestate/datacenter.js';
export function createMockGameState(overrides) {
    const baseState = {
        currentTick: 0,
        gameTime: { months: 0, years: 0 },
        player: createMockCompany(),
        datacenters: [],
        research: createMockResearchState(),
        globalMarket: {
            totalDemand: { vcpu: 10000, gpu: 1000, storage: 50000 },
            totalSupply: { vcpu: 8000, gpu: 800, storage: 40000 },
            averagePricing: { vcpu: 10, gpu: 100, storage: 0.1 },
            growthRate: 0.03,
            volatility: 0.1,
        },
        regionalMarkets: [
            {
                region: GeographicalRegion.NORTH_AMERICA,
                demand: { vcpu: 5000, gpu: 500, storage: 25000 },
                supply: { vcpu: 4000, gpu: 400, storage: 20000 },
                pricing: { vcpu: 12, gpu: 120, storage: 0.12 },
                growthRate: 0.035,
                volatility: 0.12,
                competitorShare: 0.7,
                playerShare: 0,
                seasonalModifier: 1,
                eventModifiers: [],
                regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
            },
        ],
        competitors: [],
        pendingActions: [],
        constructionQueue: [],
        isPaused: false,
    };
    return { ...baseState, ...overrides };
}
export function createMockCompany(overrides) {
    return {
        cash: 10000000,
        reputation: 50,
        financials: {
            revenue: { current: 0, lastMonth: 0, trend: 0 },
            opex: { current: 0, lastMonth: 0, trend: 0 },
            capex: { current: 0, lastMonth: 0, trend: 0 },
            profit: { current: 0, lastMonth: 0, trend: 0 },
            margins: { gross: 0, operating: 0, net: 0 },
        },
        budgetAllocation: {
            infrastructure: 0.4,
            operations: 0.3,
            research: 0.2,
            marketing: 0.1,
        },
        metrics: {
            totalCapacity: { vcpu: 0, gpu: 0, storage: 0 },
            utilization: { vcpu: 0, gpu: 0, storage: 0 },
            slaCompliance: 99.9,
            customerSatisfaction: 75,
            energyEfficiency: 1,
            carbonFootprint: 0,
        },
        ...overrides,
    };
}
export function createMockDatacenter(overrides) {
    return {
        id: 'dc-test-001',
        region: GeographicalRegion.NORTH_AMERICA,
        name: 'Test Datacenter',
        tier: 3,
        status: DCStatus.OPERATIONAL,
        capacity: {
            racks: { total: 100, available: 100 },
            power: { total: 1000, available: 1000 },
            cooling: { total: 1000, available: 1000 },
            network: { total: 10000, available: 10000 },
        },
        utilization: {
            compute: 0,
            storage: 0,
            network: 0,
            overall: 0,
        },
        costs: {
            construction: 2000000,
            land: 500000,
            power: 0.1,
            cooling: 0.05,
            maintenance: 10000,
            staffing: 50000,
        },
        metrics: {
            pue: 1.5,
            uptime: 99.99,
            temperature: 20,
            humidity: 45,
        },
        deployedRacks: [],
        constructionStartTick: 0,
        constructionCompleteTick: 60,
        ...overrides,
    };
}
export function createMockResearchState() {
    return {
        completedNodes: new Set(),
        inProgress: [],
        availableNodes: new Set([
            'COMPUTE_EFFICIENCY_1',
            'STORAGE_EFFICIENCY_1',
            'COOLING_EFFICIENCY_1',
        ]),
        researchPoints: {
            compute: 0,
            storage: 0,
            cooling: 0,
            reliability: 0,
            security: 0,
            automation: 0,
        },
        monthlyBudget: 0,
        totalSpent: 0,
    };
}
//# sourceMappingURL=gameState.fixture.js.map