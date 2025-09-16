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
    currentTick: number;
    gameTime: {
        months: number;
        years: number;
    };
    player: Company;
    datacenters: DataCenter[];
    racks?: any[];
    research: ResearchState;
    regionGrids?: Map<string, GridState>;
    globalMarket: GlobalMarket;
    regionalMarkets: RegionalMarket[];
    competitors: Competitor[];
    pendingActions: any[];
    constructionQueue: string[];
    isPaused: boolean;
    winConditions?: {
        targetRevenue?: number;
        targetMarketShare?: number;
        targetEfficiency?: number;
    };
}
export * from './company';
export * from './datacenter';
export * from './regional-market';
export * from './research';
export * from './competitor';
export * from './global-market';
//# sourceMappingURL=index.d.ts.map