import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';
import { CoolingType, RedundancyLevel, NetworkTier } from '../gamestate/datacenter';
import { FormFactorType } from '../gamestate/form-factors';

// === BUILD DATACENTER ===
export interface BuildDatacenterParams {
  name: string;
  region: GeographicalRegion;
  
  // Form factor and placement
  formFactor?: FormFactorType;
  generation?: number;
  gridPosition?: { x: number; y: number };
  
  // Infrastructure specs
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
  automationLevel: number; // 0-100%
  
  // Optional features
  coloSlots: number;
  
  // Estimated costs (calculated by system)
  estimatedBuildCost?: number;
  estimatedMonthlyCost?: number;
  estimatedConstructionTime?: number; // months
}

export interface BuildDatacenterAction extends BaseAction {
  type: ActionType.BUILD_DATACENTER;
  category: ActionCategory.CONSTRUCTION;
  params: BuildDatacenterParams;
  
  // Also allow direct properties for backward compatibility
  name?: string;
  region?: string;
  formFactor?: FormFactorType;
  generation?: number;
  gridPosition?: { x: number; y: number };
}

// === RETROFIT DATACENTER ===
export interface RetrofitDatacenterParams {
  datacenterId: string;
  
  // What to upgrade
  upgrades: {
    increaseAutomation?: number;     // increase automation level by X%
    upgradeCooling?: CoolingType;    // change cooling system
    addPower?: number;               // add MW capacity
    addSpace?: number;               // add tiles
    improveNetworking?: NetworkTier; // upgrade network tier
    addColoSlots?: number;           // add colocation slots
  };
  
  // Research-driven retrofits
  applyResearchImprovements?: string[]; // research node IDs to apply
  
  // Cost and timing
  estimatedCost?: number;
  estimatedDuration?: number; // months
  plannedDowntime?: number;   // hours of service interruption
}

export interface RetrofitDatacenterAction extends BaseAction {
  type: ActionType.RETROFIT_DATACENTER;
  category: ActionCategory.CONSTRUCTION;
  params: RetrofitDatacenterParams;
}

// === DECOMMISSION DATACENTER ===
export interface DecommissionDatacenterParams {
  datacenterId: string;
  
  // Decommission strategy
  strategy: 'immediate' | 'graceful' | 'delayed';
  
  // For graceful/delayed
  migrateWorkloadsTo?: string[]; // other datacenter IDs
  noticePeriodsMonths?: number;  // customer notice period
  
  // Asset recovery
  sellHardware: boolean;         // try to sell vs scrap
  sellFacility: boolean;         // sell building/lease
  
  // Estimates
  estimatedScrapValue?: number;
  estimatedSaleValue?: number;
  estimatedCosts?: number;       // decommission costs
  estimatedDuration?: number;    // months to complete
}

export interface DecommissionDatacenterAction extends BaseAction {
  type: ActionType.DECOMMISSION_DATACENTER;
  category: ActionCategory.CONSTRUCTION;
  params: DecommissionDatacenterParams;
}

// === EXPAND POWER ===
export interface ExpandPowerParams {
  datacenterId: string;
  additionalMW: number;
  
  // Implementation options
  upgradeTransformer: boolean;   // more expensive but faster
  addGenerator: boolean;         // backup power
  improvePowerFactor: boolean;   // efficiency improvement
  
  estimatedCost?: number;
  estimatedDuration?: number;    // months
}

export interface ExpandPowerAction extends BaseAction {
  type: ActionType.EXPAND_POWER;
  category: ActionCategory.CONSTRUCTION;
  params: ExpandPowerParams;
}

// === UPGRADE COOLING ===
export interface UpgradeCoolingParams {
  datacenterId: string;
  newCoolingType: CoolingType;
  additionalCapacity?: number;
  
  // Efficiency improvements
  targetPUEImprovement: number;  // expected PUE reduction
  
  // Implementation
  phaseUpgrade: boolean;         // do it in phases vs all at once
  estimatedCost?: number;
  estimatedDuration?: number;    // months
  estimatedDowntime?: number;    // hours
}

export interface UpgradeCoolingAction extends BaseAction {
  type: ActionType.UPGRADE_COOLING;
  category: ActionCategory.CONSTRUCTION;
  params: UpgradeCoolingParams;
}

// Union type for all infrastructure actions
export type InfrastructureAction = 
  | BuildDatacenterAction
  | RetrofitDatacenterAction  
  | DecommissionDatacenterAction
  | ExpandPowerAction
  | UpgradeCoolingAction;