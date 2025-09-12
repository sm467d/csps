import { 
  CoreInitialization, 
  TimelineType, 
  CompetitorArchetype, 
  GeographicalRegion 
} from './core/models/initialization';

// Default game initialization for testing/MVP
export const DEFAULT_GAME_INIT: CoreInitialization = {
  // Scenario: Sandbox mode for testing
  timelineType: TimelineType.SANDBOX,
  
  // Starting with $10M budget
  startingBudget: 10_000_000,
  
  // Regional setup: Start small with 2 regions
  regionSize: 1.0,
  enabledRegions: [
    {
      region: GeographicalRegion.NORTH_AMERICA,
      size: 1.0,
      enabled: true
    },
    {
      region: GeographicalRegion.EUROPE, 
      size: 0.8,
      enabled: true
    }
  ],
  startingRegion: GeographicalRegion.NORTH_AMERICA,
  
  // Competition: 3 competitors with different archetypes
  competitorLandscape: {
    count: 3,
    competitors: [
      {
        archetype: CompetitorArchetype.GPU_HEAVY,
        startingBudget: 8_000_000,
        difficulty: 0.6,
        aggressiveness: 0.7
      },
      {
        archetype: CompetitorArchetype.BALANCED,
        startingBudget: 12_000_000,
        difficulty: 0.5,
        aggressiveness: 0.5
      },
      {
        archetype: CompetitorArchetype.STORAGE_FIRST,
        startingBudget: 6_000_000,
        difficulty: 0.4,
        aggressiveness: 0.3
      }
    ]
  },
  
  // Game mechanics: Moderate settings for testing
  options: {
    tickSpeed: 30000, // 30 seconds per tick for testing
    difficultyScaling: 0.5,
    pauseOnEvents: true,
    autoSave: true,
    weights: {
      demandVolatility: 0.3,
      powerPriceVolatility: 0.2,
      researchSpeed: 1.0,
      eventFrequency: 0.4,
      competitorAggressiveness: 0.5,
      carbonRegulationStrictness: 0.3,
      supplyChainStability: 0.7
    }
  }
};

console.log('🚀 CSP Sim Initialized');
console.log(`Timeline: ${DEFAULT_GAME_INIT.timelineType}`);
console.log(`Starting Budget: $${DEFAULT_GAME_INIT.startingBudget.toLocaleString()}`);
console.log(`Starting Region: ${DEFAULT_GAME_INIT.startingRegion}`);
console.log(`Competitors: ${DEFAULT_GAME_INIT.competitorLandscape.count}`);
console.log('✅ Ready to start simulation');