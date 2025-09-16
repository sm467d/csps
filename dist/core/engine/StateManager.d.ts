import { GameState, Company, DataCenter, RegionalMarket, GridState } from '../models/gamestate/index.js';
import { Action, ActionStatus } from '../models/actions/index.js';
import { DeployedRack } from '../models/rack.js';
export declare class StateManager {
    private state;
    constructor(initialState: GameState);
    getState(): GameState;
    setState(newState: GameState): void;
    updateCompanyCash(delta: number): void;
    setBudgetAllocation(capex: number, opex: number, rnd: number): void;
    updateCompanyMetrics(metrics: Partial<Company>): void;
    addDatacenter(datacenter: DataCenter): void;
    updateDatacenter(id: string, updates: Partial<DataCenter>): void;
    removeDatacenter(id: string): void;
    deployRacks(datacenterId: string, racks: DeployedRack[]): void;
    decommissionRacks(datacenterId: string, rackIds: string[]): void;
    private recalculateDatacenterCapacity;
    updateRegionalMarket(region: string, updates: Partial<RegionalMarket>): void;
    setRegionalPricing(region: string, vcpu: number, gpu: number, storage: number, egress: number): void;
    startResearch(nodeId: string): void;
    updateResearchProgress(nodeId: string, progress: number): void;
    queueAction(action: Action): void;
    updateActionStatus(actionId: string, status: ActionStatus, progress?: number): void;
    updateAction(actionId: string, updates: Partial<Action>): void;
    removeCompletedActions(): void;
    advanceTime(): void;
    private cloneState;
    canAfford(cost: number): boolean;
    hasDatacenter(id: string): boolean;
    hasResearch(nodeId: string): boolean;
    getPlayer(): Company;
    getRegionalMarket(region: string): RegionalMarket | null;
    updateState(callback: (state: GameState) => void): void;
    spendCash(amount: number): boolean;
    addCash(amount: number): void;
    updateActionProgress(actionId: string, progress: number): void;
    removeAction(actionId: string): void;
    getActionsByStatus(status: ActionStatus): Action[];
    updateDatacenterStatus(id: string, status: string): void;
    getDatacenter(id: string): DataCenter | null;
    getDatacentersByRegion(region: string): DataCenter[];
    isResearchCompleted(nodeIds: string[]): boolean;
    hasRegionalPresence(region: string): boolean;
    initializeGrids(): void;
    getRegionGrid(region: string): GridState | null;
    canPlaceDatacenter(region: string, position: {
        x: number;
        y: number;
    }, footprint: {
        width: number;
        height: number;
    }): boolean;
    placeDatacenterOnGrid(region: string, datacenterId: string, position: {
        x: number;
        y: number;
    }, footprint: {
        width: number;
        height: number;
    }): boolean;
    removeDatacenterFromGrid(region: string, datacenterId: string): void;
}
//# sourceMappingURL=StateManager.d.ts.map