import { BaseRunner } from './BaseRunner.js';
import { GameState } from '../core/models/gamestate/index.js';
import { TickResult } from '../core/engine/SimulationEngine.js';
import { GeographicalRegion } from '../core/models/initialization.js';

export class BalancedRunner extends BaseRunner {
  private expansionPhase: 'early' | 'growth' | 'mature' = 'early';
  private regionsWithPresence: Set<string> = new Set();
  private lastMarketAnalysis: number = 0;
  private targetRegions: GeographicalRegion[] = [];
  private hasBuiltInitialDC: boolean = false;  // Track if we've built our first DC
  
  protected makeDecisions(state: GameState, lastTick: TickResult): void {
    // Balanced strategy: Adapt to market conditions, maintain steady growth
    
    // Update expansion phase based on game progress
    this.updatePhase(state);
    
    // 1. Market analysis every month
    if (this.tickCount - this.lastMarketAnalysis > 30) {
      this.analyzeMarkets(state);
      this.lastMarketAnalysis = this.tickCount;
    }
    
    // 2. Execute phase-appropriate strategy
    switch (this.expansionPhase) {
      case 'early':
        this.executeEarlyStrategy(state, lastTick);
        break;
      case 'growth':
        this.executeGrowthStrategy(state, lastTick);
        break;
      case 'mature':
        this.executeMatureStrategy(state, lastTick);
        break;
    }
    
    // 3. Continuous optimization
    this.optimizeOperations(state, lastTick);
  }

  private updatePhase(state: GameState): void {
    const gameMonths = state.gameTime.years * 12 + state.gameTime.months;
    const dcCount = state.datacenters.length;
    const revenue = this.metrics[this.metrics.length - 1]?.revenue || 0;
    
    if (gameMonths < 6 || dcCount < 2) {
      this.expansionPhase = 'early';
    } else if (gameMonths < 24 || dcCount < 5 || revenue < 1000000) {
      this.expansionPhase = 'growth';
    } else {
      this.expansionPhase = 'mature';
    }
  }

  private analyzeMarkets(state: GameState): void {
    // Rank regions by opportunity score
    const opportunities: { region: GeographicalRegion; score: number }[] = [];
    
    for (const market of state.regionalMarkets) {
      const demand = (market.demand?.vcpu || 0) + 
                    (market.demand?.gpu || 0) * 10 + 
                    (market.demand?.storage || 0);
      const supply = (market.supply?.vcpu || 0) + 
                    (market.supply?.gpu || 0) * 10 + 
                    (market.supply?.storage || 0);
      const demandGap = Math.max(0, demand - supply);
      const competition = market.competitorCount || 0;
      const growthRate = market.demandGrowthRate || 0.05;
      const powerCost = market.powerPrice || 0.1;
      
      // Calculate opportunity score
      const score = (demandGap * (1 + growthRate)) / ((competition + 1) * powerCost);
      
      opportunities.push({ region: market.region, score });
    }
    
    // Sort by score and select top regions
    opportunities.sort((a, b) => b.score - a.score);
    this.targetRegions = opportunities.slice(0, 3).map(o => o.region);
  }

  private executeEarlyStrategy(state: GameState, lastTick: TickResult): void {
    // Early phase: Establish foundation in 1-2 key markets
    
    // 1. Build initial infrastructure
    // Check for existing DCs OR pending build actions
    const hasPendingBuild = state.pendingActions?.some(a => a.type === 'build_datacenter') || false;
    
    if (state.datacenters.length === 0 && !hasPendingBuild && state.player.cash > 2000000 && !this.hasBuiltInitialDC) {
      // Start in the best market with just ONE datacenter
      const bestRegion = this.targetRegions[0] || GeographicalRegion.NORTH_AMERICA;
      if (this.buildDatacenter(bestRegion, 1)) {  // Build only 1 DC, not 3!
        this.hasBuiltInitialDC = true;  // Mark that we've built it
        this.regionsWithPresence.add(bestRegion);
        console.log(`\n🚀 Starting operations in ${bestRegion}`);
      }
    }
    
    // 2. Deploy initial capacity
    for (const dc of state.datacenters) {
      // Check if DC is ready (might need to wait for construction)
      if ((dc.status === 'operational' || dc.status === 'construction') && 
          (!dc.deployedRacks || dc.deployedRacks.length === 0)) {
        const availableSpace = dc.capacity?.racks?.available || 0;
        if (availableSpace >= 10 && state.player.cash > 200000) {
          // Start small with initial deployment
          this.deployRacks(dc.id, 5, 'cpu');
          this.deployRacks(dc.id, 2, 'gpu');
          this.deployRacks(dc.id, 3, 'storage');
          console.log(`\n📦 Deployed initial racks to DC ${dc.name}`);
        }
      }
    }
    
    // 3. Set initial pricing
    for (const region of this.regionsWithPresence) {
      this.setPricing(region as GeographicalRegion, 'competitive');
    }
    
    // 4. Start basic research
    if (state.player.cash > 150000) {
      this.startResearch('COMPUTE_EFFICIENCY_1');
    }
    
    // 5. Set balanced budget
    this.setBudgetAllocation({
      infrastructure: 35,
      operations: 35,
      research: 20,
      marketing: 10
    });
  }

  private executeGrowthStrategy(state: GameState, lastTick: TickResult): void {
    // Growth phase: Expand to multiple markets, increase capacity
    
    // 1. Expand to new regions
    if (state.player.cash > 5000000 && this.tickCount % 60 === 0) {
      for (const targetRegion of this.targetRegions) {
        if (!this.regionsWithPresence.has(targetRegion)) {
          if (this.buildDatacenter(targetRegion, 3)) {
            this.regionsWithPresence.add(targetRegion);
            console.log(`\n🌍 Expanding to ${targetRegion}`);
            break;
          }
        }
      }
    }
    
    // 2. Scale existing operations
    for (const dc of state.datacenters) {
      if (dc.status === 'operational' && dc.utilizationPercent > 70) {
        const availableSpace = dc.capacity?.racks?.available || 0;
        if (availableSpace > 10 && state.player.cash > 300000) {
          // Scale based on demand
          const market = state.regionalMarkets.find(m => m.region === dc.region);
          if (market) {
            const gpuDemandRatio = (market.demand?.gpu || 0) / 
                                 ((market.demand?.vcpu || 0) + (market.demand?.gpu || 0) + 1);
            
            if (gpuDemandRatio > 0.3) {
              // High GPU demand
              this.deployRacks(dc.id, 5, 'gpu');
              this.deployRacks(dc.id, 10, 'cpu');
            } else {
              // Standard deployment
              this.deployRacks(dc.id, 15, 'cpu');
              this.deployRacks(dc.id, 3, 'storage');
            }
          }
        }
      }
    }
    
    // 3. Adjust pricing by market position
    for (const market of state.regionalMarkets) {
      if (this.regionsWithPresence.has(market.region)) {
        const marketShare = market.playerMarketShare || 0;
        if (marketShare < 15) {
          this.setPricing(market.region, 'budget');
        } else if (marketShare > 25) {
          this.setPricing(market.region, 'premium');
        } else {
          this.setPricing(market.region, 'competitive');
        }
      }
    }
    
    // 4. Research growth technologies
    const growthResearch = [
      'COOLING_SYSTEMS_1',
      'STORAGE_EFFICIENCY_1',
      'AI_OPERATIONS_1',
      'EDGE_COMPUTING_1'
    ];
    
    for (const nodeId of growthResearch) {
      if (state.player.cash > 200000) {
        const isCompleted = state.research?.completedNodes?.has?.(nodeId) || false;
        const isActive = state.research?.activeProjects?.includes(nodeId) || false;
        if (!isCompleted && !isActive) {
          this.startResearch(nodeId);
          break;
        }
      }
    }
    
    // 5. Growth-focused budget
    this.setBudgetAllocation({
      infrastructure: 40,
      operations: 25,
      research: 25,
      marketing: 10
    });
  }

  private executeMatureStrategy(state: GameState, lastTick: TickResult): void {
    // Mature phase: Optimize profitability, defend market share
    
    // 1. Optimize existing infrastructure
    for (const dc of state.datacenters) {
      // Upgrade underperforming datacenters
      if (dc.utilizationPercent < 50 && dc.age > 12) {
        // Consider decommissioning or upgrading
        console.log(`\n⚠️ DC ${dc.name} underutilized at ${dc.utilizationPercent}%`);
      }
      
      // Add capacity only where profitable
      if (dc.utilizationPercent > 85 && dc.monthlyRevenue > dc.monthlyCost * 1.5) {
        const availableSpace = dc.capacity?.racks?.available || 0;
        if (availableSpace > 5 && state.player.cash > 200000) {
          this.deployRacks(dc.id, 5, 'cpu');
        }
      }
    }
    
    // 2. Defend market position
    for (const market of state.regionalMarkets) {
      if (this.regionsWithPresence.has(market.region)) {
        const marketShare = market.playerMarketShare || 0;
        
        if (marketShare < 20) {
          // Losing market share - be more competitive
          this.setPricing(market.region, 'budget');
          
          // Consider additional capacity
          const regionalDCs = state.datacenters.filter(dc => dc.region === market.region);
          const avgUtilization = regionalDCs.reduce((sum, dc) => 
            sum + (dc.utilizationPercent || 0), 0) / regionalDCs.length;
          
          if (avgUtilization > 75 && state.player.cash > 4000000) {
            this.buildDatacenter(market.region, 3);
          }
        } else if (marketShare > 35) {
          // Dominant position - optimize pricing
          this.setPricing(market.region, 'premium');
        }
      }
    }
    
    // 3. Advanced research
    const advancedResearch = [
      'RENEWABLE_ENERGY_1',
      'QUANTUM_READY_1',
      'NEXT_GEN_HARDWARE_1'
    ];
    
    for (const nodeId of advancedResearch) {
      if (state.player.cash > 300000) {
        const isCompleted = state.research?.completedNodes?.has?.(nodeId) || false;
        const isActive = state.research?.activeProjects?.includes(nodeId) || false;
        if (!isCompleted && !isActive) {
          this.startResearch(nodeId);
          break;
        }
      }
    }
    
    // 4. Profit-focused budget
    this.setBudgetAllocation({
      infrastructure: 25,
      operations: 40,
      research: 20,
      marketing: 15
    });
  }

  private optimizeOperations(state: GameState, lastTick: TickResult): void {
    // Continuous optimization regardless of phase
    
    // 1. Monitor cash flow
    if (state.player.cash < 1000000) {
      console.log(`\n⚠️ Low cash warning: $${this.formatNumber(state.player.cash)}`);
      
      // Emergency measures
      for (const market of state.regionalMarkets) {
        if (this.regionsWithPresence.has(market.region)) {
          // Raise prices to improve cash flow
          this.setPricing(market.region, 'premium');
        }
      }
    }
    
    // 2. Check for warnings
    if (lastTick.warnings && lastTick.warnings.length > 0) {
      console.log(`\n⚠️ Warnings: ${lastTick.warnings.join(', ')}`);
    }
    
    // 3. Track efficiency metrics
    if (this.tickCount % 90 === 0) {
      const efficiency = this.calculateEfficiency(state, lastTick);
      console.log(`\n📊 Efficiency Report:`);
      console.log(`   Revenue per vCPU: $${efficiency.revenuePerVcpu.toFixed(2)}`);
      console.log(`   OpEx Ratio: ${efficiency.opexRatio.toFixed(1)}%`);
      console.log(`   ROI: ${efficiency.roi.toFixed(1)}%`);
    }
  }

  private calculateEfficiency(state: GameState, lastTick: TickResult) {
    const totalVcpu = this.calculateTotalCapacity(state).vcpu;
    const revenue = lastTick.financials?.totalRevenue || 0;
    const opex = lastTick.financials?.totalOpex || 0;
    const totalInvested = this.config.initialization.startingBudget - state.player.cash + revenue;
    
    return {
      revenuePerVcpu: totalVcpu > 0 ? revenue / totalVcpu : 0,
      opexRatio: revenue > 0 ? (opex / revenue) * 100 : 100,
      roi: totalInvested > 0 ? ((revenue - opex) / totalInvested) * 100 : 0
    };
  }
}