export var ActionType;
(function (ActionType) {
    // Infrastructure
    ActionType["BUILD_DATACENTER"] = "build_datacenter";
    ActionType["RETROFIT_DATACENTER"] = "retrofit_datacenter";
    ActionType["DECOMMISSION_DATACENTER"] = "decommission_datacenter";
    ActionType["EXPAND_POWER"] = "expand_power";
    ActionType["UPGRADE_COOLING"] = "upgrade_cooling";
    // Operations  
    ActionType["DEPLOY_RACKS"] = "deploy_racks";
    ActionType["DECOMMISSION_RACKS"] = "decommission_racks";
    ActionType["SET_REGIONAL_PRICING"] = "set_regional_pricing";
    ActionType["SET_GLOBAL_PRICING"] = "set_global_pricing";
    ActionType["SCHEDULE_MAINTENANCE"] = "schedule_maintenance";
    ActionType["TOGGLE_COLOCATION"] = "toggle_colocation";
    // Strategic
    ActionType["START_RESEARCH"] = "start_research";
    ActionType["SET_BUDGET_ALLOCATION"] = "set_budget_allocation";
    ActionType["ENTER_REGION"] = "enter_region";
    ActionType["EXIT_REGION"] = "exit_region";
    // Financial
    ActionType["TAKE_LOAN"] = "take_loan";
    ActionType["REPAY_LOAN"] = "repay_loan";
    ActionType["BUY_CARBON_CREDITS"] = "buy_carbon_credits";
    ActionType["HEDGE_POWER_PRICE"] = "hedge_power_price";
})(ActionType || (ActionType = {}));
export var ActionStatus;
(function (ActionStatus) {
    ActionStatus["QUEUED"] = "queued";
    ActionStatus["IN_PROGRESS"] = "in_progress";
    ActionStatus["COMPLETED"] = "completed";
    ActionStatus["FAILED"] = "failed";
    ActionStatus["CANCELLED"] = "cancelled";
})(ActionStatus || (ActionStatus = {}));
export var ActionCategory;
(function (ActionCategory) {
    ActionCategory["IMMEDIATE"] = "immediate";
    ActionCategory["CONSTRUCTION"] = "construction";
    ActionCategory["RESEARCH"] = "research";
    ActionCategory["SCHEDULED"] = "scheduled"; // executes at future tick
})(ActionCategory || (ActionCategory = {}));
//# sourceMappingURL=base.js.map