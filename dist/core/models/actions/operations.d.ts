import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';
export interface DeployRacksParams {
    datacenterId: string;
    rackDeployment: {
        cpuRacks: number;
        gpuRacks: number;
        storageRacks: number;
    };
    preferredGenerations?: {
        cpu?: number;
        gpu?: number;
        storage?: number;
    };
    strategy: 'immediate' | 'phased';
    phaseDuration?: number;
    maxDeployable?: {
        cpuRacks: number;
        gpuRacks: number;
        storageRacks: number;
    };
    estimatedHardwareCost?: number;
    estimatedDeploymentTime?: number;
}
export interface DeployRacksAction extends BaseAction {
    type: ActionType.DEPLOY_RACKS;
    category: ActionCategory.IMMEDIATE;
    params: DeployRacksParams;
}
export interface DecommissionRacksParams {
    datacenterId: string;
    racksToDecommission: string[];
    strategy: 'immediate' | 'graceful';
    migrationPlan?: {
        targetDatacenters: string[];
        estimatedMigrationTime: number;
    };
    sellHardware: boolean;
    estimatedRecoveryValue?: number;
}
export interface DecommissionRacksAction extends BaseAction {
    type: ActionType.DECOMMISSION_RACKS;
    category: ActionCategory.IMMEDIATE;
    params: DecommissionRacksParams;
}
export interface SetRegionalPricingParams {
    region: GeographicalRegion;
    pricing: {
        vcpuPrice: number;
        gpuPrice: number;
        storagePrice: number;
        egressPrice: number;
    };
    strategy: 'immediate' | 'phased';
    phaseInMonths?: number;
    competitorPricing?: {
        vcpuRange: [number, number];
        gpuRange: [number, number];
        storageRange: [number, number];
    };
    expectedDemandChange?: number;
}
export interface SetRegionalPricingAction extends BaseAction {
    type: ActionType.SET_REGIONAL_PRICING;
    category: ActionCategory.IMMEDIATE;
    params: SetRegionalPricingParams;
}
export interface SetGlobalPricingParams {
    globalPricing: {
        vcpuPrice: number;
        gpuPrice: number;
        storagePrice: number;
        egressPrice: number;
    };
    regionalMultipliers?: Record<GeographicalRegion, {
        vcpu: number;
        gpu: number;
        storage: number;
        egress: number;
    }>;
    strategy: 'immediate' | 'phased';
    phaseInMonths?: number;
}
export interface SetGlobalPricingAction extends BaseAction {
    type: ActionType.SET_GLOBAL_PRICING;
    category: ActionCategory.IMMEDIATE;
    params: SetGlobalPricingParams;
}
export interface ScheduleMaintenanceParams {
    datacenterId: string;
    maintenanceType: 'routine' | 'emergency' | 'upgrade' | 'inspection';
    scheduledStart: number;
    estimatedDuration: number;
    mitigationStrategy: 'none' | 'load_balance' | 'failover';
    failoverDatacenters?: string[];
    advanceNoticeHours: number;
    maintenanceWindow: 'peak' | 'off_peak' | 'custom';
    estimatedCost?: number;
    estimatedSLAImpact?: number;
    estimatedRevenueImpact?: number;
}
export interface ScheduleMaintenanceAction extends BaseAction {
    type: ActionType.SCHEDULE_MAINTENANCE;
    category: ActionCategory.SCHEDULED;
    params: ScheduleMaintenanceParams;
}
export interface ToggleColocationParams {
    datacenterId: string;
    enableColocation: boolean;
    coloConfiguration?: {
        slotsToOffer: number;
        pricePerSlot: number;
        minimumCommitment: number;
        providePower: boolean;
        provideCooling: boolean;
        provideSecurity: boolean;
        provideNetworking: boolean;
        creditCheckRequired: boolean;
        industryRestrictions: string[];
    };
    expectedUtilization?: number;
    projectedMonthlyRevenue?: number;
}
export interface ToggleColocationAction extends BaseAction {
    type: ActionType.TOGGLE_COLOCATION;
    category: ActionCategory.IMMEDIATE;
    params: ToggleColocationParams;
}
export type OperationsAction = DeployRacksAction | DecommissionRacksAction | SetRegionalPricingAction | SetGlobalPricingAction | ScheduleMaintenanceAction | ToggleColocationAction;
//# sourceMappingURL=operations.d.ts.map