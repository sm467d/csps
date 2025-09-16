export var DCStatus;
(function (DCStatus) {
    DCStatus["PLANNING"] = "planning";
    DCStatus["CONSTRUCTION"] = "construction";
    DCStatus["OPERATIONAL"] = "operational";
    DCStatus["MAINTENANCE"] = "maintenance";
    DCStatus["DECOMMISSIONING"] = "decommissioning";
})(DCStatus || (DCStatus = {}));
export var CoolingType;
(function (CoolingType) {
    CoolingType["AIR"] = "air";
    CoolingType["LIQUID"] = "liquid";
    CoolingType["IMMERSION"] = "immersion";
})(CoolingType || (CoolingType = {}));
export var RedundancyLevel;
(function (RedundancyLevel) {
    RedundancyLevel["N"] = "N";
    RedundancyLevel["N_PLUS_1"] = "N+1";
    RedundancyLevel["N_PLUS_2"] = "N+2";
    RedundancyLevel["N_PLUS_3"] = "N+3";
    RedundancyLevel["N_PLUS_4"] = "N+4";
})(RedundancyLevel || (RedundancyLevel = {}));
export var NetworkTier;
(function (NetworkTier) {
    NetworkTier["TIER_I"] = "tier_1";
    NetworkTier["TIER_II"] = "tier_2";
    NetworkTier["TIER_III"] = "tier_3";
    NetworkTier["TIER_IV"] = "tier_4";
    NetworkTier["TIER_V"] = "tier_5";
})(NetworkTier || (NetworkTier = {}));
//# sourceMappingURL=datacenter.js.map