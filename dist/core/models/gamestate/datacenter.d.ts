import { GeographicalRegion } from '../initialization';
import { FormFactorType } from './form-factors';
export declare enum DCStatus {
    PLANNING = "planning",
    CONSTRUCTION = "construction",
    OPERATIONAL = "operational",
    MAINTENANCE = "maintenance",
    DECOMMISSIONING = "decommissioning"
}
export declare enum CoolingType {
    AIR = "air",
    LIQUID = "liquid",
    IMMERSION = "immersion"
}
export declare enum RedundancyLevel {
    N = "N",
    N_PLUS_1 = "N+1",
    N_PLUS_2 = "N+2",
    N_PLUS_3 = "N+3",
    N_PLUS_4 = "N+4"
}
export declare enum NetworkTier {
    TIER_I = "tier_1",
    TIER_II = "tier_2",
    TIER_III = "tier_3",
    TIER_IV = "tier_4",
    TIER_V = "tier_5"
}
export interface DataCenter {
    id: string;
    name: string;
    region: GeographicalRegion;
    status: DCStatus;
    formFactor?: FormFactorType;
    generation?: number;
    gridPosition?: {
        x: number;
        y: number;
    };
    footprint?: {
        width: number;
        height: number;
    };
    power: {
        provisionedMW: number;
        deployedMW: number;
    };
    cooling: {
        type: CoolingType;
        capacity: number;
    };
    space: {
        totalTiles: number;
        serverTiles: number;
    };
    redundancy: RedundancyLevel;
    networkTier: NetworkTier;
    automationLevel: number;
    utilizationPercent: number;
    pue: number;
    slaScore: number;
    maxRackSlots: number;
    deployedRacks: string[];
    totalCapacity: {
        vcpu: number;
        gpu: number;
        storage: number;
    };
    availableCapacity: {
        vcpu: number;
        gpu: number;
        storage: number;
    };
    buildCost: number;
    monthlyCost: number;
    monthlyRevenue: number;
    constructionStarted?: Date;
    constructionCompleted?: Date;
    constructionDuration: number;
    coloSlots: number;
    incidents: number;
}
//# sourceMappingURL=datacenter.d.ts.map