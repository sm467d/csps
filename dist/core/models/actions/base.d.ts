import { GeographicalRegion } from '../initialization';
export declare enum ActionType {
    BUILD_DATACENTER = "build_datacenter",
    RETROFIT_DATACENTER = "retrofit_datacenter",
    DECOMMISSION_DATACENTER = "decommission_datacenter",
    EXPAND_POWER = "expand_power",
    UPGRADE_COOLING = "upgrade_cooling",
    DEPLOY_RACKS = "deploy_racks",
    DECOMMISSION_RACKS = "decommission_racks",
    SET_REGIONAL_PRICING = "set_regional_pricing",
    SET_GLOBAL_PRICING = "set_global_pricing",
    SCHEDULE_MAINTENANCE = "schedule_maintenance",
    TOGGLE_COLOCATION = "toggle_colocation",
    START_RESEARCH = "start_research",
    SET_BUDGET_ALLOCATION = "set_budget_allocation",
    ENTER_REGION = "enter_region",
    EXIT_REGION = "exit_region",
    TAKE_LOAN = "take_loan",
    REPAY_LOAN = "repay_loan",
    BUY_CARBON_CREDITS = "buy_carbon_credits",
    HEDGE_POWER_PRICE = "hedge_power_price"
}
export declare enum ActionStatus {
    QUEUED = "queued",
    IN_PROGRESS = "in_progress",
    COMPLETED = "completed",
    FAILED = "failed",
    CANCELLED = "cancelled"
}
export declare enum ActionCategory {
    IMMEDIATE = "immediate",// executes instantly
    CONSTRUCTION = "construction",// takes months to complete
    RESEARCH = "research",// R&D projects
    SCHEDULED = "scheduled"
}
export interface ActionRequirements {
    cash?: number;
    researchCompleted?: string[];
    regionPresence?: GeographicalRegion;
    datacenterOperational?: string;
    minimumReputation?: number;
}
export interface ActionResult {
    success: boolean;
    message?: string;
    effectsApplied?: string[];
    refund?: number;
}
export interface BaseAction {
    id: string;
    type: ActionType;
    category: ActionCategory;
    playerId: string;
    queuedAt: number;
    startedAt?: number;
    completesAt?: number;
    duration: number;
    requirements: ActionRequirements;
    status: ActionStatus;
    progress: number;
    result?: ActionResult;
    displayName: string;
    description: string;
    canCancel: boolean;
    cancellationPenalty?: number;
}
//# sourceMappingURL=base.d.ts.map