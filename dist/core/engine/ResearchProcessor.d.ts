import { StateManager } from './StateManager.js';
import { ResearchNode } from '../models/gamestate/index.js';
import { GameOptions } from '../models/initialization.js';
export declare class ResearchProcessor {
    private stateManager;
    constructor(stateManager: StateManager);
    processResearch(currentTick: number, options: GameOptions): void;
    private calculateBudgetEfficiency;
    private applyResearchEffects;
    private unlockDependentResearch;
    initializeResearchTree(): ResearchNode[];
    getResearchBonuses(): any;
}
//# sourceMappingURL=ResearchProcessor.d.ts.map