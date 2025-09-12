export enum TimelineType {
  SANDBOX = 'sandbox',
  TYCOON = 'tycoon',
  EFFICIENCY_CHALLENGE = 'efficiency_challenge',
  AI_BOOM = 'ai_boom'
}

export enum CompetitorArchetype {
  GPU_HEAVY = 'gpu_heavy',
  STORAGE_FIRST = 'storage_first',
  COLO_LANDLORD = 'colo_landlord',
  BALANCED = 'balanced',
  RND_HEAVY = 'rnd_heavy',
  EDGE = 'edge'
}

export enum GeographicalRegion {
  NORTH_AMERICA = 'north_america',
  EUROPE = 'europe',
  ASIA_PACIFIC = 'asia_pacific',
  SOUTH_AMERICA = 'south_america',
  AFRICA = 'africa',
  MIDDLE_EAST = 'middle_east'
}

export interface CompetitorConfig {
  archetype: CompetitorArchetype;
  startingBudget: number;
  difficulty: number; // 0-1 scale
  aggressiveness: number; // 0-1 scale
}

export interface CompetitorLandscape {
  count: number;
  competitors: CompetitorConfig[];
}

export interface RegionConfig {
  region: GeographicalRegion;
  size: number; // grid size multiplier
  enabled: boolean;
}


export interface GameOptions {
  tickSpeed: number; // milliseconds per tick
  difficultyScaling: number; // 0-1 scale, affects market volatility
  pauseOnEvents: boolean;
  autoSave: boolean;
  weights: {
    demandVolatility: number;      // 0-1, affects market demand swings
    powerPriceVolatility: number;  // 0-1, affects energy cost changes
    researchSpeed: number;         // multiplier for R&D completion times
    eventFrequency: number;        // 0-1, affects random event occurrence
    competitorAggressiveness: number; // global multiplier for all competitors
    carbonRegulationStrictness: number; // 0-1, affects carbon tax/regulations
    supplyChainStability: number;  // 0-1, affects hardware delivery delays
  };
}

export interface CoreInitialization {
  // Core scenario parameters
  timelineType: TimelineType;
  
  // Financial starting conditions
  startingBudget: number;
  
  // Regional setup
  regionSize: number; // global multiplier for all regions
  enabledRegions: RegionConfig[];
  startingRegion: GeographicalRegion;
  
  // Competition
  competitorLandscape: CompetitorLandscape;
  
  // Game mechanics
  options: GameOptions;
}

export interface CoreState {
  initialization: CoreInitialization;
  currentTick: number;
  gameStartTime: Date;
  isPaused: boolean;
  lastSaveTime?: Date;
}