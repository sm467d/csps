import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';
import { CoolingType, RedundancyLevel, NetworkTier } from '../gamestate/datacenter';
import { FormFactorType } from '../gamestate/form-factors';
export interface BuildDatacenterParams {
    name: string;
    region: GeographicalRegion;
    formFactor?: FormFactorType;
    generation?: number;
    gridPosition?: {
        x: number;
        y: number;
    };
    power: {
        provisionedMW: number;
    };
    cooling: {
        type: CoolingType;
        capacity: number;
    };
    space: {
        totalTiles: number;
    };
    redundancy: RedundancyLevel;
    networkTier: NetworkTier;
    automationLevel: number;
    coloSlots: number;
    estimatedBuildCost?: number;
    estimatedMonthlyCost?: number;
    estimatedConstructionTime?: number;
}
export interface BuildDatacenterAction extends BaseAction {
    type: ActionType.BUILD_DATACENTER;
    category: ActionCategory.CONSTRUCTION;
    params: BuildDatacenterParams;
    name?: string;
    region?: string;
    formFactor?: FormFactorType;
    generation?: number;
    gridPosition?: {
        x: number;
        y: number;
    };
}
export interface RetrofitDatacenterParams {
    datacenterId: string;
    upgrades: {
        increaseAutomation?: number;
        upgradeCooling?: CoolingType;
        addPower?: number;
        addSpace?: number;
        improveNetworking?: NetworkTier;
        addColoSlots?: number;
    };
    applyResearchImprovements?: string[];
    estimatedCost?: number;
    estimatedDuration?: number;
    plannedDowntime?: number;
}
export interface RetrofitDatacenterAction extends BaseAction {
    type: ActionType.RETROFIT_DATACENTER;
    category: ActionCategory.CONSTRUCTION;
    params: RetrofitDatacenterParams;
}
export interface DecommissionDatacenterParams {
    datacenterId: string;
    strategy: 'immediate' | 'graceful' | 'delayed';
    migrateWorkloadsTo?: string[];
    noticePeriodsMonths?: number;
    sellHardware: boolean;
    sellFacility: boolean;
    estimatedScrapValue?: number;
    estimatedSaleValue?: number;
    estimatedCosts?: number;
    estimatedDuration?: number;
}
export interface DecommissionDatacenterAction extends BaseAction {
    type: ActionType.DECOMMISSION_DATACENTER;
    category: ActionCategory.CONSTRUCTION;
    params: DecommissionDatacenterParams;
}
export interface ExpandPowerParams {
    datacenterId: string;
    additionalMW: number;
    upgradeTransformer: boolean;
    addGenerator: boolean;
    improvePowerFactor: boolean;
    estimatedCost?: number;
    estimatedDuration?: number;
}
export interface ExpandPowerAction extends BaseAction {
    type: ActionType.EXPAND_POWER;
    category: ActionCategory.CONSTRUCTION;
    params: ExpandPowerParams;
}
export interface UpgradeCoolingParams {
    datacenterId: string;
    newCoolingType: CoolingType;
    additionalCapacity?: number;
    targetPUEImprovement: number;
    phaseUpgrade: boolean;
    estimatedCost?: number;
    estimatedDuration?: number;
    estimatedDowntime?: number;
}
export interface UpgradeCoolingAction extends BaseAction {
    type: ActionType.UPGRADE_COOLING;
    category: ActionCategory.CONSTRUCTION;
    params: UpgradeCoolingParams;
}
export type InfrastructureAction = BuildDatacenterAction | RetrofitDatacenterAction | DecommissionDatacenterAction | ExpandPowerAction | UpgradeCoolingAction;
//# sourceMappingURL=infrastructure.d.ts.map