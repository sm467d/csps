import { GeographicalRegion } from '../initialization';
export interface RegionalMarket {
    region: GeographicalRegion;
    demand: {
        vcpu: number;
        gpu: number;
        storage: number;
        growthRate: number;
    };
    supply: {
        vcpu: number;
        gpu: number;
        storage: number;
    };
    pricing?: {
        vcpuPrice: number;
        gpuPrice: number;
        storagePrice: number;
        egressPrice: number;
    };
    powerPrice: number;
    carbonIntensity: number;
    regulations: string[];
    playerMarketShare: number;
    playerRevenue: number;
}
//# sourceMappingURL=regional-market.d.ts.map