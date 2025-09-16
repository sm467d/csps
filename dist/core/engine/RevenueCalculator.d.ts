import { GameState } from '../models/gamestate/index.js';
import { GeographicalRegion } from '../models/initialization.js';
export interface RegionalPricing {
    vcpuPrice: number;
    gpuPrice: number;
    storagePrice: number;
    egressPrice: number;
}
export interface FinancialSummary {
    totalRevenue: number;
    totalOpex: number;
    totalCapex: number;
    totalProfit: number;
    netProfit: number;
    cashFlow: number;
    regionalRevenue: {
        [key: string]: number;
    };
    regionalOpex: {
        [key: string]: number;
    };
    serviceBreakdown: {
        compute: number;
        gpu: number;
        storage: number;
    };
    margins: {
        gross: number;
        operating: number;
        net: number;
    };
    byRegion: {
        [key: string]: {
            revenue: number;
            opex: number;
            demand: {
                vcpu: number;
                gpu: number;
                storage: number;
            };
            supply: {
                vcpu: number;
                gpu: number;
                storage: number;
            };
            capturedDemand: {
                vcpu: number;
                gpu: number;
                storage: number;
            };
        };
    };
    byDatacenter: {
        [key: string]: {
            revenue: number;
            opex: number;
            utilization: number;
        };
    };
}
export declare class RevenueCalculator {
    private defaultPricing;
    private regionalPricing;
    constructor();
    calculateFinancials(state: GameState): FinancialSummary;
    private calculateRegionalRevenue;
    private calculateDatacenterFinancials;
    private getRegionalCapacity;
    setRegionalPricing(region: GeographicalRegion, pricing: RegionalPricing): void;
    calculateDemandSatisfaction(state: GameState): number;
    calculateRunway(state: GameState): number;
}
//# sourceMappingURL=RevenueCalculator.d.ts.map