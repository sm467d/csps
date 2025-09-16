import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';
export interface StartResearchParams {
    researchNodeId: string;
    monthlyBudget: number;
    researchSlots: number;
    accelerate: boolean;
    accelerationMultiplier?: number;
    priorityFocus?: string[];
    collaborateWithCompetitors?: boolean;
    shareResults?: boolean;
    estimatedCompletionTime?: number;
    totalEstimatedCost?: number;
    riskOfFailure?: number;
}
export interface StartResearchAction extends BaseAction {
    type: ActionType.START_RESEARCH;
    category: ActionCategory.RESEARCH;
    params: StartResearchParams;
}
export interface SetBudgetAllocationParams {
    allocation: {
        capex: number;
        opex: number;
        rnd: number;
    };
    transitionStrategy: 'immediate' | 'gradual';
    transitionMonths?: number;
    currentAllocation?: {
        capex: number;
        opex: number;
        rnd: number;
    };
    projectedImpact?: {
        cashFlowChange: number;
        growthPotential: number;
        riskLevel: number;
    };
}
export interface SetBudgetAllocationAction extends BaseAction {
    type: ActionType.SET_BUDGET_ALLOCATION;
    category: ActionCategory.IMMEDIATE;
    params: SetBudgetAllocationParams;
}
export interface EnterRegionParams {
    region: GeographicalRegion;
    entryStrategy: 'build_new' | 'acquire_existing' | 'partnership' | 'colo_first';
    initialDatacenterPlan?: {
        name: string;
        provisionedMW: number;
        totalTiles: number;
        estimatedCost: number;
    };
    acquisitionTarget?: string;
    maxAcquisitionPrice?: number;
    partnershipType?: 'joint_venture' | 'licensing' | 'reseller';
    regulatoryComplianceCost: number;
    marketingBudget: number;
    legalSetupCost: number;
    projectedTimeToBreakeven?: number;
    projectedMarketShare?: number;
}
export interface EnterRegionAction extends BaseAction {
    type: ActionType.ENTER_REGION;
    category: ActionCategory.CONSTRUCTION;
    params: EnterRegionParams;
}
export interface ExitRegionParams {
    region: GeographicalRegion;
    exitStrategy: 'sell_assets' | 'shutdown_graceful' | 'shutdown_immediate' | 'transfer_partner';
    sellDatacenters: boolean;
    sellCustomerBase: boolean;
    customerNoticeMonths: number;
    employeeNoticeMonths: number;
    migrateCustomersTo?: GeographicalRegion;
    offerRefunds: boolean;
    estimatedAssetValue?: number;
    estimatedShutdownCosts?: number;
    estimatedLegalCosts?: number;
    reputationImpact?: number;
}
export interface ExitRegionAction extends BaseAction {
    type: ActionType.EXIT_REGION;
    category: ActionCategory.CONSTRUCTION;
    params: ExitRegionParams;
}
export type StrategicAction = StartResearchAction | SetBudgetAllocationAction | EnterRegionAction | ExitRegionAction;
//# sourceMappingURL=strategic.d.ts.map