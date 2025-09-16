import { BaseRunner } from './BaseRunner.js';
import { GameState } from '../core/models/gamestate/index.js';
import { TickResult } from '../core/engine/SimulationEngine.js';
import { GeographicalRegion } from '../core/models/initialization.js';

export class ConservativeRunner extends BaseRunner {
  private minimumCashReserve: number = 2000000;
  private targetUtilization: number = 85; // Don't expand until 85% utilized
  private profitableMonths: number = 0;
  private researchPriorities: string[] = [
    'COMPUTE_EFFICIENCY_1', // Focus on efficiency first
    'COOLING_SYSTEMS_1',
    'COMPUTE_EFFICIENCY_2',
    'STORAGE_EFFICIENCY_1',
    'RENEWABLE_ENERGY_1' // Cost reduction
  ];

  protected makeDecisions(state: GameState, lastTick: TickResult): void {
    // Conservative strategy: Profitable growth, maintain reserves, expand carefully
    
    // Track profitability
    if (lastTick.financials && lastTick.financials.netProfit > 0) {
      this.profitableMonths++;
    } else {
      this.profitableMonths = 0;
    }
    
    // 1. Only expand if profitable and high utilization
    if (this.shouldExpand(state, lastTick)) {
      this.expandCarefully(state);
    }
    
    // 2. Deploy racks only when needed
    if (this.needsMoreCapacity(state)) {
      this.deployMinimalRacks(state);
    }
    
    // 3. Set competitive but profitable pricing
    if (this.tickCount % 90 === 0) { // Every 3 months
      this.optimizePricing(state, lastTick);
    }
    
    // 4. Research efficiency improvements
    if (state.player.cash > this.minimumCashReserve + 200000) {
      this.conductResearch(state);
    }
    
    // 5. Optimize budget allocation based on performance
    if (this.tickCount % 180 === 0) { // Every 6 months
      this.optimizeBudget(state, lastTick);
    }
  }

  private shouldExpand(state: GameState, lastTick: TickResult): boolean {
    // Only expand if:
    // 1. We're profitable for at least 3 months
    // 2. Cash reserves are healthy
    // 3. Current utilization is high
    // 4. Demand exceeds supply
    
    const utilization = this.calculateUtilization(state);
    const hasReserves = state.player.cash > this.minimumCashReserve * 2;
    const isProfitable = this.profitableMonths >= 3;
    const highUtilization = utilization > this.targetUtilization;
    
    return hasReserves && isProfitable && highUtilization;
  }

  private expandCarefully(state: GameState): void {
    // Find the most profitable region to expand
    let bestRegion: GeographicalRegion | null = null;
    let bestScore = 0;
    
    for (const market of state.regionalMarkets) {
      // Calculate profitability score
      const demand = (market.demand?.vcpu || 0) + 
                    (market.demand?.gpu || 0) * 10 + 
                    (market.demand?.storage || 0);
      const competition = market.competitorCount || 0;
      const powerCost = market.powerPrice || 0.1;
      
      // Score based on demand/competition ratio and costs
      const score = (demand / (competition + 1)) / (powerCost * 10);
      
      if (score > bestScore) {
        bestScore = score;
        bestRegion = market.region;
      }
    }
    
    if (bestRegion) {
      // Check if we already have presence
      const existingDCs = state.datacenters.filter(dc => dc.region === bestRegion);
      
      if (existingDCs.length === 0) {
        // New region - start small
        if (this.buildDatacenter(bestRegion, 2)) {
          console.log(`\n📍 Carefully entering ${bestRegion} market`);
        }
      } else {
        // Expand existing presence
        const totalUtilization = existingDCs.reduce((sum, dc) => 
          sum + (dc.utilizationPercent || 0), 0) / existingDCs.length;
        
        if (totalUtilization > this.targetUtilization) {
          if (this.buildDatacenter(bestRegion, 3)) {
            console.log(`\n📈 Expanding capacity in profitable ${bestRegion}`);
          }
        }
      }
    }
  }

  private needsMoreCapacity(state: GameState): boolean {
    // Check if any datacenter is approaching capacity
    return state.datacenters.some(dc => 
      dc.status === 'operational' && 
      (dc.utilizationPercent || 0) > 80
    );
  }

  private deployMinimalRacks(state: GameState): void {
    // Deploy only what's needed to meet demand
    for (const dc of state.datacenters) {
      if (dc.status === 'operational' && (dc.utilizationPercent || 0) > 80) {
        const availableSpace = dc.capacity?.racks?.available || 0;
        const cashAvailable = state.player.cash - this.minimumCashReserve;
        
        if (availableSpace > 5 && cashAvailable > 100000) {
          // Deploy conservatively - just enough to reduce pressure
          const deployCount = Math.min(10, availableSpace, Math.floor(cashAvailable / 20000));
          
          if (deployCount > 0) {
            // Focus on CPU racks for steady revenue
            this.deployRacks(dc.id, deployCount, 'cpu');
            console.log(`\n🖥️ Deployed ${deployCount} racks to ${dc.name}`);
            break; // One DC at a time
          }
        }
      }
    }
  }

  private optimizePricing(state: GameState, lastTick: TickResult): void {
    // Adjust pricing based on market conditions
    for (const market of state.regionalMarkets) {
      const hasDCs = state.datacenters.some(dc => dc.region === market.region);
      
      if (hasDCs) {
        // Check our market share
        const marketShare = market.playerMarketShare || 0;
        
        if (marketShare < 10) {
          // Need to be more competitive
          this.setPricing(market.region, 'competitive');
        } else if (marketShare > 30 && this.profitableMonths > 3) {
          // Can afford premium pricing
          this.setPricing(market.region, 'premium');
        } else {
          // Maintain competitive pricing
          this.setPricing(market.region, 'competitive');
        }
      }
    }
  }

  private conductResearch(state: GameState): void {
    // Focus on efficiency and cost reduction research
    for (const nodeId of this.researchPriorities) {
      const isCompleted = state.research?.completedNodes?.has?.(nodeId) || false;
      const isActive = state.research?.activeProjects?.includes(nodeId) || false;
      
      if (!isCompleted && !isActive) {
        if (this.startResearch(nodeId)) {
          console.log(`\n🔬 Researching efficiency: ${nodeId}`);
          break;
        }
      }
    }
  }

  private optimizeBudget(state: GameState, lastTick: TickResult): void {
    // Adjust budget based on current needs
    let allocation;
    
    if (this.profitableMonths < 3) {
      // Focus on operations and efficiency
      allocation = {
        infrastructure: 20,
        operations: 50,
        research: 20,
        marketing: 10
      };
    } else if (this.calculateUtilization(state) > 80) {
      // Need more infrastructure
      allocation = {
        infrastructure: 40,
        operations: 30,
        research: 20,
        marketing: 10
      };
    } else {
      // Balanced approach
      allocation = {
        infrastructure: 30,
        operations: 35,
        research: 25,
        marketing: 10
      };
    }
    
    this.setBudgetAllocation(allocation);
    console.log(`\n💰 Adjusted budget allocation`);
  }
}