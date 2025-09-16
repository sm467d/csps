import { GeographicalRegion } from '../initialization';

export interface RegionalMarket {
  region: GeographicalRegion;
  
  // Demand (units needed per month)
  demand: {
    vcpu: number;
    gpu: number;
    storage: number;
    growthRate: number; // monthly %
  };
  
  // Supply (total capacity in region)
  supply: {
    vcpu: number;
    gpu: number;
    storage: number;
  };
  
  // Player pricing (if set)
  pricing?: {
    vcpuPrice: number;
    gpuPrice: number;
    storagePrice: number;
    egressPrice: number;
  };
  
  // Market conditions
  powerPrice: number; // $/kWh
  carbonIntensity: number; // gCO2/kWh
  regulations: string[]; // active regulations
  
  // Player position
  playerMarketShare: number;
  playerRevenue: number;
}