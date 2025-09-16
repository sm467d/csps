import { GeographicalRegion } from '../initialization';
import { FormFactorType } from './form-factors';

export enum DCStatus {
  PLANNING = 'planning',
  CONSTRUCTION = 'construction',
  OPERATIONAL = 'operational',
  MAINTENANCE = 'maintenance',
  DECOMMISSIONING = 'decommissioning'
}

export enum CoolingType {
  AIR = 'air',
  LIQUID = 'liquid',
  IMMERSION = 'immersion'
}

export enum RedundancyLevel {
  N = 'N',
  N_PLUS_1 = 'N+1',
  N_PLUS_2 = 'N+2',
  N_PLUS_3 = 'N+3',
  N_PLUS_4 = 'N+4'
}

export enum NetworkTier {
  TIER_I = 'tier_1',
  TIER_II = 'tier_2',
  TIER_III = 'tier_3',
  TIER_IV = 'tier_4',
  TIER_V = 'tier_5'
}

export interface DataCenter {
  id: string;
  name: string;
  region: GeographicalRegion;
  status: DCStatus;
  
  // Form factor and grid placement
  formFactor?: FormFactorType;
  generation?: number;
  gridPosition?: { x: number; y: number };
  footprint?: { width: number; height: number };
  
  // Power infrastructure
  power: {
    provisionedMW: number; // contracted power capacity
    deployedMW: number;    // usable power for compute (provisioned minus cooling/infra)
  };
  
  // Cooling infrastructure
  cooling: {
    type: CoolingType;
    capacity: number; // cooling capacity (units inferred from type)
  };
  
  // Space layout
  space: {
    totalTiles: number;  // total datacenter size
    serverTiles: number; // tiles available for server deployment
  };
  
  // Infrastructure design
  redundancy: RedundancyLevel;
  networkTier: NetworkTier;
  automationLevel: number; // 0-100%, affects OpEx reduction
  
  // Operational metrics
  utilizationPercent: number;
  pue: number; // Power Usage Effectiveness
  slaScore: number;
  
  // Rack deployment
  maxRackSlots: number;        // total rack slots available (calculated from space)
  deployedRacks: string[];     // deployed rack IDs
  
  // Calculated capacity (from deployed racks)
  totalCapacity: {
    vcpu: number;        // total vCPU capacity from CPU racks
    gpu: number;         // total GPU capacity from GPU racks
    storage: number;     // total storage capacity from Storage racks (TB)
  };
  
  // Available capacity (total * utilization)
  availableCapacity: {
    vcpu: number;
    gpu: number;
    storage: number;
  };
  
  // Economics
  buildCost: number;
  monthlyCost: number;
  monthlyRevenue: number;
  
  // Timing
  constructionStarted?: Date;
  constructionCompleted?: Date;
  constructionDuration: number; // months
  
  // Additional operational
  coloSlots: number;
  incidents: number; // recent incidents affecting SLA
}