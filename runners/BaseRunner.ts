import { SimulationEngine, TickResult } from '../core/engine/SimulationEngine.js';
import { CoreInitialization, TimelineType, GeographicalRegion } from '../core/models/initialization.js';
import { 
  Action,
  ActionType,
  ActionStatus,
  BuildDatacenterAction,
  DeployRacksAction,
  SetRegionalPricingAction,
  SetBudgetAllocationAction,
  StartResearchAction
} from '../core/models/actions/index.js';
import { GameState } from '../core/models/gamestate/index.js';
import { FinancialSummary } from '../core/engine/RevenueCalculator.js';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

export interface RunnerConfig {
  name: string;
  description: string;
  initialization: CoreInitialization;
  strategy: AIStrategy;
  maxTicks: number;
  ticksPerMonth: number;
  logInterval: number; // Log every N ticks
  outputDir: string;
  fastMode: boolean; // Skip delays between ticks
}

export interface AIStrategy {
  name: string;
  aggressiveness: number; // 0-1, affects expansion speed
  pricingStrategy: 'competitive' | 'premium' | 'budget';
  researchPriority: 'efficiency' | 'capacity' | 'balanced';
  expansionStrategy: 'rapid' | 'conservative' | 'opportunistic';
  budgetAllocation: {
    infrastructure: number;
    operations: number;
    research: number;
    marketing: number;
  };
}

export interface GameMetrics {
  tick: number;
  gameTime: { months: number; years: number };
  cash: number;
  revenue: number;
  profit: number;
  opex: number;
  capex: number;
  datacenterCount: number;
  totalCapacity: {
    vcpu: number;
    gpu: number;
    storage: number;
  };
  marketShare: number;
  utilizationPercent: number;
  powerCost: number;
  researchCompleted: number;
  actionsQueued: number;
  warnings: string[];
}

export abstract class BaseRunner {
  protected engine: SimulationEngine;
  protected config: RunnerConfig;
  protected metrics: GameMetrics[] = [];
  protected tickCount: number = 0;
  protected isRunning: boolean = false;
  protected startTime: number = 0;
  protected endTime: number = 0;
  protected gameOverReason?: string;
  protected finalState?: GameState;

  constructor(config: RunnerConfig) {
    this.config = config;
    this.engine = new SimulationEngine(config.initialization);
    this.setupCallbacks();
  }

  private setupCallbacks(): void {
    this.engine.onTick((result: TickResult) => {
      this.tickCount++;
      
      // Collect metrics
      if (this.tickCount % this.config.logInterval === 0 || result.gameOver) {
        this.collectMetrics(result);
      }

      // Handle game over
      if (result.gameOver) {
        this.gameOverReason = result.gameOverReason;
        this.finalState = this.engine.getState();
        this.isRunning = false;
        console.log(`\n🏁 Game Over: ${result.gameOverReason}`);
      }

      // Make AI decisions
      if (!result.gameOver && this.tickCount % 5 === 0) { // Make decisions every 5 ticks
        this.makeDecisions(this.engine.getState(), result);
      }

      // Progress indicator
      if (this.tickCount % 100 === 0) {
        const progress = (this.tickCount / this.config.maxTicks) * 100;
        process.stdout.write(`\r⏱️  Progress: ${progress.toFixed(1)}% | Tick: ${this.tickCount} | Cash: $${this.formatNumber(this.engine.getState().player.cash)}`);
      }
    });
  }

  protected collectMetrics(result: TickResult): void {
    const state = this.engine.getState();
    const financials = result.financials || this.engine.getFinancials();
    
    const totalCapacity = this.calculateTotalCapacity(state);
    const utilizationPercent = this.calculateUtilization(state);
    const powerCost = this.calculatePowerCost(state, financials);
    
    const metric: GameMetrics = {
      tick: this.tickCount,
      gameTime: result.gameTime,
      cash: state.player.cash,
      revenue: financials?.totalRevenue || 0,
      profit: financials?.netProfit || 0,
      opex: financials?.totalOpex || 0,
      capex: financials?.totalCapex || 0,
      datacenterCount: state.datacenters.length,
      totalCapacity,
      marketShare: state.player.globalMarketShare || 0,
      utilizationPercent,
      powerCost,
      researchCompleted: state.research?.completedNodes?.size || 0,
      actionsQueued: state.pendingActions.length,
      warnings: result.warnings
    };
    
    this.metrics.push(metric);
  }

  protected calculateTotalCapacity(state: GameState): { vcpu: number; gpu: number; storage: number } {
    let vcpu = 0, gpu = 0, storage = 0;
    
    for (const dc of state.datacenters) {
      if (dc.totalCapacity) {
        vcpu += dc.totalCapacity.vcpu || 0;
        gpu += dc.totalCapacity.gpu || 0;
        storage += dc.totalCapacity.storage || 0;
      }
    }
    
    return { vcpu, gpu, storage };
  }

  protected calculateUtilization(state: GameState): number {
    let totalCapacity = 0;
    let totalUsed = 0;
    
    for (const dc of state.datacenters) {
      if (dc.totalCapacity && dc.availableCapacity) {
        const cap = (dc.totalCapacity.vcpu || 0) + (dc.totalCapacity.gpu || 0) + (dc.totalCapacity.storage || 0);
        const used = (dc.availableCapacity.vcpu || 0) + (dc.availableCapacity.gpu || 0) + (dc.availableCapacity.storage || 0);
        totalCapacity += cap;
        totalUsed += used;
      }
    }
    
    return totalCapacity > 0 ? (totalUsed / totalCapacity) * 100 : 0;
  }

  protected calculatePowerCost(state: GameState, financials: FinancialSummary | null): number {
    // Estimate power cost from regional markets and datacenter power usage
    let totalPowerCost = 0;
    
    for (const dc of state.datacenters) {
      const market = state.regionalMarkets.find(m => m.region === dc.region);
      if (market && dc.power?.deployedMW) {
        // Assuming 720 hours per month
        const monthlyPowerCost = dc.power.deployedMW * (market.powerPrice || 0.1) * 720 * 1000;
        totalPowerCost += monthlyPowerCost;
      }
    }
    
    return totalPowerCost;
  }

  protected abstract makeDecisions(state: GameState, lastTick: TickResult): void;

  protected queueAction(action: Action): boolean {
    const result = this.engine.queueAction(action);
    if (!result.success && this.config.fastMode) {
      // In fast mode, log failures briefly
      console.log(`\n❌ Failed to queue ${action.type}: ${result.error}`);
    }
    return result.success;
  }

  protected buildDatacenter(region: GeographicalRegion, tier: number = 3): boolean {
    const action: BuildDatacenterAction = {
      id: uuidv4(),
      type: ActionType.BUILD_DATACENTER,
      category: 'infrastructure',
      status: ActionStatus.QUEUED,
      displayName: `Build DC in ${region}`,
      description: `Build tier ${tier} datacenter`,
      region,
      name: `DC-${region}-${Date.now()}`,
      tier,
      requirements: {
        cash: tier * 1000000,
        researchCompleted: [],
        regionPresence: false
      },
      effects: {
        immediateCost: tier * 1000000,
        ongoingCost: tier * 20000,
        capacityAdded: {
          racks: tier * 50,
          power: tier * 500,
          cooling: tier * 500
        }
      },
      duration: 60, // 2 months
      progress: 0,
      queuedAt: this.tickCount
    };
    
    return this.queueAction(action);
  }

  protected deployRacks(datacenterId: string, quantity: number, type: 'cpu' | 'gpu' | 'storage' = 'cpu'): boolean {
    const configs = {
      cpu: { vcpu: 32, gpu: 0, storage: 20, memory: 256, networkBandwidth: 10 },
      gpu: { vcpu: 16, gpu: 8, storage: 10, memory: 512, networkBandwidth: 25 },
      storage: { vcpu: 8, gpu: 0, storage: 200, memory: 128, networkBandwidth: 40 }
    };
    
    const action: DeployRacksAction = {
      id: uuidv4(),
      type: ActionType.DEPLOY_RACKS,
      category: 'operations',
      status: ActionStatus.QUEUED,
      displayName: `Deploy ${quantity} ${type} racks`,
      description: `Deploy server racks`,
      datacenterId,
      quantity,
      config: configs[type],
      requirements: {
        cash: quantity * 10000,
        datacenterSpace: quantity,
        power: quantity * 2,
        cooling: quantity * 2
      },
      effects: {
        immediateCost: quantity * 10000,
        ongoingCost: quantity * 100,
        capacityAdded: {
          vcpu: configs[type].vcpu * quantity,
          gpu: configs[type].gpu * quantity,
          storage: configs[type].storage * quantity
        }
      },
      duration: 5,
      progress: 0,
      queuedAt: this.tickCount
    };
    
    return this.queueAction(action);
  }

  protected setPricing(region: GeographicalRegion, strategy: 'competitive' | 'premium' | 'budget'): boolean {
    const pricingMap = {
      competitive: { vcpu: 15, gpu: 150, storage: 0.15 },
      premium: { vcpu: 25, gpu: 250, storage: 0.25 },
      budget: { vcpu: 8, gpu: 80, storage: 0.08 }
    };
    
    const pricing = pricingMap[strategy];
    
    const action: SetRegionalPricingAction = {
      id: uuidv4(),
      type: ActionType.SET_REGIONAL_PRICING,
      category: 'operations',
      status: ActionStatus.QUEUED,
      displayName: `Set ${strategy} pricing in ${region}`,
      description: `Update regional pricing`,
      region,
      pricing: {
        vcpuPrice: pricing.vcpu,
        gpuPrice: pricing.gpu,
        storagePrice: pricing.storage
      },
      requirements: {},
      effects: {
        marketShareImpact: strategy === 'budget' ? 0.1 : strategy === 'premium' ? -0.05 : 0,
        demandImpact: strategy === 'budget' ? 0.2 : strategy === 'premium' ? -0.1 : 0
      },
      duration: 0, // Immediate
      progress: 0,
      queuedAt: this.tickCount
    };
    
    return this.queueAction(action);
  }

  protected setBudgetAllocation(allocation: { infrastructure: number; operations: number; research: number; marketing: number }): boolean {
    const action: SetBudgetAllocationAction = {
      id: uuidv4(),
      type: ActionType.SET_BUDGET_ALLOCATION,
      category: 'strategic',
      status: ActionStatus.QUEUED,
      displayName: 'Update budget allocation',
      description: 'Adjust budget priorities',
      allocation,
      requirements: {},
      effects: {},
      duration: 0,
      progress: 0,
      queuedAt: this.tickCount
    };
    
    return this.queueAction(action);
  }

  protected startResearch(nodeId: string): boolean {
    const action: StartResearchAction = {
      id: uuidv4(),
      type: ActionType.START_RESEARCH,
      category: 'strategic',
      status: ActionStatus.QUEUED,
      displayName: `Research ${nodeId}`,
      description: 'Start research project',
      researchNodeId: nodeId,
      requirements: {
        cash: 100000,
        researchCompleted: [] // Should check prerequisites
      },
      effects: {
        immediateCost: 100000,
        researchProgress: nodeId
      },
      duration: 90, // 3 months
      progress: 0,
      queuedAt: this.tickCount
    };
    
    return this.queueAction(action);
  }

  public async run(): Promise<void> {
    console.log(`\n🚀 Starting Runner: ${this.config.name}`);
    console.log(`📋 Strategy: ${this.config.strategy.name}`);
    console.log(`⚡ Fast Mode: ${this.config.fastMode ? 'ON' : 'OFF'}`);
    console.log(`🎯 Max Ticks: ${this.config.maxTicks}\n`);
    
    this.startTime = Date.now();
    this.isRunning = true;
    
    // Set initial budget allocation
    this.setBudgetAllocation(this.config.strategy.budgetAllocation);
    
    // Run simulation
    if (this.config.fastMode) {
      // Fast mode - run synchronously without delays
      while (this.isRunning && this.tickCount < this.config.maxTicks) {
        this.engine.singleTick();
        
        // Small delay every 1000 ticks to prevent blocking
        if (this.tickCount % 1000 === 0) {
          await new Promise(resolve => setTimeout(resolve, 1));
        }
      }
    } else {
      // Normal mode - use engine's timer
      this.engine.setTickSpeed(10); // 10ms per tick for testing
      this.engine.start();
      
      // Wait for completion
      while (this.isRunning && this.tickCount < this.config.maxTicks) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      this.engine.stop();
    }
    
    this.endTime = Date.now();
    this.generateReport();
  }

  protected generateReport(): void {
    const duration = (this.endTime - this.startTime) / 1000;
    const finalMetric = this.metrics[this.metrics.length - 1];
    
    console.log('\n\n' + '='.repeat(80));
    console.log(`📊 SIMULATION REPORT: ${this.config.name}`);
    console.log('='.repeat(80));
    
    console.log(`\n⏱️  Execution Time: ${duration.toFixed(2)}s`);
    console.log(`📈 Total Ticks: ${this.tickCount}`);
    console.log(`🎮 Game Time: Year ${finalMetric?.gameTime.years || 0}, Month ${finalMetric?.gameTime.months || 0}`);
    
    if (this.gameOverReason) {
      console.log(`\n🏁 Game Result: ${this.gameOverReason}`);
    }
    
    console.log('\n💰 Financial Summary:');
    console.log(`   Starting Cash: $${this.formatNumber(this.config.initialization.startingBudget)}`);
    console.log(`   Final Cash: $${this.formatNumber(finalMetric?.cash || 0)}`);
    console.log(`   Total Revenue: $${this.formatNumber(this.calculateTotalRevenue())}`);
    console.log(`   Total OpEx: $${this.formatNumber(this.calculateTotalOpex())}`);
    console.log(`   Final Profit Rate: $${this.formatNumber(finalMetric?.profit || 0)}/month`);
    
    console.log('\n🏢 Infrastructure:');
    console.log(`   Datacenters: ${finalMetric?.datacenterCount || 0}`);
    console.log(`   Total vCPU: ${this.formatNumber(finalMetric?.totalCapacity.vcpu || 0)}`);
    console.log(`   Total GPU: ${this.formatNumber(finalMetric?.totalCapacity.gpu || 0)}`);
    console.log(`   Total Storage: ${this.formatNumber(finalMetric?.totalCapacity.storage || 0)} TB`);
    console.log(`   Utilization: ${finalMetric?.utilizationPercent.toFixed(1)}%`);
    
    console.log('\n📈 Market Position:');
    console.log(`   Market Share: ${finalMetric?.marketShare.toFixed(2)}%`);
    console.log(`   Research Completed: ${finalMetric?.researchCompleted || 0} nodes`);
    
    console.log('\n⚡ Power Analysis:');
    const avgPowerCost = this.calculateAveragePowerCost();
    const powerTrend = this.calculatePowerTrend();
    console.log(`   Average Power Cost: $${this.formatNumber(avgPowerCost)}/month`);
    console.log(`   Power Cost Trend: ${powerTrend > 0 ? '📈' : '📉'} ${Math.abs(powerTrend).toFixed(1)}%`);
    console.log(`   Final Power Cost: $${this.formatNumber(finalMetric?.powerCost || 0)}/month`);
    
    // Save detailed metrics to file
    this.saveMetrics();
    
    console.log('\n' + '='.repeat(80));
    console.log(`📁 Detailed metrics saved to: ${this.getOutputPath()}`);
    console.log('='.repeat(80) + '\n');
  }

  protected calculateTotalRevenue(): number {
    return this.metrics.reduce((sum, m) => sum + m.revenue, 0);
  }

  protected calculateTotalOpex(): number {
    return this.metrics.reduce((sum, m) => sum + m.opex, 0);
  }

  protected calculateAveragePowerCost(): number {
    const costs = this.metrics.filter(m => m.powerCost > 0).map(m => m.powerCost);
    return costs.length > 0 ? costs.reduce((a, b) => a + b, 0) / costs.length : 0;
  }

  protected calculatePowerTrend(): number {
    if (this.metrics.length < 10) return 0;
    
    const recentCosts = this.metrics.slice(-10).map(m => m.powerCost);
    const olderCosts = this.metrics.slice(-20, -10).map(m => m.powerCost);
    
    const recentAvg = recentCosts.reduce((a, b) => a + b, 0) / recentCosts.length;
    const olderAvg = olderCosts.reduce((a, b) => a + b, 0) / olderCosts.length;
    
    return olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0;
  }

  protected saveMetrics(): void {
    const outputPath = this.getOutputPath();
    const dir = path.dirname(outputPath);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    const data = {
      config: this.config,
      summary: {
        totalTicks: this.tickCount,
        executionTime: this.endTime - this.startTime,
        gameOverReason: this.gameOverReason,
        finalCash: this.metrics[this.metrics.length - 1]?.cash || 0,
        totalRevenue: this.calculateTotalRevenue(),
        totalOpex: this.calculateTotalOpex()
      },
      metrics: this.metrics
    };
    
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
  }

  protected getOutputPath(): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return path.join(this.config.outputDir, `${this.config.name}_${timestamp}.json`);
  }

  protected formatNumber(num: number): string {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(0);
  }
}