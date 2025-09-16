import { StateManager } from './StateManager.js';
import { RegionalMarket } from '../models/gamestate/index.js';
import { GeographicalRegion, GameOptions } from '../models/initialization.js';
export declare class MarketSimulator {
    private stateManager;
    private baseGrowthRates;
    constructor(stateManager: StateManager);
    simulateMarket(currentTick: number, options: GameOptions): void;
    private updateRegionalDemand;
    private updatePowerPrices;
    private updateCarbonIntensity;
    private updateGlobalMarket;
    private generateMarketEvent;
    private processActiveEvents;
    initializeMarkets(regions: GeographicalRegion[]): RegionalMarket[];
}
//# sourceMappingURL=MarketSimulator.d.ts.map