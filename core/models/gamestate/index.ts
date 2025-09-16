import { Company } from './company';
import { DataCenter } from './datacenter';
import { RegionalMarket } from './regional-market';
import { ResearchState } from './research';
import { Competitor } from './competitor';
import { GlobalMarket } from './global-market';

export interface GridState {
  occupied: boolean[][];
  datacenterIds: (string | null)[][];
}

export interface GameState {
  // Core tracking
  currentTick: number;
  gameTime: {
    months: number;
    years: number;
  };
  
  // Player state
  player: Company;
  datacenters: DataCenter[];
  racks?: any[]; // Track deployed rack objects
  research: ResearchState;
  
  // Grid states per region
  regionGrids?: Map<string, GridState>;
  
  // Market state
  globalMarket: GlobalMarket;
  regionalMarkets: RegionalMarket[];
  
  // Competition
  competitors: Competitor[];
  
  // Action queues
  pendingActions: any[]; // TBD - actions waiting to execute
  constructionQueue: string[]; // datacenter IDs being built
  
  // Game meta
  isPaused: boolean;
  winConditions?: {
    targetRevenue?: number;
    targetMarketShare?: number;
    targetEfficiency?: number;
  };
}

// Re-export all types for convenience
export * from './company';
export * from './datacenter';
export * from './regional-market';
export * from './research';
export * from './competitor';
export * from './global-market';