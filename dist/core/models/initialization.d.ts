export declare enum TimelineType {
    SANDBOX = "sandbox",
    TYCOON = "tycoon",
    EFFICIENCY_CHALLENGE = "efficiency_challenge",
    AI_BOOM = "ai_boom"
}
export declare enum CompetitorArchetype {
    GPU_HEAVY = "gpu_heavy",
    STORAGE_FIRST = "storage_first",
    COLO_LANDLORD = "colo_landlord",
    BALANCED = "balanced",
    RND_HEAVY = "rnd_heavy",
    EDGE = "edge"
}
export declare enum GeographicalRegion {
    NORTH_AMERICA = "north_america",
    EUROPE = "europe",
    ASIA_PACIFIC = "asia_pacific",
    SOUTH_AMERICA = "south_america",
    AFRICA = "africa",
    MIDDLE_EAST = "middle_east"
}
export interface CompetitorConfig {
    archetype: CompetitorArchetype;
    startingBudget: number;
    difficulty: number;
    aggressiveness: number;
}
export interface CompetitorLandscape {
    count: number;
    competitors: CompetitorConfig[];
}
export interface RegionConfig {
    region: GeographicalRegion;
    size: number;
    enabled: boolean;
}
export interface GameOptions {
    tickSpeed: number;
    difficultyScaling: number;
    pauseOnEvents: boolean;
    autoSave: boolean;
    weights: {
        demandVolatility: number;
        powerPriceVolatility: number;
        researchSpeed: number;
        eventFrequency: number;
        competitorAggressiveness: number;
        carbonRegulationStrictness: number;
        supplyChainStability: number;
    };
}
export interface CoreInitialization {
    timelineType: TimelineType;
    startingBudget: number;
    regionSize: number;
    enabledRegions: RegionConfig[];
    startingRegion: GeographicalRegion;
    competitorLandscape: CompetitorLandscape;
    options: GameOptions;
}
export interface CoreState {
    initialization: CoreInitialization;
    currentTick: number;
    gameStartTime: Date;
    isPaused: boolean;
    lastSaveTime?: Date;
}
//# sourceMappingURL=initialization.d.ts.map