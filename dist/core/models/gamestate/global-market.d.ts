import { GeographicalRegion } from '../initialization';
export interface GlobalMarket {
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
    demandGrowthRate: number;
    volatility: number;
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
    duration: number;
    effects: {
        demandMultiplier?: number;
        priceMultiplier?: number;
        constructionDelayMultiplier?: number;
    };
    affectedRegions?: GeographicalRegion[];
}
//# sourceMappingURL=global-market.d.ts.map