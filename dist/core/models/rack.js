export var RackType;
(function (RackType) {
    RackType["CPU"] = "cpu";
    RackType["GPU"] = "gpu";
    RackType["STORAGE"] = "storage";
})(RackType || (RackType = {}));
// Base rack specifications (before research modifications)
export const BASE_RACK_SPECS = {
    [RackType.CPU]: {
        coresPerRack: 48, // 48 CPU cores per rack
        performance: {
            computeUnits: 4800, // 48 cores * 100 units each
            efficiency: 1.0,
            reliability: 0.95
        },
        resources: {
            powerKW: 24, // 48 cores * 0.5kW each
            spaceTiles: 5, // 48 cores * 0.1 tiles each (rack density)
            coolingUnits: 14, // 48 cores * 0.3 units each
            networkBandwidth: 48 // 48 cores * 1.0 Gbps each
        },
        economics: {
            buildCost: 24000, // Reduced from 48k to 24k
            monthlyOpex: 1200, // Reduced from 2400 to 1200
            lifespan: 36
        }
    },
    [RackType.GPU]: {
        coresPerRack: 8, // 8 GPU cores per rack (GPUs are larger)
        performance: {
            computeUnits: 4000, // 8 cores * 500 units each
            efficiency: 0.8,
            reliability: 0.90
        },
        resources: {
            powerKW: 20, // 8 cores * 2.5kW each
            spaceTiles: 2, // 8 cores * 0.2 tiles each (dense GPU rack)
            coolingUnits: 16, // 8 cores * 2.0 units each
            networkBandwidth: 40 // 8 cores * 5.0 Gbps each
        },
        economics: {
            buildCost: 20000, // Reduced from 40k to 20k
            monthlyOpex: 800, // Reduced from 1600 to 800
            lifespan: 24
        }
    },
    [RackType.STORAGE]: {
        coresPerRack: 24, // 24 storage cores per rack
        storageCapacityTB: 240, // 240TB per storage rack (10TB per core)
        performance: {
            computeUnits: 240, // 24 cores * 10 units each
            efficiency: 2.0,
            reliability: 0.98
        },
        resources: {
            powerKW: 5, // 24 cores * 0.2kW each
            spaceTiles: 7, // 24 cores * 0.3 tiles each (drives take space)
            coolingUnits: 3, // 24 cores * 0.1 units each
            networkBandwidth: 48 // 24 cores * 2.0 Gbps each
        },
        economics: {
            buildCost: 6000, // Reduced from 12k to 6k
            monthlyOpex: 300, // Reduced from 600 to 300
            lifespan: 48
        }
    }
};
//# sourceMappingURL=rack.js.map