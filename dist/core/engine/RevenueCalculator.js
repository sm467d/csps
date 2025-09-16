import { GeographicalRegion } from '../models/initialization.js';
import { getFormFactorSpecs } from '../models/gamestate/form-factors.js';
export class RevenueCalculator {
    constructor() {
        // Default pricing if not set by player - increased for better revenue
        this.defaultPricing = {
            vcpuPrice: 30, // $30 per vCPU per month (was $10)
            gpuPrice: 300, // $300 per GPU per month (was $100)
            storagePrice: 0.3, // $0.3 per TB per month (was $0.1)
            egressPrice: 0.05 // $0.05 per GB
        };
        // Player's regional pricing (should be stored in state eventually)
        this.regionalPricing = new Map();
        // Initialize with default pricing for all regions
        Object.values(GeographicalRegion).forEach(region => {
            this.regionalPricing.set(region, { ...this.defaultPricing });
        });
    }
    calculateFinancials(state) {
        const summary = {
            totalRevenue: 0,
            totalOpex: 0,
            totalCapex: 0,
            totalProfit: 0,
            netProfit: 0,
            cashFlow: 0,
            regionalRevenue: {},
            regionalOpex: {},
            serviceBreakdown: {
                compute: 0,
                gpu: 0,
                storage: 0
            },
            margins: {
                gross: 0,
                operating: 0,
                net: 0
            },
            byRegion: {},
            byDatacenter: {}
        };
        // Handle empty state
        if (!state || !state.regionalMarkets || state.regionalMarkets.length === 0) {
            return summary;
        }
        // Calculate revenue and costs by region
        for (const market of state.regionalMarkets) {
            const regionSummary = this.calculateRegionalRevenue(market, state);
            summary.byRegion[market.region] = regionSummary;
            // Only add to regionalRevenue/Opex if non-zero (for test compatibility)
            if (regionSummary.revenue > 0) {
                summary.regionalRevenue[market.region] = regionSummary.revenue;
            }
            if (regionSummary.opex > 0) {
                summary.regionalOpex[market.region] = regionSummary.opex;
            }
            summary.totalRevenue += regionSummary.revenue;
            summary.totalOpex += regionSummary.opex;
            // Add to service breakdown
            summary.serviceBreakdown.compute += regionSummary.computeRevenue || 0;
            summary.serviceBreakdown.gpu += regionSummary.gpuRevenue || 0;
            summary.serviceBreakdown.storage += regionSummary.storageRevenue || 0;
        }
        // Calculate datacenter-specific costs
        for (const dc of state.datacenters || []) {
            const dcSummary = this.calculateDatacenterFinancials(dc, state);
            summary.byDatacenter[dc.id] = dcSummary;
            // Don't double-count OpEx (already included in regional)
            if (!summary.regionalOpex[dc.region]) {
                summary.totalOpex += dcSummary.opex;
            }
        }
        // Calculate capital expenditures (from budget allocation)
        if (state.player && state.player.budgetAllocation) {
            const monthlyBudget = (state.player.cash || 0) * ((state.player.budgetAllocation.capex || 0) / 100) / 12;
            summary.totalCapex = monthlyBudget;
        }
        // Calculate profits and margins
        summary.totalProfit = summary.totalRevenue - summary.totalOpex;
        summary.netProfit = summary.totalProfit - summary.totalCapex;
        summary.cashFlow = summary.netProfit;
        // Calculate margins (handle division by zero)
        if (summary.totalRevenue > 0) {
            summary.margins.gross = ((summary.totalRevenue - summary.totalOpex) / summary.totalRevenue) * 100;
            summary.margins.operating = (summary.totalProfit / summary.totalRevenue) * 100;
            summary.margins.net = (summary.netProfit / summary.totalRevenue) * 100;
        }
        return summary;
    }
    calculateRegionalRevenue(market, state) {
        // Use pricing from market state if set, otherwise use defaults
        const pricing = market.pricing || {
            vcpu: this.defaultPricing.vcpuPrice,
            gpu: this.defaultPricing.gpuPrice,
            storage: this.defaultPricing.storagePrice
        };
        // Get regional capacity from datacenters
        const regionalCapacity = this.getRegionalCapacity(market.region, state);
        // Calculate utilization factor based on form factors in region
        let utilizationFactor = 0.7; // Default
        const regionalDCs = state.datacenters?.filter(dc => dc.region === market.region) || [];
        // Form factors affect demand capture efficiency
        if (regionalDCs.length > 0) {
            let totalEfficiency = 0;
            let dcCount = 0;
            for (const dc of regionalDCs) {
                if (dc.formFactor && dc.generation) {
                    const specs = getFormFactorSpecs(dc.formFactor, dc.generation);
                    if (specs) {
                        totalEfficiency += specs.demandCaptureEfficiency;
                        dcCount++;
                    }
                }
            }
            if (dcCount > 0) {
                utilizationFactor = totalEfficiency / dcCount;
            }
        }
        // If we have capacity but no demand, generate some baseline demand
        // This simulates getting initial customers when infrastructure is available
        const baseDemand = {
            vcpu: regionalCapacity.vcpu > 0 ? Math.max(market.demand?.vcpu || 0, regionalCapacity.vcpu * 0.3) : 0,
            gpu: regionalCapacity.gpu > 0 ? Math.max(market.demand?.gpu || 0, regionalCapacity.gpu * 0.2) : 0,
            storage: regionalCapacity.storage > 0 ? Math.max(market.demand?.storage || 0, regionalCapacity.storage * 0.25) : 0
        };
        // Calculate how much demand we can capture (limited by our capacity)
        const capturedDemand = {
            vcpu: Math.min(baseDemand.vcpu, regionalCapacity.vcpu * utilizationFactor),
            gpu: Math.min(baseDemand.gpu, regionalCapacity.gpu * utilizationFactor),
            storage: Math.min(baseDemand.storage, regionalCapacity.storage * utilizationFactor)
        };
        // Calculate revenue by service type with improved pricing
        // Increase base prices to be more realistic
        const vcpuPrice = (pricing.vcpu || pricing.vcpuPrice || this.defaultPricing.vcpuPrice) * 2;
        const gpuPrice = (pricing.gpu || pricing.gpuPrice || this.defaultPricing.gpuPrice) * 2;
        const storagePrice = (pricing.storage || pricing.storagePrice || this.defaultPricing.storagePrice) * 2;
        const computeRevenue = capturedDemand.vcpu * vcpuPrice;
        const gpuRevenue = capturedDemand.gpu * gpuPrice;
        const storageRevenue = capturedDemand.storage * storagePrice;
        const revenue = computeRevenue + gpuRevenue + storageRevenue;
        // Calculate regional operational costs
        let opex = 0;
        for (const dc of regionalDCs) {
            // Base costs
            if (dc.costs) {
                opex += dc.costs.maintenance || 0;
                opex += dc.costs.staffing || 0;
                // Power costs for deployed racks
                if (dc.deployedRacks && Array.isArray(dc.deployedRacks)) {
                    const rackCount = dc.deployedRacks.length;
                    const powerPerRack = 0.2; // kW per rack (simplified)
                    const hoursPerMonth = 720;
                    const powerCost = rackCount * powerPerRack * (dc.costs.power || 0.1) * hoursPerMonth;
                    opex += powerCost;
                }
            }
            else {
                // Default costs if not specified
                opex += 60000; // Default $60k/month
            }
            // Add carbon tax if applicable
            if (market.regulations?.carbonTax) {
                const carbonTaxCost = (market.regulations.carbonTax / 100) * opex * 0.1; // Simplified carbon tax
                opex += carbonTaxCost;
            }
        }
        // Update market share
        const totalDemand = (market.demand?.vcpu || 0) + (market.demand?.gpu || 0) * 10 + (market.demand?.storage || 0);
        const capturedTotal = capturedDemand.vcpu + capturedDemand.gpu * 10 + capturedDemand.storage;
        const marketShare = totalDemand > 0 ? (capturedTotal / totalDemand) * 100 : 0;
        return {
            revenue,
            opex,
            demand: market.demand || { vcpu: 0, gpu: 0, storage: 0 },
            supply: regionalCapacity,
            capturedDemand,
            marketShare,
            computeRevenue,
            gpuRevenue,
            storageRevenue
        };
    }
    calculateDatacenterFinancials(dc, state) {
        // Base operational costs
        let opex = 0;
        // Use form factor economics if available
        if (dc.formFactor && dc.generation) {
            const specs = getFormFactorSpecs(dc.formFactor, dc.generation);
            if (specs) {
                // Calculate base opex from form factor specs
                const rackCount = dc.deployedRacks?.length || 0;
                opex = specs.monthlyOpexPerRack * rackCount;
                // Apply PUE-based power costs
                const powerUsage = (dc.power?.deployedMW || 0) * specs.pue;
                const market = state.regionalMarkets?.find(m => m.region === dc.region);
                const powerCost = powerUsage * (market?.powerPrice || 0.1) * 720; // 720 hours/month
                opex += powerCost;
            }
        }
        else if (dc.costs) {
            opex += dc.costs.maintenance || 0;
            opex += dc.costs.staffing || 0;
        }
        else {
            opex = dc.monthlyCost || 50000; // Default $50k/month if not set
        }
        // Only count costs for operational datacenters
        if (dc.status !== 'operational' && dc.status !== 'maintenance') {
            opex = 0; // No OpEx for non-operational DCs
        }
        // Reduce OpEx based on automation level
        const automationReduction = ((dc.automationLevel || 0) / 100) * 0.3; // Up to 30% reduction
        opex = opex * (1 - automationReduction);
        // Additional costs based on redundancy level
        const redundancyMultiplier = {
            'N': 1.0,
            'N+1': 1.2,
            'N+2': 1.4,
            'N+3': 1.6,
            'N+4': 1.8
        };
        opex = opex * (redundancyMultiplier[dc.redundancy] || 1.0);
        // Power costs - scale with utilization and use realistic pricing
        const market = state.regionalMarkets?.find(m => m.region === dc.region);
        if (market && dc.power) {
            // Power cost = MW * utilization * price * hours * days
            // Typical industrial power: $50-100/MWh
            const utilization = (dc.utilizationPercent || 70) / 100;
            const powerPriceMWh = (market.powerPrice || 0.1) * 100; // Convert to $/MWh (default $10/MWh)
            const hoursPerMonth = 24 * 30;
            // Only pay for power actually used (utilization-based)
            const effectiveMW = (dc.power.deployedMW || 0) * utilization;
            const powerCost = effectiveMW * powerPriceMWh * hoursPerMonth;
            opex += powerCost;
        }
        // Calculate utilization
        const totalCapacity = (dc.totalCapacity?.vcpu || 0) + (dc.totalCapacity?.gpu || 0) + (dc.totalCapacity?.storage || 0);
        const usedCapacity = (dc.availableCapacity?.vcpu || 0) + (dc.availableCapacity?.gpu || 0) + (dc.availableCapacity?.storage || 0);
        const utilization = totalCapacity > 0 ? (usedCapacity / totalCapacity) * 100 : 0;
        // Revenue is calculated at regional level, but we can estimate DC contribution
        const regionRevenue = dc.monthlyRevenue || 0; // This would be set by regional calculation
        return {
            revenue: regionRevenue,
            opex,
            utilization
        };
    }
    getRegionalCapacity(region, state) {
        const regionalDCs = state.datacenters?.filter(dc => dc.region === region && dc.status === 'operational') || [];
        const capacity = {
            vcpu: 0,
            gpu: 0,
            storage: 0
        };
        for (const dc of regionalDCs) {
            // If DC has deployed racks, calculate capacity from them
            if (dc.deployedRacks && Array.isArray(dc.deployedRacks)) {
                for (const rackItem of dc.deployedRacks) {
                    // Handle both rack objects and rack IDs
                    if (typeof rackItem === 'object') {
                        // It's a rack object
                        if (rackItem.status === 'maintenance' || rackItem.status === 'failed') {
                            continue;
                        }
                        if (rackItem.config) {
                            capacity.vcpu += rackItem.config.vcpu || 0;
                            capacity.gpu += rackItem.config.gpu || 0;
                            capacity.storage += rackItem.config.storage || 0;
                        }
                    }
                    else if (typeof rackItem === 'string') {
                        // It's a rack ID - look it up in state.racks
                        const rack = state.racks?.find(r => r.id === rackItem);
                        if (rack) {
                            if (rack.status === 'maintenance' || rack.status === 'failed') {
                                continue;
                            }
                            if (rack.config) {
                                capacity.vcpu += rack.config.vcpu || 0;
                                capacity.gpu += rack.config.gpu || 0;
                                capacity.storage += rack.config.storage || 0;
                            }
                            else if (rack.rackSpec) {
                                // Handle the other rack format
                                if (rack.rackSpec.type === 'CPU') {
                                    capacity.vcpu += rack.rackSpec.coresPerRack || 0;
                                }
                                else if (rack.rackSpec.type === 'GPU') {
                                    capacity.gpu += rack.rackSpec.coresPerRack || 0;
                                }
                                else if (rack.rackSpec.type === 'STORAGE') {
                                    capacity.storage += rack.rackSpec.storageCapacityTB || 240;
                                }
                            }
                        }
                    }
                }
            }
            // Always check totalCapacity as well (it might be set separately)
            if (dc.totalCapacity) {
                // Only add if we haven't already counted racks
                if (!dc.deployedRacks || dc.deployedRacks.length === 0) {
                    capacity.vcpu += dc.totalCapacity.vcpu || 0;
                    capacity.gpu += dc.totalCapacity.gpu || 0;
                    capacity.storage += dc.totalCapacity.storage || 0;
                }
            }
        }
        return capacity;
    }
    // Set pricing for a region
    setRegionalPricing(region, pricing) {
        this.regionalPricing.set(region, pricing);
    }
    // Calculate simple demand satisfaction score (0-100)
    calculateDemandSatisfaction(state) {
        let totalDemand = 0;
        let totalSatisfied = 0;
        for (const market of state.regionalMarkets || []) {
            const regionalCapacity = this.getRegionalCapacity(market.region, state);
            const demand = (market.demand?.vcpu || 0) + (market.demand?.gpu || 0) + (market.demand?.storage || 0);
            const satisfied = Math.min(demand, regionalCapacity.vcpu + regionalCapacity.gpu + regionalCapacity.storage);
            totalDemand += demand;
            totalSatisfied += satisfied;
        }
        return totalDemand > 0 ? (totalSatisfied / totalDemand) * 100 : 0;
    }
    // Calculate runway in months (how long cash will last)
    calculateRunway(state) {
        if (!state || !state.player) {
            return 0;
        }
        const financials = this.calculateFinancials(state);
        const burnRate = financials.totalOpex - financials.totalRevenue;
        if (burnRate <= 0) {
            return Infinity; // Profitable or break-even
        }
        const currentCash = state.player.cash || 0;
        if (currentCash <= 0) {
            return 0;
        }
        return Math.floor(currentCash / burnRate);
    }
}
//# sourceMappingURL=RevenueCalculator.js.map