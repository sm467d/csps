import { ActionStatus } from '../models/actions/index.js';
import { RackType } from '../models/rack.js';
import { REGION_GRIDS } from '../models/gamestate/form-factors.js';
export class StateManager {
    state;
    constructor(initialState) {
        this.state = this.cloneState(initialState);
    }
    // Get current state (immutable)
    getState() {
        return this.cloneState(this.state);
    }
    // Update state (creates new state)
    setState(newState) {
        this.state = this.cloneState(newState);
    }
    // === COMPANY MUTATIONS ===
    updateCompanyCash(delta) {
        this.state.player.cash += delta;
    }
    setBudgetAllocation(capex, opex, rnd) {
        if (Math.abs(capex + opex + rnd - 100) > 0.01) {
            throw new Error('Budget allocation must sum to 100%');
        }
        this.state.player.budgetAllocation = { capex, opex, rnd };
    }
    updateCompanyMetrics(metrics) {
        Object.assign(this.state.player, metrics);
    }
    // === DATACENTER MUTATIONS ===
    addDatacenter(datacenter) {
        this.state.datacenters.push(datacenter);
        // If datacenter has grid position, update grid state
        if (datacenter.gridPosition && datacenter.formFactor) {
            this.placeDatacenterOnGrid(datacenter.region, datacenter.id, datacenter.gridPosition, datacenter.footprint || { width: 2, height: 2 });
        }
    }
    updateDatacenter(id, updates) {
        const dc = this.state.datacenters.find(d => d.id === id);
        if (!dc)
            throw new Error(`Datacenter ${id} not found`);
        Object.assign(dc, updates);
    }
    removeDatacenter(id) {
        this.state.datacenters = this.state.datacenters.filter(dc => dc.id !== id);
    }
    // === RACK MUTATIONS ===
    deployRacks(datacenterId, racks) {
        const dc = this.state.datacenters.find(d => d.id === datacenterId);
        if (!dc)
            throw new Error(`Datacenter ${datacenterId} not found`);
        // Store the actual rack objects in state (need to add this to gamestate)
        if (!this.state.racks) {
            this.state.racks = [];
        }
        this.state.racks.push(...racks);
        // Add rack IDs to datacenter
        dc.deployedRacks.push(...racks.map(r => r.id));
        // Update datacenter capacity based on new racks
        this.recalculateDatacenterCapacity(datacenterId);
    }
    decommissionRacks(datacenterId, rackIds) {
        const dc = this.state.datacenters.find(d => d.id === datacenterId);
        if (!dc)
            throw new Error(`Datacenter ${datacenterId} not found`);
        dc.deployedRacks = dc.deployedRacks.filter(id => !rackIds.includes(id));
        this.recalculateDatacenterCapacity(datacenterId);
    }
    recalculateDatacenterCapacity(datacenterId) {
        const dc = this.state.datacenters.find(d => d.id === datacenterId);
        if (!dc)
            return;
        // Get actual racks from state
        const dcRacks = this.state.racks?.filter(r => dc.deployedRacks.includes(r.id)) || [];
        let cpuRacks = 0;
        let gpuRacks = 0;
        let storageRacks = 0;
        let totalVcpu = 0;
        let totalGpu = 0;
        let totalStorage = 0;
        let totalPowerKW = 0; // Track total power consumption
        // Count actual rack types and calculate capacity
        dcRacks.forEach(rack => {
            if (rack && rack.rackSpec) {
                if (rack.rackSpec.type === RackType.CPU) {
                    cpuRacks++;
                    totalVcpu += rack.rackSpec.coresPerRack;
                    totalPowerKW += rack.rackSpec.resources?.powerKW || 24;
                }
                else if (rack.rackSpec.type === RackType.GPU) {
                    gpuRacks++;
                    totalGpu += rack.rackSpec.coresPerRack;
                    totalPowerKW += rack.rackSpec.resources?.powerKW || 20;
                }
                else if (rack.rackSpec.type === RackType.STORAGE) {
                    storageRacks++;
                    totalStorage += rack.rackSpec.storageCapacityTB || 240; // Default 240TB if not specified
                    totalPowerKW += rack.rackSpec.resources?.powerKW || 5;
                }
            }
            else if (rack && rack.config) {
                // Handle the other rack format (test format)
                totalVcpu += rack.config.vcpu || 0;
                totalGpu += rack.config.gpu || 0;
                totalStorage += rack.config.storage || 0;
                // Estimate power for test format
                totalPowerKW += (rack.config.vcpu || 0) * 0.5 + (rack.config.gpu || 0) * 2.5 + (rack.config.storage || 0) * 0.02;
            }
        });
        dc.totalCapacity = {
            vcpu: totalVcpu,
            gpu: totalGpu,
            storage: totalStorage
        };
        // Update power based on actual rack deployment
        if (dc.power) {
            // Convert KW to MW and add 20% overhead for cooling/infrastructure
            dc.power.deployedMW = (totalPowerKW / 1000) * 1.2;
        }
        // If utilization is 0, set to default operational level
        if (dc.utilizationPercent === 0) {
            dc.utilizationPercent = 70; // Default 70% utilization when operational
        }
        dc.availableCapacity = {
            vcpu: dc.totalCapacity.vcpu * (dc.utilizationPercent / 100),
            gpu: dc.totalCapacity.gpu * (dc.utilizationPercent / 100),
            storage: dc.totalCapacity.storage * (dc.utilizationPercent / 100)
        };
    }
    // === MARKET MUTATIONS ===
    updateRegionalMarket(region, updates) {
        const market = this.state.regionalMarkets.find(m => m.region === region);
        if (!market)
            throw new Error(`Regional market ${region} not found`);
        Object.assign(market, updates);
    }
    setRegionalPricing(region, vcpu, gpu, storage, egress) {
        const market = this.state.regionalMarkets.find(m => m.region === region);
        if (!market)
            throw new Error(`Regional market ${region} not found`);
        // Store pricing in the market state with both naming conventions
        market.pricing = {
            vcpuPrice: vcpu,
            gpuPrice: gpu,
            storagePrice: storage,
            egressPrice: egress
        };
    }
    // === RESEARCH MUTATIONS ===
    startResearch(nodeId) {
        const node = this.state.research.nodes.find(n => n.id === nodeId);
        if (!node)
            throw new Error(`Research node ${nodeId} not found`);
        // Check if already active or completed
        if (this.state.research.activeProjects.includes(nodeId)) {
            return; // Already researching this node
        }
        if (node.status === 'completed') {
            return; // Already completed
        }
        node.status = 'in_progress';
        node.progress = 0;
        this.state.research.activeProjects.push(nodeId);
    }
    updateResearchProgress(nodeId, progress) {
        const node = this.state.research.nodes.find(n => n.id === nodeId);
        if (!node)
            return;
        node.progress = Math.min(100, progress);
        if (node.progress >= 100) {
            node.status = 'completed';
            this.state.research.activeProjects = this.state.research.activeProjects.filter(id => id !== nodeId);
        }
    }
    // === ACTION QUEUE MUTATIONS ===
    queueAction(action) {
        this.state.pendingActions.push(action);
    }
    updateActionStatus(actionId, status, progress) {
        const action = this.state.pendingActions.find(a => a.id === actionId);
        if (!action)
            return;
        action.status = status;
        if (progress !== undefined) {
            action.progress = progress;
        }
    }
    updateAction(actionId, updates) {
        const action = this.state.pendingActions.find(a => a.id === actionId);
        if (!action)
            return;
        Object.assign(action, updates);
    }
    removeCompletedActions() {
        this.state.pendingActions = this.state.pendingActions.filter(a => a.status !== ActionStatus.COMPLETED && a.status !== ActionStatus.FAILED);
    }
    // === GAME TIME MUTATIONS ===
    advanceTime() {
        this.state.currentTick++;
        // Assuming 30 ticks = 1 month
        if (this.state.currentTick % 30 === 0) {
            this.state.gameTime.months++;
            if (this.state.gameTime.months >= 12) {
                this.state.gameTime.months = 0;
                this.state.gameTime.years++;
            }
        }
    }
    // === UTILITY ===
    cloneState(state) {
        // Deep clone to ensure immutability
        const cloned = JSON.parse(JSON.stringify(state));
        // Restore Sets that were serialized as arrays
        if (cloned.research?.completedNodes && Array.isArray(cloned.research.completedNodes)) {
            cloned.research.completedNodes = new Set(cloned.research.completedNodes);
        }
        if (cloned.research?.availableNodes && Array.isArray(cloned.research.availableNodes)) {
            cloned.research.availableNodes = new Set(cloned.research.availableNodes);
        }
        return cloned;
    }
    // Validation helpers
    canAfford(cost) {
        return this.state.player.cash >= cost;
    }
    hasDatacenter(id) {
        return this.state.datacenters.some(dc => dc.id === id);
    }
    hasResearch(nodeId) {
        const node = this.state.research.nodes.find(n => n.id === nodeId);
        return node?.status === 'completed';
    }
    // === MISSING METHODS FOR TESTS ===
    // Get player state
    getPlayer() {
        return this.cloneState(this.state).player;
    }
    // Get specific regional market
    getRegionalMarket(region) {
        const market = this.state.regionalMarkets.find(m => m.region === region);
        return market ? JSON.parse(JSON.stringify(market)) : null;
    }
    // Batch state updates
    updateState(callback) {
        callback(this.state);
    }
    // Financial operations
    spendCash(amount) {
        if (!this.canAfford(amount)) {
            return false;
        }
        this.state.player.cash -= amount;
        return true;
    }
    addCash(amount) {
        this.state.player.cash += amount;
    }
    // Action management
    updateActionProgress(actionId, progress) {
        const action = this.state.pendingActions.find(a => a.id === actionId);
        if (action) {
            action.progress = progress;
        }
    }
    removeAction(actionId) {
        this.state.pendingActions = this.state.pendingActions.filter(a => a.id !== actionId);
    }
    getActionsByStatus(status) {
        return this.state.pendingActions.filter(a => a.status === status);
    }
    // Infrastructure management
    updateDatacenterStatus(id, status) {
        const dc = this.state.datacenters.find(d => d.id === id);
        if (dc) {
            dc.status = status;
        }
    }
    getDatacenter(id) {
        const dc = this.state.datacenters.find(d => d.id === id);
        return dc ? JSON.parse(JSON.stringify(dc)) : null;
    }
    getDatacentersByRegion(region) {
        return this.state.datacenters
            .filter(dc => dc.region === region)
            .map(dc => JSON.parse(JSON.stringify(dc)));
    }
    // Research management
    isResearchCompleted(nodeIds) {
        if (nodeIds.length === 0)
            return true;
        // Ensure completedNodes is a Set
        if (this.state.research?.completedNodes) {
            // Convert to Set if it's an array (from JSON deserialization)
            if (Array.isArray(this.state.research.completedNodes)) {
                this.state.research.completedNodes = new Set(this.state.research.completedNodes);
            }
            if (this.state.research.completedNodes instanceof Set) {
                return nodeIds.every(id => this.state.research.completedNodes.has(id));
            }
        }
        // Fallback to nodes array
        if (this.state.research?.nodes) {
            return nodeIds.every(nodeId => {
                const node = this.state.research.nodes.find(n => n.id === nodeId);
                return node?.status === 'completed';
            });
        }
        return false;
    }
    // Regional presence
    hasRegionalPresence(region) {
        return this.state.datacenters.some(dc => dc.region === region && dc.status === 'operational');
    }
    // === GRID MANAGEMENT ===
    initializeGrids() {
        if (!this.state.regionGrids) {
            this.state.regionGrids = new Map();
        }
        for (const [regionKey, dimensions] of Object.entries(REGION_GRIDS)) {
            const grid = {
                occupied: Array(dimensions.height).fill(null).map(() => Array(dimensions.width).fill(false)),
                datacenterIds: Array(dimensions.height).fill(null).map(() => Array(dimensions.width).fill(null))
            };
            this.state.regionGrids.set(regionKey, grid);
        }
    }
    getRegionGrid(region) {
        if (!this.state.regionGrids) {
            this.initializeGrids();
        }
        return this.state.regionGrids?.get(region) || null;
    }
    canPlaceDatacenter(region, position, footprint) {
        const grid = this.getRegionGrid(region);
        if (!grid)
            return false;
        // Check bounds
        if (position.x < 0 || position.y < 0)
            return false;
        if (position.x + footprint.width > grid.occupied[0].length)
            return false;
        if (position.y + footprint.height > grid.occupied.length)
            return false;
        // Check if all tiles are free
        for (let y = position.y; y < position.y + footprint.height; y++) {
            for (let x = position.x; x < position.x + footprint.width; x++) {
                if (grid.occupied[y][x])
                    return false;
            }
        }
        return true;
    }
    placeDatacenterOnGrid(region, datacenterId, position, footprint) {
        if (!this.canPlaceDatacenter(region, position, footprint)) {
            return false;
        }
        const grid = this.getRegionGrid(region);
        if (!grid)
            return false;
        // Mark tiles as occupied
        for (let y = position.y; y < position.y + footprint.height; y++) {
            for (let x = position.x; x < position.x + footprint.width; x++) {
                grid.occupied[y][x] = true;
                grid.datacenterIds[y][x] = datacenterId;
            }
        }
        return true;
    }
    removeDatacenterFromGrid(region, datacenterId) {
        const grid = this.getRegionGrid(region);
        if (!grid)
            return;
        // Clear all tiles occupied by this datacenter
        for (let y = 0; y < grid.occupied.length; y++) {
            for (let x = 0; x < grid.occupied[0].length; x++) {
                if (grid.datacenterIds[y][x] === datacenterId) {
                    grid.occupied[y][x] = false;
                    grid.datacenterIds[y][x] = null;
                }
            }
        }
    }
}
//# sourceMappingURL=StateManager.js.map