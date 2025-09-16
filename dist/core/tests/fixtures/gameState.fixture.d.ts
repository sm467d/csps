import { GameState, Company, DataCenter } from '../../models/gamestate/index.js';
export declare function createMockGameState(overrides?: Partial<GameState>): GameState;
export declare function createMockCompany(overrides?: Partial<Company>): Company;
export declare function createMockDatacenter(overrides?: Partial<DataCenter>): DataCenter;
export declare function createMockResearchState(): {
    completedNodes: Set<string>;
    inProgress: never[];
    availableNodes: Set<string>;
    researchPoints: {
        compute: number;
        storage: number;
        cooling: number;
        reliability: number;
        security: number;
        automation: number;
    };
    monthlyBudget: number;
    totalSpent: number;
};
//# sourceMappingURL=gameState.fixture.d.ts.map