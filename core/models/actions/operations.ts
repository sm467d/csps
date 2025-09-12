import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';
import { RackType } from '../rack';

// === DEPLOY RACKS ===
export interface DeployRacksParams {
  datacenterId: string;
  
  // Rack deployment specification
  rackDeployment: {
    cpuRacks: number;       // number of CPU racks to deploy
    gpuRacks: number;       // number of GPU racks to deploy  
    storageRacks: number;   // number of storage racks to deploy
  };
  
  // Hardware generation preferences (if multiple available)
  preferredGenerations?: {
    cpu?: number;
    gpu?: number;
    storage?: number;
  };
  
  // Deployment strategy
  strategy: 'immediate' | 'phased';    // immediate vs phased deployment
  phaseDuration?: number;              // months for phased deployment
  
  // Calculated constraints (populated by validation)
  maxDeployable?: {
    cpuRacks: number;
    gpuRacks: number;
    storageRacks: number;
  };
  
  // Cost estimates
  estimatedHardwareCost?: number;
  estimatedDeploymentTime?: number;    // weeks
}

export interface DeployRacksAction extends BaseAction {
  type: ActionType.DEPLOY_RACKS;
  category: ActionCategory.IMMEDIATE;
  params: DeployRacksParams;
}

// === DECOMMISSION RACKS ===
export interface DecommissionRacksParams {
  datacenterId: string;
  racksToDecommission: string[];  // rack IDs to decommission
  
  // Decommission strategy
  strategy: 'immediate' | 'graceful';
  migrationPlan?: {
    targetDatacenters: string[];   // where to migrate workloads
    estimatedMigrationTime: number; // weeks
  };
  
  // Asset recovery
  sellHardware: boolean;
  estimatedRecoveryValue?: number;
}

export interface DecommissionRacksAction extends BaseAction {
  type: ActionType.DECOMMISSION_RACKS;
  category: ActionCategory.IMMEDIATE;
  params: DecommissionRacksParams;
}

// === REGIONAL PRICING ===
export interface SetRegionalPricingParams {
  region: GeographicalRegion;
  
  // Service pricing (per unit per month)
  pricing: {
    vcpuPrice: number;      // $ per vCPU per month
    gpuPrice: number;       // $ per GPU unit per month  
    storagePrice: number;   // $ per TB per month
    egressPrice: number;    // $ per GB egress
  };
  
  // Pricing strategy
  strategy: 'immediate' | 'phased';
  phaseInMonths?: number;     // for phased rollout
  
  // Market intelligence (populated by system)
  competitorPricing?: {
    vcpuRange: [number, number];
    gpuRange: [number, number];
    storageRange: [number, number];
  };
  
  expectedDemandChange?: number; // % change in demand
}

export interface SetRegionalPricingAction extends BaseAction {
  type: ActionType.SET_REGIONAL_PRICING;
  category: ActionCategory.IMMEDIATE;
  params: SetRegionalPricingParams;
}

// === GLOBAL PRICING ===
export interface SetGlobalPricingParams {
  // Apply same pricing to all regions
  globalPricing: {
    vcpuPrice: number;
    gpuPrice: number;
    storagePrice: number;
    egressPrice: number;
  };
  
  // Regional adjustments (multipliers)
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

// === SCHEDULE MAINTENANCE ===
export interface ScheduleMaintenanceParams {
  datacenterId: string;
  
  // Maintenance type
  maintenanceType: 'routine' | 'emergency' | 'upgrade' | 'inspection';
  
  // Scheduling
  scheduledStart: number;     // game tick to start
  estimatedDuration: number;  // hours
  
  // Impact mitigation
  mitigationStrategy: 'none' | 'load_balance' | 'failover';
  failoverDatacenters?: string[]; // DC IDs to handle traffic
  
  // Customer communication
  advanceNoticeHours: number;
  maintenanceWindow: 'peak' | 'off_peak' | 'custom';
  
  // Cost and impact estimates
  estimatedCost?: number;
  estimatedSLAImpact?: number;    // SLA score reduction
  estimatedRevenueImpact?: number; // lost revenue during downtime
}

export interface ScheduleMaintenanceAction extends BaseAction {
  type: ActionType.SCHEDULE_MAINTENANCE;
  category: ActionCategory.SCHEDULED;
  params: ScheduleMaintenanceParams;
}

// === TOGGLE COLOCATION ===
export interface ToggleColocationParams {
  datacenterId: string;
  
  // Colocation settings
  enableColocation: boolean;
  
  // If enabling
  coloConfiguration?: {
    slotsToOffer: number;       // number of colocation slots
    pricePerSlot: number;       // $ per month per slot
    minimumCommitment: number;  // months
    
    // Service levels
    providePower: boolean;
    provideCooling: boolean;
    provideSecurity: boolean;
    provideNetworking: boolean;
    
    // Screening criteria
    creditCheckRequired: boolean;
    industryRestrictions: string[]; // industries not allowed
  };
  
  // Revenue projections
  expectedUtilization?: number;   // % of slots expected to fill
  projectedMonthlyRevenue?: number;
}

export interface ToggleColocationAction extends BaseAction {
  type: ActionType.TOGGLE_COLOCATION;
  category: ActionCategory.IMMEDIATE;
  params: ToggleColocationParams;
}

// Union type for all operations actions
export type OperationsAction = 
  | DeployRacksAction
  | DecommissionRacksAction
  | SetRegionalPricingAction
  | SetGlobalPricingAction  
  | ScheduleMaintenanceAction
  | ToggleColocationAction;