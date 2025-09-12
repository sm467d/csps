// Re-export all action types and interfaces
export * from './base';
export * from './infrastructure';
export * from './operations';
export * from './strategic';
export * from './financial';

// Import action types for union
import { InfrastructureAction } from './infrastructure';
import { OperationsAction } from './operations';
import { StrategicAction } from './strategic';
import { FinancialAction } from './financial';

// Master union type for all possible actions
export type Action = 
  | InfrastructureAction
  | OperationsAction
  | StrategicAction
  | FinancialAction;

// Action categories for filtering/organization
export const ACTION_CATEGORIES = {
  INFRASTRUCTURE: [
    'BUILD_DATACENTER',
    'RETROFIT_DATACENTER', 
    'DECOMMISSION_DATACENTER',
    'EXPAND_POWER',
    'UPGRADE_COOLING'
  ],
  OPERATIONS: [
    'DEPLOY_RACKS',
    'DECOMMISSION_RACKS',
    'SET_REGIONAL_PRICING',
    'SET_GLOBAL_PRICING',
    'SCHEDULE_MAINTENANCE',
    'TOGGLE_COLOCATION'
  ],
  STRATEGIC: [
    'START_RESEARCH',
    'SET_BUDGET_ALLOCATION',
    'ENTER_REGION',
    'EXIT_REGION'
  ],
  FINANCIAL: [
    'TAKE_LOAN',
    'REPAY_LOAN',
    'BUY_CARBON_CREDITS',
    'HEDGE_POWER_PRICE'
  ]
} as const;

// Helper types for action filtering
export type ActionsByCategory<T extends keyof typeof ACTION_CATEGORIES> = 
  Extract<Action, { type: typeof ACTION_CATEGORIES[T][number] }>;

// Quick reference for action execution patterns
export const EXECUTION_PATTERNS = {
  IMMEDIATE: [
    'DEPLOY_RACKS',
    'DECOMMISSION_RACKS',
    'SET_REGIONAL_PRICING',
    'SET_GLOBAL_PRICING', 
    'SET_BUDGET_ALLOCATION',
    'TOGGLE_COLOCATION',
    'REPAY_LOAN',
    'BUY_CARBON_CREDITS'
  ],
  CONSTRUCTION: [
    'BUILD_DATACENTER',
    'RETROFIT_DATACENTER',
    'DECOMMISSION_DATACENTER', 
    'EXPAND_POWER',
    'UPGRADE_COOLING',
    'ENTER_REGION',
    'EXIT_REGION'
  ],
  RESEARCH: [
    'START_RESEARCH'
  ],
  SCHEDULED: [
    'SCHEDULE_MAINTENANCE',
    'TAKE_LOAN',
    'HEDGE_POWER_PRICE'
  ]
} as const;