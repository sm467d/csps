export * from './base';
export * from './infrastructure';
export * from './operations';
export * from './strategic';
export * from './financial';
import { InfrastructureAction } from './infrastructure';
import { OperationsAction } from './operations';
import { StrategicAction } from './strategic';
import { FinancialAction } from './financial';
export type Action = InfrastructureAction | OperationsAction | StrategicAction | FinancialAction;
export declare const ACTION_CATEGORIES: {
    readonly INFRASTRUCTURE: readonly ["BUILD_DATACENTER", "RETROFIT_DATACENTER", "DECOMMISSION_DATACENTER", "EXPAND_POWER", "UPGRADE_COOLING"];
    readonly OPERATIONS: readonly ["DEPLOY_RACKS", "DECOMMISSION_RACKS", "SET_REGIONAL_PRICING", "SET_GLOBAL_PRICING", "SCHEDULE_MAINTENANCE", "TOGGLE_COLOCATION"];
    readonly STRATEGIC: readonly ["START_RESEARCH", "SET_BUDGET_ALLOCATION", "ENTER_REGION", "EXIT_REGION"];
    readonly FINANCIAL: readonly ["TAKE_LOAN", "REPAY_LOAN", "BUY_CARBON_CREDITS", "HEDGE_POWER_PRICE"];
};
export type ActionsByCategory<T extends keyof typeof ACTION_CATEGORIES> = Extract<Action, {
    type: typeof ACTION_CATEGORIES[T][number];
}>;
export declare const EXECUTION_PATTERNS: {
    readonly IMMEDIATE: readonly ["DEPLOY_RACKS", "DECOMMISSION_RACKS", "SET_REGIONAL_PRICING", "SET_GLOBAL_PRICING", "SET_BUDGET_ALLOCATION", "TOGGLE_COLOCATION", "REPAY_LOAN", "BUY_CARBON_CREDITS"];
    readonly CONSTRUCTION: readonly ["BUILD_DATACENTER", "RETROFIT_DATACENTER", "DECOMMISSION_DATACENTER", "EXPAND_POWER", "UPGRADE_COOLING", "ENTER_REGION", "EXIT_REGION"];
    readonly RESEARCH: readonly ["START_RESEARCH"];
    readonly SCHEDULED: readonly ["SCHEDULE_MAINTENANCE", "TAKE_LOAN", "HEDGE_POWER_PRICE"];
};
//# sourceMappingURL=index.d.ts.map