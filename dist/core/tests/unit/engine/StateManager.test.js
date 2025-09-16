import { describe, it, expect, beforeEach } from 'vitest';
import { StateManager } from '../../../engine/StateManager.js';
import { GeographicalRegion } from '../../../models/initialization.js';
import { createMockGameState, createMockDatacenter } from '../../fixtures/gameState.fixture.js';
import { createMockBuildDatacenterAction, createMockDeployRacksAction, } from '../../fixtures/actions.fixture.js';
import { ActionStatus } from '../../../models/actions/index.js';
describe('StateManager', () => {
    let stateManager;
    let initialState;
    beforeEach(() => {
        initialState = createMockGameState();
        stateManager = new StateManager(initialState);
    });
    describe('State Access', () => {
        it('should return a deep clone of the state', () => {
            const state1 = stateManager.getState();
            const state2 = stateManager.getState();
            expect(state1).toEqual(state2);
            expect(state1).not.toBe(state2);
            // Modifying the returned state should not affect the internal state
            state1.player.cash = 999999;
            const state3 = stateManager.getState();
            expect(state3.player.cash).toBe(initialState.player.cash);
        });
        it('should get player state correctly', () => {
            const player = stateManager.getPlayer();
            expect(player).toEqual(initialState.player);
            expect(player).not.toBe(initialState.player);
        });
        it('should get regional market correctly', () => {
            const market = stateManager.getRegionalMarket(GeographicalRegion.NORTH_AMERICA);
            expect(market).toEqual(initialState.regionalMarkets[0]);
            const nullMarket = stateManager.getRegionalMarket(GeographicalRegion.ASIA_PACIFIC);
            expect(nullMarket).toBeNull();
        });
        it('should get datacenter by ID', () => {
            const dc = createMockDatacenter({ id: 'dc-001' });
            stateManager.updateState(state => {
                state.datacenters.push(dc);
            });
            const retrieved = stateManager.getDatacenter('dc-001');
            expect(retrieved).toEqual(dc);
            const notFound = stateManager.getDatacenter('dc-999');
            expect(notFound).toBeNull();
        });
    });
    describe('Financial Operations', () => {
        it('should check affordability correctly', () => {
            stateManager.updateState(state => {
                state.player.cash = 1000;
            });
            expect(stateManager.canAfford(500)).toBe(true);
            expect(stateManager.canAfford(1000)).toBe(true);
            expect(stateManager.canAfford(1001)).toBe(false);
        });
        it('should spend cash correctly', () => {
            stateManager.updateState(state => {
                state.player.cash = 1000;
            });
            const success = stateManager.spendCash(500);
            expect(success).toBe(true);
            expect(stateManager.getPlayer().cash).toBe(500);
            const failure = stateManager.spendCash(600);
            expect(failure).toBe(false);
            expect(stateManager.getPlayer().cash).toBe(500);
        });
        it('should add cash correctly', () => {
            stateManager.updateState(state => {
                state.player.cash = 1000;
            });
            stateManager.addCash(500);
            expect(stateManager.getPlayer().cash).toBe(1500);
        });
    });
    describe('Action Management', () => {
        it('should queue actions correctly', () => {
            const action = createMockBuildDatacenterAction();
            stateManager.queueAction(action);
            const state = stateManager.getState();
            expect(state.pendingActions).toHaveLength(1);
            expect(state.pendingActions[0]).toEqual(action);
            expect(state.pendingActions[0].status).toBe(ActionStatus.QUEUED);
        });
        it('should update action status', () => {
            const action = createMockBuildDatacenterAction();
            stateManager.queueAction(action);
            stateManager.updateActionStatus(action.id, ActionStatus.IN_PROGRESS);
            const updatedAction = stateManager.getState().pendingActions[0];
            expect(updatedAction.status).toBe(ActionStatus.IN_PROGRESS);
        });
        it('should update action progress', () => {
            const action = createMockBuildDatacenterAction();
            stateManager.queueAction(action);
            stateManager.updateActionProgress(action.id, 50);
            const updatedAction = stateManager.getState().pendingActions[0];
            expect(updatedAction.progress).toBe(50);
        });
        it('should remove completed actions', () => {
            const action1 = createMockBuildDatacenterAction({ id: 'action-1' });
            const action2 = createMockDeployRacksAction({ id: 'action-2' });
            stateManager.queueAction(action1);
            stateManager.queueAction(action2);
            expect(stateManager.getState().pendingActions).toHaveLength(2);
            stateManager.removeAction('action-1');
            const state = stateManager.getState();
            expect(state.pendingActions).toHaveLength(1);
            expect(state.pendingActions[0].id).toBe('action-2');
        });
        it('should get actions by status', () => {
            const action1 = createMockBuildDatacenterAction({
                id: 'action-1',
                status: ActionStatus.QUEUED
            });
            const action2 = createMockDeployRacksAction({
                id: 'action-2',
                status: ActionStatus.IN_PROGRESS
            });
            const action3 = createMockDeployRacksAction({
                id: 'action-3',
                status: ActionStatus.QUEUED
            });
            stateManager.updateState(state => {
                state.pendingActions = [action1, action2, action3];
            });
            const queuedActions = stateManager.getActionsByStatus(ActionStatus.QUEUED);
            expect(queuedActions).toHaveLength(2);
            expect(queuedActions.map(a => a.id)).toEqual(['action-1', 'action-3']);
            const inProgressActions = stateManager.getActionsByStatus(ActionStatus.IN_PROGRESS);
            expect(inProgressActions).toHaveLength(1);
            expect(inProgressActions[0].id).toBe('action-2');
        });
    });
    describe('Infrastructure Management', () => {
        it('should add datacenter correctly', () => {
            const dc = createMockDatacenter({ id: 'dc-new' });
            stateManager.addDatacenter(dc);
            const state = stateManager.getState();
            expect(state.datacenters).toHaveLength(1);
            expect(state.datacenters[0]).toEqual(dc);
        });
        it('should update datacenter status', () => {
            const dc = createMockDatacenter({ id: 'dc-001', status: 'construction' });
            stateManager.addDatacenter(dc);
            stateManager.updateDatacenterStatus('dc-001', 'operational');
            const updated = stateManager.getDatacenter('dc-001');
            expect(updated?.status).toBe('operational');
        });
        it('should check datacenter existence', () => {
            const dc = createMockDatacenter({ id: 'dc-001' });
            stateManager.addDatacenter(dc);
            expect(stateManager.hasDatacenter('dc-001')).toBe(true);
            expect(stateManager.hasDatacenter('dc-999')).toBe(false);
        });
        it('should get datacenters by region', () => {
            const dc1 = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA
            });
            const dc2 = createMockDatacenter({
                id: 'dc-002',
                region: GeographicalRegion.EUROPE
            });
            const dc3 = createMockDatacenter({
                id: 'dc-003',
                region: GeographicalRegion.NORTH_AMERICA
            });
            stateManager.addDatacenter(dc1);
            stateManager.addDatacenter(dc2);
            stateManager.addDatacenter(dc3);
            const naDcs = stateManager.getDatacentersByRegion(GeographicalRegion.NORTH_AMERICA);
            expect(naDcs).toHaveLength(2);
            expect(naDcs.map(dc => dc.id)).toEqual(['dc-001', 'dc-003']);
            const euDcs = stateManager.getDatacentersByRegion(GeographicalRegion.EUROPE);
            expect(euDcs).toHaveLength(1);
            expect(euDcs[0].id).toBe('dc-002');
        });
    });
    describe('Time Management', () => {
        it('should advance time correctly', () => {
            const initialTime = stateManager.getState().gameTime;
            expect(initialTime).toEqual({ months: 0, years: 0 });
            // Advance one tick
            stateManager.advanceTime();
            let state = stateManager.getState();
            expect(state.currentTick).toBe(1);
            expect(state.gameTime).toEqual({ months: 0, years: 0 });
            // Advance to next month (30 ticks)
            for (let i = 0; i < 29; i++) {
                stateManager.advanceTime();
            }
            state = stateManager.getState();
            expect(state.currentTick).toBe(30);
            expect(state.gameTime).toEqual({ months: 1, years: 0 });
            // Advance to next year
            for (let i = 0; i < 330; i++) { // 11 more months
                stateManager.advanceTime();
            }
            state = stateManager.getState();
            expect(state.currentTick).toBe(360);
            expect(state.gameTime).toEqual({ months: 0, years: 1 });
        });
    });
    describe('State Updates', () => {
        it('should handle batch updates correctly', () => {
            stateManager.updateState(state => {
                state.player.cash = 5000;
                state.player.reputation = 75;
                state.currentTick = 10;
            });
            const state = stateManager.getState();
            expect(state.player.cash).toBe(5000);
            expect(state.player.reputation).toBe(75);
            expect(state.currentTick).toBe(10);
        });
        it('should maintain state consistency during updates', () => {
            const dc = createMockDatacenter({ id: 'dc-001' });
            const action = createMockBuildDatacenterAction();
            stateManager.updateState(state => {
                state.datacenters.push(dc);
                state.pendingActions.push(action);
                state.player.cash -= 1000;
            });
            const state = stateManager.getState();
            expect(state.datacenters).toHaveLength(1);
            expect(state.pendingActions).toHaveLength(1);
            expect(state.player.cash).toBe(initialState.player.cash - 1000);
        });
    });
    describe('Research Management', () => {
        it('should check research completion', () => {
            stateManager.updateState(state => {
                if (!state.research) {
                    state.research = { completedNodes: new Set() };
                }
                if (!state.research.completedNodes) {
                    state.research.completedNodes = new Set();
                }
                if (!(state.research.completedNodes instanceof Set)) {
                    // Only convert if it's an array
                    if (Array.isArray(state.research.completedNodes)) {
                        state.research.completedNodes = new Set(state.research.completedNodes);
                    }
                    else {
                        state.research.completedNodes = new Set();
                    }
                }
                state.research.completedNodes.add('COMPUTE_EFFICIENCY_1');
            });
            expect(stateManager.isResearchCompleted(['COMPUTE_EFFICIENCY_1'])).toBe(true);
            expect(stateManager.isResearchCompleted(['COMPUTE_EFFICIENCY_2'])).toBe(false);
            expect(stateManager.isResearchCompleted(['COMPUTE_EFFICIENCY_1', 'COMPUTE_EFFICIENCY_2'])).toBe(false);
        });
        it('should handle empty research requirements', () => {
            expect(stateManager.isResearchCompleted([])).toBe(true);
        });
    });
    describe('Regional Presence', () => {
        it('should check regional presence correctly', () => {
            expect(stateManager.hasRegionalPresence(GeographicalRegion.NORTH_AMERICA)).toBe(false);
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational'
            });
            stateManager.addDatacenter(dc);
            expect(stateManager.hasRegionalPresence(GeographicalRegion.NORTH_AMERICA)).toBe(true);
            expect(stateManager.hasRegionalPresence(GeographicalRegion.EUROPE)).toBe(false);
        });
        it('should not count non-operational datacenters for regional presence', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'construction'
            });
            stateManager.addDatacenter(dc);
            expect(stateManager.hasRegionalPresence(GeographicalRegion.NORTH_AMERICA)).toBe(false);
        });
    });
});
//# sourceMappingURL=StateManager.test.js.map