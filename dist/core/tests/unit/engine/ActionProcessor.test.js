import { describe, it, expect, beforeEach } from 'vitest';
import { ActionProcessor } from '../../../engine/ActionProcessor.js';
import { StateManager } from '../../../engine/StateManager.js';
import { ActionStatus } from '../../../models/actions/index.js';
import { GeographicalRegion } from '../../../models/initialization.js';
import { createMockGameState, createMockDatacenter } from '../../fixtures/gameState.fixture.js';
import { createMockBuildDatacenterAction, createMockDeployRacksAction, createMockSetPricingAction, createMockBudgetAllocationAction, createMockStartResearchAction, } from '../../fixtures/actions.fixture.js';
describe('ActionProcessor', () => {
    let actionProcessor;
    let stateManager;
    beforeEach(() => {
        const initialState = createMockGameState();
        stateManager = new StateManager(initialState);
        actionProcessor = new ActionProcessor(stateManager);
    });
    describe('Action Validation', () => {
        it('should validate cash requirements', () => {
            stateManager.updateState(state => {
                state.player.cash = 100000;
            });
            const expensiveAction = createMockBuildDatacenterAction({
                requirements: { cash: 200000, researchCompleted: [], regionPresence: false }
            });
            const affordableAction = createMockBuildDatacenterAction({
                requirements: { cash: 50000, researchCompleted: [], regionPresence: false }
            });
            const result1 = actionProcessor.queueAction(expensiveAction);
            expect(result1.success).toBe(false);
            expect(result1.error).toContain('Insufficient funds');
            const result2 = actionProcessor.queueAction(affordableAction);
            expect(result2.success).toBe(true);
        });
        it('should validate research requirements', () => {
            const action = createMockStartResearchAction({
                requirements: {
                    cash: 100,
                    researchCompleted: ['COMPUTE_EFFICIENCY_1', 'STORAGE_EFFICIENCY_1']
                }
            });
            stateManager.updateState(state => {
                state.player.cash = 10000;
            });
            const result1 = actionProcessor.queueAction(action);
            expect(result1.success).toBe(false);
            expect(result1.error).toContain('research requirements');
            stateManager.updateState(state => {
                if (!state.research) {
                    state.research = { completedNodes: new Set() };
                }
                if (!(state.research.completedNodes instanceof Set)) {
                    state.research.completedNodes = new Set();
                }
                state.research.completedNodes.add('COMPUTE_EFFICIENCY_1');
                state.research.completedNodes.add('STORAGE_EFFICIENCY_1');
            });
            const result2 = actionProcessor.queueAction(action);
            expect(result2.success).toBe(true);
        });
        it('should validate datacenter requirements for rack deployment', () => {
            const deployAction = createMockDeployRacksAction({
                datacenterId: 'dc-001',
                quantity: 10,
                requirements: {
                    cash: 50000,
                    datacenterSpace: 10,
                    power: 20,
                    cooling: 20,
                }
            });
            stateManager.updateState(state => {
                state.player.cash = 100000;
            });
            // No datacenter exists
            const result1 = actionProcessor.queueAction(deployAction);
            expect(result1.success).toBe(false);
            expect(result1.error).toContain('Datacenter not found');
            // Add datacenter with insufficient space
            const dc = createMockDatacenter({
                id: 'dc-001',
                status: 'operational',
                capacity: {
                    racks: { total: 100, available: 5 },
                    power: { total: 1000, available: 1000 },
                    cooling: { total: 1000, available: 1000 },
                    network: { total: 10000, available: 10000 },
                }
            });
            stateManager.addDatacenter(dc);
            const result2 = actionProcessor.queueAction(deployAction);
            expect(result2.success).toBe(false);
            expect(result2.error).toContain('Insufficient rack space');
            // Update datacenter with sufficient space
            stateManager.updateState(state => {
                const datacenter = state.datacenters.find(d => d.id === 'dc-001');
                if (datacenter) {
                    datacenter.capacity.racks.available = 20;
                }
            });
            const result3 = actionProcessor.queueAction(deployAction);
            expect(result3.success).toBe(true);
        });
        it('should validate regional presence requirements', () => {
            const enterRegionAction = createMockBuildDatacenterAction({
                region: GeographicalRegion.EUROPE,
                requirements: {
                    cash: 100000,
                    researchCompleted: [],
                    regionPresence: true,
                }
            });
            stateManager.updateState(state => {
                state.player.cash = 10000000;
            });
            const result1 = actionProcessor.queueAction(enterRegionAction);
            expect(result1.success).toBe(false);
            expect(result1.error).toContain('regional presence');
            // Add operational datacenter in region
            const dc = createMockDatacenter({
                id: 'dc-eu-001',
                region: GeographicalRegion.EUROPE,
                status: 'operational',
            });
            stateManager.addDatacenter(dc);
            const result2 = actionProcessor.queueAction(enterRegionAction);
            expect(result2.success).toBe(true);
        });
    });
    describe('Action Processing', () => {
        it('should process immediate actions instantly', () => {
            const pricingAction = createMockSetPricingAction({
                duration: 0,
            });
            stateManager.updateState(state => {
                state.pendingActions.push(pricingAction);
            });
            actionProcessor.processActions(1);
            const actions = stateManager.getState().pendingActions;
            expect(actions).toHaveLength(0); // Action completed and removed
        });
        it('should track progress for long-running actions', () => {
            const buildAction = createMockBuildDatacenterAction({
                id: 'build-001',
                status: ActionStatus.IN_PROGRESS,
                duration: 60,
                progress: 0,
                startedAt: 0,
            });
            stateManager.updateState(state => {
                state.pendingActions.push(buildAction);
                state.currentTick = 0;
            });
            // Process 10 ticks
            for (let tick = 1; tick <= 10; tick++) {
                stateManager.updateState(state => {
                    state.currentTick = tick;
                });
                actionProcessor.processActions(tick);
            }
            const action = stateManager.getState().pendingActions[0];
            expect(action.progress).toBeCloseTo(16.67, 1); // 10/60 * 100
            // Process to completion
            for (let tick = 11; tick <= 60; tick++) {
                stateManager.updateState(state => {
                    state.currentTick = tick;
                });
                actionProcessor.processActions(tick);
            }
            const finalActions = stateManager.getState().pendingActions;
            expect(finalActions).toHaveLength(0); // Completed and removed
        });
        it('should handle multiple actions concurrently', () => {
            const action1 = createMockSetPricingAction({ id: 'price-1' });
            const action2 = createMockBudgetAllocationAction({ id: 'budget-1' });
            const action3 = createMockBuildDatacenterAction({
                id: 'build-1',
                status: ActionStatus.IN_PROGRESS,
                duration: 10,
                startedAt: 0,
            });
            stateManager.updateState(state => {
                state.pendingActions = [action1, action2, action3];
            });
            actionProcessor.processActions(1);
            const actions = stateManager.getState().pendingActions;
            expect(actions).toHaveLength(1); // Only build action remains
            expect(actions[0].id).toBe('build-1');
        });
        it('should start queued actions when resources become available', () => {
            const action1 = createMockBuildDatacenterAction({
                id: 'build-1',
                status: ActionStatus.QUEUED,
            });
            stateManager.updateState(state => {
                state.player.cash = 10000000;
                state.pendingActions = [action1];
            });
            actionProcessor.processActions(1);
            const action = stateManager.getState().pendingActions[0];
            expect(action.status).toBe(ActionStatus.IN_PROGRESS);
            expect(action.startedAt).toBe(1);
        });
    });
    describe('Action Execution', () => {
        it('should execute BUILD_DATACENTER action correctly', () => {
            const buildAction = createMockBuildDatacenterAction({
                id: 'build-001',
                region: GeographicalRegion.NORTH_AMERICA,
                name: 'Test DC',
                tier: 3,
                requirements: { cash: 2000000 },
            });
            stateManager.updateState(state => {
                state.player.cash = 5000000;
                state.pendingActions = [buildAction];
            });
            // Start the action
            actionProcessor.processActions(1);
            expect(stateManager.getPlayer().cash).toBe(3000000); // Cost deducted
            // Complete the action
            stateManager.updateState(state => {
                state.pendingActions[0].progress = 100;
                state.currentTick = 61;
            });
            actionProcessor.processActions(61);
            const datacenters = stateManager.getState().datacenters;
            expect(datacenters).toHaveLength(1);
            expect(datacenters[0].name).toBe('Test DC');
            expect(datacenters[0].region).toBe(GeographicalRegion.NORTH_AMERICA);
        });
        it('should execute DEPLOY_RACKS action correctly', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                status: 'operational',
                capacity: {
                    racks: { total: 100, available: 100 },
                    power: { total: 1000, available: 1000 },
                    cooling: { total: 1000, available: 1000 },
                    network: { total: 10000, available: 10000 },
                },
            });
            stateManager.addDatacenter(dc);
            const deployAction = createMockDeployRacksAction({
                datacenterId: 'dc-001',
                quantity: 10,
                config: {
                    vcpu: 24,
                    gpu: 2,
                    storage: 60,
                    memory: 128,
                    networkBandwidth: 10,
                },
            });
            stateManager.updateState(state => {
                state.player.cash = 1000000;
            });
            const result = actionProcessor.queueAction(deployAction);
            expect(result.success).toBe(true);
            actionProcessor.processActions(1);
            // Fast forward to completion
            for (let i = 2; i <= 6; i++) {
                actionProcessor.processActions(i);
            }
            const updatedDc = stateManager.getDatacenter('dc-001');
            expect(updatedDc?.deployedRacks).toHaveLength(10);
            expect(updatedDc?.capacity.racks.available).toBe(90);
        });
        it('should execute SET_REGIONAL_PRICING action correctly', () => {
            const pricingAction = createMockSetPricingAction({
                region: GeographicalRegion.NORTH_AMERICA,
                pricing: {
                    vcpuPrice: 20,
                    gpuPrice: 200,
                    storagePrice: 0.2,
                },
            });
            const result = actionProcessor.queueAction(pricingAction);
            expect(result.success).toBe(true);
            actionProcessor.processActions(1);
            const market = stateManager.getRegionalMarket(GeographicalRegion.NORTH_AMERICA);
            expect(market?.pricing.vcpu).toBe(20);
            expect(market?.pricing.gpu).toBe(200);
            expect(market?.pricing.storage).toBe(0.2);
        });
        it('should execute SET_BUDGET_ALLOCATION action correctly', () => {
            const budgetAction = createMockBudgetAllocationAction({
                allocation: {
                    infrastructure: 0.5,
                    operations: 0.2,
                    research: 0.2,
                    marketing: 0.1,
                },
            });
            const result = actionProcessor.queueAction(budgetAction);
            expect(result.success).toBe(true);
            actionProcessor.processActions(1);
            const player = stateManager.getPlayer();
            expect(player.budgetAllocation.infrastructure).toBe(0.5);
            expect(player.budgetAllocation.operations).toBe(0.2);
            expect(player.budgetAllocation.research).toBe(0.2);
            expect(player.budgetAllocation.marketing).toBe(0.1);
        });
    });
    describe('Error Handling', () => {
        it('should handle invalid action types gracefully', () => {
            const invalidAction = createMockBuildDatacenterAction({
                type: 'INVALID_TYPE',
            });
            stateManager.updateState(state => {
                state.pendingActions = [invalidAction];
            });
            expect(() => actionProcessor.processActions(1)).not.toThrow();
        });
        it('should handle datacenter not found during rack deployment', () => {
            const deployAction = createMockDeployRacksAction({
                datacenterId: 'non-existent',
                status: ActionStatus.IN_PROGRESS,
                progress: 100,
                startedAt: 0,
                duration: 5,
            });
            stateManager.updateState(state => {
                state.pendingActions = [deployAction];
                state.currentTick = 5; // Action should complete now
            });
            expect(() => actionProcessor.processActions(5)).not.toThrow();
            // Action should be marked as failed and removed
            const actions = stateManager.getState().pendingActions;
            expect(actions).toHaveLength(0);
        });
    });
});
//# sourceMappingURL=ActionProcessor.test.js.map