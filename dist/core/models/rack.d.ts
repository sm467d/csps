export declare enum RackType {
    CPU = "cpu",
    GPU = "gpu",
    STORAGE = "storage"
}
export interface RackSpec {
    type: RackType;
    generation: number;
    coresPerRack: number;
    storageCapacityTB?: number;
    performance: {
        computeUnits: number;
        efficiency: number;
        reliability: number;
    };
    resources: {
        powerKW: number;
        spaceTiles: number;
        coolingUnits: number;
        networkBandwidth: number;
    };
    economics: {
        buildCost: number;
        monthlyOpex: number;
        lifespan: number;
    };
    researchModifiers: {
        performanceMultiplier: number;
        efficiencyMultiplier: number;
        densityMultiplier: number;
        reliabilityMultiplier: number;
        buildCostMultiplier: number;
        opexMultiplier: number;
        lifespanMultiplier: number;
        advancedFeatures: string[];
    };
}
export interface DeployedRack {
    id: string;
    rackSpec: RackSpec;
    deployedAt: number;
    status: 'active' | 'maintenance' | 'failed' | 'decommissioning';
    utilizationPercent: number;
    availableCapacity: {
        vcpu?: number;
        gpu?: number;
        storage?: number;
    };
    currentPerformance: {
        computeUnits: number;
        efficiency: number;
        reliability: number;
    };
    monthlyRevenue: number;
    monthlyOpex: number;
}
export declare const BASE_RACK_SPECS: Record<RackType, Omit<RackSpec, 'type' | 'generation' | 'researchModifiers'> & {
    storageCapacityTB?: number;
}>;
//# sourceMappingURL=rack.d.ts.map