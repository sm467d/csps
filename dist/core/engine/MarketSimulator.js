import { GeographicalRegion } from '../models/initialization.js';
export class MarketSimulator {
    constructor(stateManager) {
        this.stateManager = stateManager;
        this.baseGrowthRates = new Map([
            [GeographicalRegion.NORTH_AMERICA, 0.03], // 3% monthly growth
            [GeographicalRegion.EUROPE, 0.025], // 2.5% monthly growth
            [GeographicalRegion.ASIA_PACIFIC, 0.05], // 5% monthly growth
            [GeographicalRegion.SOUTH_AMERICA, 0.04], // 4% monthly growth
            [GeographicalRegion.AFRICA, 0.06], // 6% monthly growth
            [GeographicalRegion.MIDDLE_EAST, 0.045] // 4.5% monthly growth
        ]);
    }
    // Simulate market changes for one tick
    simulateMarket(currentTick, options) {
        const state = this.stateManager.getState();
        // Update regional markets
        for (const market of state.regionalMarkets) {
            this.updateRegionalDemand(market, options.weights.demandVolatility);
            this.updatePowerPrices(market, options.weights.powerPriceVolatility);
            this.updateCarbonIntensity(market, options.weights.carbonRegulationStrictness);
        }
        // Update global market
        this.updateGlobalMarket(state.globalMarket, state.regionalMarkets);
        // Generate random events
        if (Math.random() < options.weights.eventFrequency / 100) {
            this.generateMarketEvent(currentTick);
        }
        // Process active events
        this.processActiveEvents(currentTick);
    }
    updateRegionalDemand(market, volatility) {
        const baseGrowth = this.baseGrowthRates.get(market.region) || 0.03;
        // Add volatility to growth rate
        const volatilityFactor = (Math.random() - 0.5) * volatility * 0.1;
        const actualGrowth = baseGrowth + volatilityFactor;
        // Update demand with growth
        const newDemand = {
            vcpu: Math.floor(market.demand.vcpu * (1 + actualGrowth)),
            gpu: Math.floor(market.demand.gpu * (1 + actualGrowth * 1.5)), // GPU grows faster
            storage: Math.floor(market.demand.storage * (1 + actualGrowth * 0.8)), // Storage grows slower
            growthRate: actualGrowth
        };
        // Add some random spikes/drops
        if (Math.random() < 0.1) { // 10% chance of demand spike
            const spikeType = Math.random();
            if (spikeType < 0.33) {
                newDemand.vcpu *= 1.2;
            }
            else if (spikeType < 0.66) {
                newDemand.gpu *= 1.5;
            }
            else {
                newDemand.storage *= 1.3;
            }
        }
        this.stateManager.updateRegionalMarket(market.region, { demand: newDemand });
    }
    updatePowerPrices(market, volatility) {
        // Base power prices by region ($/kWh)
        const basePrices = new Map([
            [GeographicalRegion.NORTH_AMERICA, 0.10],
            [GeographicalRegion.EUROPE, 0.15],
            [GeographicalRegion.ASIA_PACIFIC, 0.12],
            [GeographicalRegion.SOUTH_AMERICA, 0.08],
            [GeographicalRegion.AFRICA, 0.06],
            [GeographicalRegion.MIDDLE_EAST, 0.07]
        ]);
        const basePrice = basePrices.get(market.region) || 0.10;
        // Apply volatility
        const change = (Math.random() - 0.5) * volatility * 0.05;
        const newPrice = Math.max(0.01, market.powerPrice * (1 + change));
        // Seasonal variations (simplified)
        const month = this.stateManager.getState().gameTime.months;
        const seasonalFactor = month >= 5 && month <= 8 ? 1.2 : 0.9; // Summer peak
        this.stateManager.updateRegionalMarket(market.region, {
            powerPrice: newPrice * seasonalFactor
        });
    }
    updateCarbonIntensity(market, regulationStrictness) {
        // Carbon intensity tends to decrease over time (grid gets cleaner)
        const baseReduction = 0.002; // 0.2% monthly reduction
        const strictnessBonus = regulationStrictness * 0.003; // Up to 0.3% additional
        const newIntensity = Math.max(50, market.carbonIntensity * (1 - baseReduction - strictnessBonus));
        // Add carbon regulations based on strictness
        const regulations = [];
        if (regulationStrictness > 0.3) {
            regulations.push('Carbon reporting required');
        }
        if (regulationStrictness > 0.5) {
            regulations.push('Carbon tax active');
        }
        if (regulationStrictness > 0.7) {
            regulations.push('Net-zero mandate');
        }
        this.stateManager.updateRegionalMarket(market.region, {
            carbonIntensity: newIntensity,
            regulations
        });
    }
    updateGlobalMarket(global, regional) {
        // Aggregate regional data
        const totalDemand = {
            vcpu: 0,
            gpu: 0,
            storage: 0
        };
        const totalSupply = {
            vcpu: 0,
            gpu: 0,
            storage: 0
        };
        let avgGrowthRate = 0;
        for (const market of regional) {
            totalDemand.vcpu += market.demand.vcpu;
            totalDemand.gpu += market.demand.gpu;
            totalDemand.storage += market.demand.storage;
            totalSupply.vcpu += market.supply.vcpu;
            totalSupply.gpu += market.supply.gpu;
            totalSupply.storage += market.supply.storage;
            avgGrowthRate += market.demand.growthRate;
        }
        avgGrowthRate /= regional.length;
        // Update global market state
        global.totalDemand = totalDemand;
        global.totalSupply = totalSupply;
        global.demandGrowthRate = avgGrowthRate;
        // Update trend indicators
        global.trendIndicators = {
            aiDemandBoom: totalDemand.gpu > totalDemand.vcpu * 0.2, // GPU demand high
            supplyConstraints: totalDemand.vcpu > totalSupply.vcpu * 1.2, // Demand exceeds supply
            carbonRegulationIncrease: regional.some(m => m.regulations.length > 2)
        };
    }
    generateMarketEvent(currentTick) {
        const state = this.stateManager.getState();
        const events = [
            {
                id: `event-${currentTick}`,
                title: 'AI Training Surge',
                description: 'Major AI companies increase GPU demand',
                type: 'demand_shift',
                startTick: currentTick,
                duration: 6, // 6 ticks
                effects: {
                    demandMultiplier: 1.5,
                    priceMultiplier: 1.2
                }
            },
            {
                id: `event-${currentTick}`,
                title: 'Chip Shortage',
                description: 'Global semiconductor supply chain disruption',
                type: 'supply_shock',
                startTick: currentTick,
                duration: 12,
                effects: {
                    constructionDelayMultiplier: 1.5,
                    priceMultiplier: 1.3
                }
            },
            {
                id: `event-${currentTick}`,
                title: 'Carbon Tax Implementation',
                description: 'New carbon tax affects operational costs',
                type: 'regulatory',
                startTick: currentTick,
                duration: 999, // Permanent
                effects: {
                    priceMultiplier: 1.1
                },
                affectedRegions: [GeographicalRegion.EUROPE]
            },
            {
                id: `event-${currentTick}`,
                title: 'Competitor Expansion',
                description: 'Major competitor enters new market',
                type: 'competitive',
                startTick: currentTick,
                duration: 3,
                effects: {
                    demandMultiplier: 0.9 // Less demand for you
                }
            }
        ];
        // Pick random event
        const event = events[Math.floor(Math.random() * events.length)];
        state.globalMarket.activeEvents.push(event);
    }
    processActiveEvents(currentTick) {
        const state = this.stateManager.getState();
        const activeEvents = state.globalMarket.activeEvents;
        // Remove expired events
        state.globalMarket.activeEvents = activeEvents.filter(event => currentTick < event.startTick + event.duration);
        // Apply event effects
        for (const event of state.globalMarket.activeEvents) {
            if (event.effects.demandMultiplier) {
                // Apply to affected regions or all
                const regions = event.affectedRegions || state.regionalMarkets.map(m => m.region);
                for (const region of regions) {
                    const market = state.regionalMarkets.find(m => m.region === region);
                    if (market) {
                        market.demand.vcpu = Math.floor(market.demand.vcpu * event.effects.demandMultiplier);
                        market.demand.gpu = Math.floor(market.demand.gpu * event.effects.demandMultiplier);
                        market.demand.storage = Math.floor(market.demand.storage * event.effects.demandMultiplier);
                    }
                }
            }
        }
    }
    // Initialize market with starting values
    initializeMarkets(regions) {
        const markets = [];
        for (const region of regions) {
            const market = {
                region: region,
                demand: {
                    vcpu: Math.floor(1000 + Math.random() * 2000), // 1000-3000 vCPUs
                    gpu: Math.floor(50 + Math.random() * 150), // 50-200 GPUs
                    storage: Math.floor(500 + Math.random() * 1500), // 500-2000 TB
                    growthRate: this.baseGrowthRates.get(region) || 0.03
                },
                supply: {
                    vcpu: 0,
                    gpu: 0,
                    storage: 0
                },
                powerPrice: 0.10 + Math.random() * 0.05, // $0.10-0.15 per kWh
                carbonIntensity: 400 + Math.random() * 200, // 400-600 gCO2/kWh
                regulations: [],
                playerMarketShare: 0,
                playerRevenue: 0
            };
            markets.push(market);
        }
        return markets;
    }
}
//# sourceMappingURL=MarketSimulator.js.map