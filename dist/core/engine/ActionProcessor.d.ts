import { StateManager } from './StateManager.js';
import { Action } from '../models/actions/index.js';
export declare class ActionProcessor {
    private stateManager;
    constructor(stateManager: StateManager);
    queueAction(action: Action): {
        success: boolean;
        error?: string;
    };
    processActions(currentTick: number): void;
    private startAction;
    private updateActionProgress;
    private executeAction;
    private executeBuildDatacenter;
    private executeDeployRacks;
    private executeSetBudgetAllocation;
    private executeSetRegionalPricing;
    private executeStartResearch;
    private getValidationError;
    private validateAction;
}
//# sourceMappingURL=ActionProcessor.d.ts.map