export declare enum ResearchCategory {
    HARDWARE_UPGRADES = "hardware_upgrades",
    DC_DESIGN = "dc_design",
    FUTURE_HARDWARE = "future_hardware"
}
export declare enum ResearchStatus {
    LOCKED = "locked",
    AVAILABLE = "available",
    IN_PROGRESS = "in_progress",
    COMPLETED = "completed"
}
export interface ResearchNode {
    id: string;
    name: string;
    category: ResearchCategory;
    status: ResearchStatus;
    cost: number;
    duration: number;
    progress: number;
    prerequisites: string[];
    effects: {
        pueImprovement?: number;
        slaImprovement?: number;
        densityImprovement?: number;
        buildCostReduction?: number;
        opexReduction?: number;
        unlocksHardwareGen?: number;
    };
    retroactive: boolean;
    futureOnly: boolean;
}
export interface ResearchState {
    nodes: ResearchNode[];
    activeProjects: string[];
    budget: number;
}
//# sourceMappingURL=research.d.ts.map