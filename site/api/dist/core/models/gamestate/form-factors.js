export var FormFactorType;
(function (FormFactorType) {
    FormFactorType["EDGE"] = "edge";
    FormFactorType["METRO"] = "metro";
    FormFactorType["REGIONAL"] = "regional";
    FormFactorType["HYPERSCALE"] = "hyperscale";
})(FormFactorType || (FormFactorType = {}));
export const FORM_FACTOR_SPECS = {
    [FormFactorType.EDGE]: {
        name: 'Edge Pod',
        footprint: { width: 2, height: 2 },
        generations: {
            1: {
                rackCapacity: 20,
                powerMW: 1,
                pue: 1.8,
                buildCost: 500_000,
                buildTimeMonths: 3,
                monthlyOpexPerRack: 1000,
                coolingEfficiency: 0.6,
                demandCaptureRadius: 2,
                demandCaptureEfficiency: 0.9
            },
            2: {
                rackCapacity: 30,
                powerMW: 1.5,
                pue: 1.6,
                buildCost: 450_000,
                buildTimeMonths: 2.5,
                monthlyOpexPerRack: 800,
                coolingEfficiency: 0.7,
                demandCaptureRadius: 3,
                demandCaptureEfficiency: 0.92,
                requirements: {
                    researchNodes: ['efficient-cooling-1']
                }
            },
            3: {
                rackCapacity: 40,
                powerMW: 2,
                pue: 1.4,
                buildCost: 400_000,
                buildTimeMonths: 2,
                monthlyOpexPerRack: 600,
                coolingEfficiency: 0.8,
                demandCaptureRadius: 4,
                demandCaptureEfficiency: 0.95,
                requirements: {
                    researchNodes: ['efficient-cooling-2', 'modular-construction']
                }
            }
        }
    },
    [FormFactorType.METRO]: {
        name: 'Metro Datacenter',
        footprint: { width: 4, height: 4 },
        generations: {
            1: {
                rackCapacity: 100,
                powerMW: 5,
                pue: 1.6,
                buildCost: 2_000_000,
                buildTimeMonths: 6,
                monthlyOpexPerRack: 700,
                coolingEfficiency: 0.7,
                demandCaptureRadius: 8,
                demandCaptureEfficiency: 0.85
            },
            2: {
                rackCapacity: 150,
                powerMW: 7,
                pue: 1.4,
                buildCost: 1_800_000,
                buildTimeMonths: 5,
                monthlyOpexPerRack: 550,
                coolingEfficiency: 0.8,
                demandCaptureRadius: 10,
                demandCaptureEfficiency: 0.88,
                requirements: {
                    researchNodes: ['advanced-power-1']
                }
            },
            3: {
                rackCapacity: 200,
                powerMW: 10,
                pue: 1.3,
                buildCost: 1_500_000,
                buildTimeMonths: 4,
                monthlyOpexPerRack: 400,
                coolingEfficiency: 0.85,
                demandCaptureRadius: 12,
                demandCaptureEfficiency: 0.9,
                requirements: {
                    researchNodes: ['advanced-power-2', 'ai-optimization']
                }
            }
        }
    },
    [FormFactorType.REGIONAL]: {
        name: 'Regional Hub',
        footprint: { width: 6, height: 6 },
        generations: {
            1: {
                rackCapacity: 500,
                powerMW: 20,
                pue: 1.5,
                buildCost: 10_000_000,
                buildTimeMonths: 9,
                monthlyOpexPerRack: 500,
                coolingEfficiency: 0.75,
                demandCaptureRadius: 15,
                demandCaptureEfficiency: 0.8
            },
            2: {
                rackCapacity: 750,
                powerMW: 30,
                pue: 1.35,
                buildCost: 9_000_000,
                buildTimeMonths: 8,
                monthlyOpexPerRack: 400,
                coolingEfficiency: 0.82,
                demandCaptureRadius: 18,
                demandCaptureEfficiency: 0.83,
                requirements: {
                    researchNodes: ['hyperscale-design-1']
                }
            },
            3: {
                rackCapacity: 1000,
                powerMW: 40,
                pue: 1.25,
                buildCost: 8_000_000,
                buildTimeMonths: 7,
                monthlyOpexPerRack: 300,
                coolingEfficiency: 0.88,
                demandCaptureRadius: 20,
                demandCaptureEfficiency: 0.85,
                requirements: {
                    researchNodes: ['hyperscale-design-2', 'renewable-power']
                }
            }
        }
    },
    [FormFactorType.HYPERSCALE]: {
        name: 'Hyperscale Campus',
        footprint: { width: 10, height: 10 },
        generations: {
            1: {
                rackCapacity: 2000,
                powerMW: 50,
                pue: 1.4,
                buildCost: 50_000_000,
                buildTimeMonths: 12,
                monthlyOpexPerRack: 400,
                coolingEfficiency: 0.8,
                demandCaptureRadius: 30,
                demandCaptureEfficiency: 0.75,
                requirements: {
                    minCash: 50_000_000,
                    researchNodes: ['hyperscale-unlock']
                }
            },
            2: {
                rackCapacity: 3000,
                powerMW: 75,
                pue: 1.2,
                buildCost: 45_000_000,
                buildTimeMonths: 11,
                monthlyOpexPerRack: 300,
                coolingEfficiency: 0.87,
                demandCaptureRadius: 35,
                demandCaptureEfficiency: 0.78,
                requirements: {
                    minCash: 45_000_000,
                    researchNodes: ['hyperscale-optimization-1']
                }
            },
            3: {
                rackCapacity: 4000,
                powerMW: 100,
                pue: 1.1,
                buildCost: 40_000_000,
                buildTimeMonths: 10,
                monthlyOpexPerRack: 200,
                coolingEfficiency: 0.92,
                demandCaptureRadius: 40,
                demandCaptureEfficiency: 0.8,
                requirements: {
                    minCash: 40_000_000,
                    researchNodes: ['hyperscale-optimization-2', 'liquid-cooling', 'ai-operations']
                }
            }
        }
    }
};
// Grid dimensions for each region
export const REGION_GRIDS = {
    NORTH_AMERICA: { width: 20, height: 10, shape: 'rectangle' },
    EUROPE: { width: 14, height: 14, shape: 'irregular' },
    ASIA_PACIFIC: { width: 10, height: 20, shape: 'vertical' },
    SOUTH_AMERICA: { width: 8, height: 25, shape: 'narrow' },
    AFRICA: { width: 14, height: 14, shape: 'diamond' },
    MIDDLE_EAST: { width: 25, height: 8, shape: 'horizontal' }
};
// Helper functions
export function getFormFactorSpecs(type, generation) {
    const formFactor = FORM_FACTOR_SPECS[type];
    if (!formFactor)
        return null;
    return formFactor.generations[generation] || null;
}
export function canBuildFormFactor(type, generation, playerCash, completedResearch) {
    const specs = getFormFactorSpecs(type, generation);
    if (!specs) {
        return { canBuild: false, reason: 'Invalid form factor or generation' };
    }
    if (specs.buildCost > playerCash) {
        return { canBuild: false, reason: `Insufficient funds: need $${specs.buildCost.toLocaleString()}` };
    }
    if (specs.requirements?.minCash && specs.requirements.minCash > playerCash) {
        return { canBuild: false, reason: `Requires minimum cash: $${specs.requirements.minCash.toLocaleString()}` };
    }
    if (specs.requirements?.researchNodes) {
        const missingResearch = specs.requirements.researchNodes.filter(node => !completedResearch.includes(node));
        if (missingResearch.length > 0) {
            return { canBuild: false, reason: `Missing research: ${missingResearch.join(', ')}` };
        }
    }
    return { canBuild: true };
}
//# sourceMappingURL=form-factors.js.map