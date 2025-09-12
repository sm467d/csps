import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';

// === START RESEARCH ===
export interface StartResearchParams {
  researchNodeId: string;
  
  // Resource allocation
  monthlyBudget: number;      // $ per month to allocate
  researchSlots: number;      // parallel research slots to use
  
  // Acceleration options
  accelerate: boolean;        // pay extra to speed up
  accelerationMultiplier?: number; // 1.5x, 2.0x speed (costs more)
  
  // Focus areas (for research with multiple tracks)
  priorityFocus?: string[];   // specific aspects to prioritize
  
  // Collaboration (future feature)
  collaborateWithCompetitors?: boolean;
  shareResults?: boolean;     // open research vs proprietary
  
  // Calculated estimates (populated by system)
  estimatedCompletionTime?: number;  // months
  totalEstimatedCost?: number;
  riskOfFailure?: number;     // probability research fails
}

export interface StartResearchAction extends BaseAction {
  type: ActionType.START_RESEARCH;
  category: ActionCategory.RESEARCH;
  params: StartResearchParams;
}

// === SET BUDGET ALLOCATION ===
export interface SetBudgetAllocationParams {
  // New budget allocation percentages (must sum to 100)
  allocation: {
    capex: number;    // 0-100%
    opex: number;     // 0-100%
    rnd: number;      // 0-100%
  };
  
  // Implementation strategy
  transitionStrategy: 'immediate' | 'gradual';
  transitionMonths?: number;  // for gradual transition
  
  // Validation (populated by system)
  currentAllocation?: {
    capex: number;
    opex: number;
    rnd: number;
  };
  
  projectedImpact?: {
    cashFlowChange: number;     // monthly cash flow impact
    growthPotential: number;    // long-term growth impact
    riskLevel: number;          // risk assessment 0-100
  };
}

export interface SetBudgetAllocationAction extends BaseAction {
  type: ActionType.SET_BUDGET_ALLOCATION;
  category: ActionCategory.IMMEDIATE;
  params: SetBudgetAllocationParams;
}

// === ENTER REGION ===
export interface EnterRegionParams {
  region: GeographicalRegion;
  
  // Entry strategy
  entryStrategy: 'build_new' | 'acquire_existing' | 'partnership' | 'colo_first';
  
  // For build_new strategy
  initialDatacenterPlan?: {
    name: string;
    provisionedMW: number;
    totalTiles: number;
    estimatedCost: number;
  };
  
  // For acquire_existing (future feature)
  acquisitionTarget?: string;   // company/facility ID
  maxAcquisitionPrice?: number;
  
  // For partnership (future feature) 
  partnershipType?: 'joint_venture' | 'licensing' | 'reseller';
  
  // Market entry costs
  regulatoryComplianceCost: number;
  marketingBudget: number;
  legalSetupCost: number;
  
  // Projections
  projectedTimeToBreakeven?: number; // months
  projectedMarketShare?: number;     // % of regional market
}

export interface EnterRegionAction extends BaseAction {
  type: ActionType.ENTER_REGION;
  category: ActionCategory.CONSTRUCTION; // can take months for regulatory approval
  params: EnterRegionParams;
}

// === EXIT REGION ===
export interface ExitRegionParams {
  region: GeographicalRegion;
  
  // Exit strategy
  exitStrategy: 'sell_assets' | 'shutdown_graceful' | 'shutdown_immediate' | 'transfer_partner';
  
  // Asset disposition
  sellDatacenters: boolean;
  sellCustomerBase: boolean;   // sell customer contracts
  
  // Timeline
  customerNoticeMonths: number;  // notice period for customers
  employeeNoticeMonths: number;  // notice period for employees
  
  // Cost mitigation
  migrateCustomersTo?: GeographicalRegion; // offer migration to other regions
  offerRefunds: boolean;       // partial refunds to customers
  
  // Financial projections
  estimatedAssetValue?: number;     // value of assets to sell
  estimatedShutdownCosts?: number;  // cost to exit cleanly
  estimatedLegalCosts?: number;     // regulatory/legal costs
  reputationImpact?: number;        // impact on global reputation
}

export interface ExitRegionAction extends BaseAction {
  type: ActionType.EXIT_REGION;
  category: ActionCategory.CONSTRUCTION; // takes months to execute properly
  params: ExitRegionParams;
}

// Union type for all strategic actions
export type StrategicAction = 
  | StartResearchAction
  | SetBudgetAllocationAction
  | EnterRegionAction
  | ExitRegionAction;