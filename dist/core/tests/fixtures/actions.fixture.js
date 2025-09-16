import { ActionType, ActionCategory, ActionStatus, } from '../../models/actions/index.js';
import { GeographicalRegion } from '../../models/initialization.js';
import { v4 as uuidv4 } from 'uuid';
export function createMockBuildDatacenterAction(overrides) {
    return {
        id: uuidv4(),
        type: ActionType.BUILD_DATACENTER,
        category: ActionCategory.INFRASTRUCTURE,
        status: ActionStatus.QUEUED,
        displayName: 'Build Datacenter',
        description: 'Build a new datacenter in North America',
        region: GeographicalRegion.NORTH_AMERICA,
        name: 'Test Datacenter',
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
        duration: 60,
        progress: 0,
        startedAt: null,
        completedAt: null,
        ...overrides,
    };
}
export function createMockDeployRacksAction(overrides) {
    return {
        id: uuidv4(),
        type: ActionType.DEPLOY_RACKS,
        category: ActionCategory.OPERATIONS,
        status: ActionStatus.QUEUED,
        displayName: 'Deploy Racks',
        description: 'Deploy 10 racks to datacenter',
        datacenterId: 'dc-test-001',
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
        duration: 5,
        progress: 0,
        startedAt: null,
        completedAt: null,
        ...overrides,
    };
}
export function createMockSetPricingAction(overrides) {
    return {
        id: uuidv4(),
        type: ActionType.SET_REGIONAL_PRICING,
        category: ActionCategory.OPERATIONS,
        status: ActionStatus.QUEUED,
        displayName: 'Set Regional Pricing',
        description: 'Update pricing for North America',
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
        ...overrides,
    };
}
export function createMockBudgetAllocationAction(overrides) {
    return {
        id: uuidv4(),
        type: ActionType.SET_BUDGET_ALLOCATION,
        category: ActionCategory.STRATEGIC,
        status: ActionStatus.QUEUED,
        displayName: 'Set Budget Allocation',
        description: 'Update budget allocation',
        allocation: {
            infrastructure: 0.4,
            operations: 0.3,
            research: 0.2,
            marketing: 0.1,
        },
        requirements: {},
        effects: {},
        duration: 0,
        progress: 0,
        startedAt: null,
        completedAt: null,
        ...overrides,
    };
}
export function createMockStartResearchAction(overrides) {
    return {
        id: uuidv4(),
        type: ActionType.START_RESEARCH,
        category: ActionCategory.STRATEGIC,
        status: ActionStatus.QUEUED,
        displayName: 'Start Research',
        description: 'Research Compute Efficiency Level 1',
        nodeId: 'COMPUTE_EFFICIENCY_1',
        requirements: {
            cash: 100000,
            researchCompleted: [],
        },
        effects: {
            immediateCost: 100000,
            researchPoints: 100,
            bonuses: {
                computeEfficiency: 0.1,
            },
        },
        duration: 90,
        progress: 0,
        startedAt: null,
        completedAt: null,
        ...overrides,
    };
}
//# sourceMappingURL=actions.fixture.js.map