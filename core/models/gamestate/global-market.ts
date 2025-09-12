import { GeographicalRegion } from '../initialization';

export interface GlobalMarket {
  // Overall market conditions
  totalDemand: {
    vcpu: number;
    gpu: number; 
    storage: number;
  };
  
  totalSupply: {
    vcpu: number;
    gpu: number;
    storage: number;
  };
  
  // Market dynamics
  demandGrowthRate: number;
  volatility: number; // current market volatility
  
  // Events and trends
  activeEvents: MarketEvent[];
  trendIndicators: {
    aiDemandBoom: boolean;
    supplyConstraints: boolean;
    carbonRegulationIncrease: boolean;
  };
}

export interface MarketEvent {
  id: string;
  title: string;
  description: string;
  type: 'demand_shift' | 'supply_shock' | 'regulatory' | 'competitive';
  startTick: number;
  duration: number; // ticks
  effects: {
    demandMultiplier?: number;
    priceMultiplier?: number;
    constructionDelayMultiplier?: number;
  };
  affectedRegions?: GeographicalRegion[];
}