// Re-export all action types and interfaces
export * from './base';
export * from './infrastructure';
export * from './operations';
export * from './strategic';
export * from './financial';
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
};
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
};
//# sourceMappingURL=index.js.map