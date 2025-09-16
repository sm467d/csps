export declare enum FormFactorType {
    EDGE = "edge",
    METRO = "metro",
    REGIONAL = "regional",
    HYPERSCALE = "hyperscale"
}
export interface FormFactorSpecs {
    name: string;
    footprint: {
        width: number;
        height: number;
    };
    generations: {
        [key: number]: GenerationSpecs;
    };
}
export interface GenerationSpecs {
    rackCapacity: number;
    powerMW: number;
    pue: number;
    buildCost: number;
    buildTimeMonths: number;
    monthlyOpexPerRack: number;
    coolingEfficiency: number;
    demandCaptureRadius: number;
    demandCaptureEfficiency: number;
    requirements?: {
        researchNodes?: string[];
        minCash?: number;
    };
}
export declare const FORM_FACTOR_SPECS: Record<FormFactorType, FormFactorSpecs>;
export declare const REGION_GRIDS: {
    NORTH_AMERICA: {
        width: number;
        height: number;
        shape: string;
    };
    EUROPE: {
        width: number;
        height: number;
        shape: string;
    };
    ASIA_PACIFIC: {
        width: number;
        height: number;
        shape: string;
    };
    SOUTH_AMERICA: {
        width: number;
        height: number;
        shape: string;
    };
    AFRICA: {
        width: number;
        height: number;
        shape: string;
    };
    MIDDLE_EAST: {
        width: number;
        height: number;
        shape: string;
    };
};
export declare function getFormFactorSpecs(type: FormFactorType, generation: number): GenerationSpecs | null;
export declare function canBuildFormFactor(type: FormFactorType, generation: number, playerCash: number, completedResearch: string[]): {
    canBuild: boolean;
    reason?: string;
};
//# sourceMappingURL=form-factors.d.ts.map