import { GeographicalRegion } from '../initialization';

export enum ActionType {
  // Infrastructure
  BUILD_DATACENTER = 'build_datacenter',
  RETROFIT_DATACENTER = 'retrofit_datacenter', 
  DECOMMISSION_DATACENTER = 'decommission_datacenter',
  EXPAND_POWER = 'expand_power',
  UPGRADE_COOLING = 'upgrade_cooling',
  
  // Operations  
  DEPLOY_RACKS = 'deploy_racks',
  DECOMMISSION_RACKS = 'decommission_racks',
  SET_REGIONAL_PRICING = 'set_regional_pricing',
  SET_GLOBAL_PRICING = 'set_global_pricing',
  SCHEDULE_MAINTENANCE = 'schedule_maintenance',
  TOGGLE_COLOCATION = 'toggle_colocation',
  
  // Strategic
  START_RESEARCH = 'start_research',
  SET_BUDGET_ALLOCATION = 'set_budget_allocation',
  ENTER_REGION = 'enter_region',
  EXIT_REGION = 'exit_region',
  
  // Financial
  TAKE_LOAN = 'take_loan',
  REPAY_LOAN = 'repay_loan',
  BUY_CARBON_CREDITS = 'buy_carbon_credits',
  HEDGE_POWER_PRICE = 'hedge_power_price'
}

export enum ActionStatus {
  QUEUED = 'queued',
  IN_PROGRESS = 'in_progress', 
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum ActionCategory {
  IMMEDIATE = 'immediate',     // executes instantly
  CONSTRUCTION = 'construction', // takes months to complete
  RESEARCH = 'research',       // R&D projects
  SCHEDULED = 'scheduled'      // executes at future tick
}

export interface ActionRequirements {
  cash?: number;
  researchCompleted?: string[];  // research node IDs
  regionPresence?: GeographicalRegion;
  datacenterOperational?: string; // datacenter ID
  minimumReputation?: number;
}

export interface ActionResult {
  success: boolean;
  message?: string;
  effectsApplied?: string[];  // description of what changed
  refund?: number;           // partial refund on cancellation
}

export interface BaseAction {
  id: string;
  type: ActionType;
  category: ActionCategory;
  playerId: string;
  
  // Timing
  queuedAt: number;          // tick when queued
  startedAt?: number;        // tick when execution began
  completesAt?: number;      // tick when will complete
  duration: number;          // ticks to complete (0 for immediate)
  
  // Prerequisites
  requirements: ActionRequirements;
  
  // Status tracking
  status: ActionStatus;
  progress: number;          // 0-100%
  
  // Execution results
  result?: ActionResult;
  
  // Metadata
  displayName: string;
  description: string;
  canCancel: boolean;
  cancellationPenalty?: number; // % of cost lost if cancelled
}