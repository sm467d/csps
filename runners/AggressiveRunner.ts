import { BaseRunner, AIStrategy } from './BaseRunner.js';
import { GameState } from '../core/models/gamestate/index.js';
import { TickResult } from '../core/engine/SimulationEngine.js';
import { GeographicalRegion } from '../core/models/initialization.js';

export class AggressiveRunner extends BaseRunner {
  private lastExpansionTick: number = 0;
  private lastResearchTick: number = 0;
  private regionsEntered: Set<string> = new Set();
  private researchQueue: string[] = [
    'COMPUTE_EFFICIENCY_1',
    'COOLING_SYSTEMS_1',
    'STORAGE_EFFICIENCY_1',
    'COMPUTE_EFFICIENCY_2',
    'RENEWABLE_ENERGY_1',
    'AI_OPERATIONS_1',
    'QUANTUM_READY_1',
    'EDGE_COMPUTING_1',
    'NEXT_GEN_HARDWARE_1'
  ];

  protected makeDecisions(state: GameState, lastTick: TickResult): void {
    // Aggressive strategy: Expand rapidly, take market share, worry about profits later
    
    // 1. Check if we need to expand to new regions
    if (this.shouldExpand(state)) {
      this.expandToNewRegion(state);
    }
    
    // 2. Build datacenters in existing regions if we have cash
    if (state.player.cash > 5000000 && this.tickCount - this.lastExpansionTick > 30) {
      this.buildMoreInfrastructure(state);
    }
    
    // 3. Deploy racks to existing datacenters
    this.deployRacksToDatacenters(state);
    
    // 4. Set aggressive pricing (undercut competition)
    if (this.tickCount % 60 === 0) { // Every 2 months
      this.updatePricing(state);
    }
    
    // 5. Start research if possible
    if (this.tickCount - this.lastResearchTick > 10) {
      this.startNextResearch(state);
    }
  }

  private shouldExpand(state: GameState): boolean {
    // Expand if we have cash and haven't expanded recently
    return state.player.cash > 3000000 &&  // Reduced from 8M
           this.tickCount - this.lastExpansionTick > 60 &&
           this.regionsEntered.size < 5;
  }

  private expandToNewRegion(state: GameState): void {
    const allRegions = [
      GeographicalRegion.NORTH_AMERICA,
      GeographicalRegion.EUROPE,
      GeographicalRegion.ASIA_PACIFIC,
      GeographicalRegion.SOUTH_AMERICA,
      GeographicalRegion.AFRICA,
      GeographicalRegion.MIDDLE_EAST,
      GeographicalRegion.OCEANIA
    ];
    
    // Find regions we haven't entered
    const availableRegions = allRegions.filter(r => !this.regionsEntered.has(r));
    
    if (availableRegions.length > 0) {
      // Pick the region with highest demand
      let bestRegion = availableRegions[0];
      let bestDemand = 0;
      
      for (const region of availableRegions) {
        const market = state.regionalMarkets.find(m => m.region === region);
        if (market) {
          const totalDemand = (market.demand?.vcpu || 0) + 
                            (market.demand?.gpu || 0) * 10 + 
                            (market.demand?.storage || 0);
          if (totalDemand > bestDemand) {
            bestDemand = totalDemand;
            bestRegion = region;
          }
        }
      }
      
      // Build a datacenter in the new region
      if (this.buildDatacenter(bestRegion, 1)) {  // Reduced from 4 to 1
        this.regionsEntered.add(bestRegion);
        this.lastExpansionTick = this.tickCount;
        console.log(`\n🌍 Expanding to ${bestRegion}!`);
      }
    }
  }

  private buildMoreInfrastructure(state: GameState): void {
    // Build additional datacenters in regions with high utilization
    for (const dc of state.datacenters) {
      if (dc.utilizationPercent > 80 && dc.status === 'operational') {  // Increased threshold
        // Build another DC in the same region
        if (this.buildDatacenter(dc.region, 1)) {  // Reduced from 3 to 1
          this.lastExpansionTick = this.tickCount;
          console.log(`\n🏗️ Building additional DC in ${dc.region}`);
          break; // One at a time
        }
      }
    }
  }

  private deployRacksToDatacenters(state: GameState): void {
    // Deploy racks aggressively to all operational datacenters
    for (const dc of state.datacenters) {
      if (dc.status === 'operational' && state.player.cash > 200000) {  // Reduced from 500k
        const availableSpace = (dc.capacity?.racks?.available || 0);
        
        if (availableSpace > 10) {
          // Deploy a mix of rack types
          const deployCount = Math.min(20, availableSpace, Math.floor(state.player.cash / 50000));
          
          if (deployCount > 0) {
            // 60% CPU, 30% GPU, 10% Storage
            const cpuRacks = Math.floor(deployCount * 0.6);
            const gpuRacks = Math.floor(deployCount * 0.3);
            const storageRacks = deployCount - cpuRacks - gpuRacks;
            
            if (cpuRacks > 0) this.deployRacks(dc.id, cpuRacks, 'cpu');
            if (gpuRacks > 0) this.deployRacks(dc.id, gpuRacks, 'gpu');
            if (storageRacks > 0) this.deployRacks(dc.id, storageRacks, 'storage');
          }
        }
      }
    }
  }

  private updatePricing(state: GameState): void {
    // Set budget pricing to gain market share
    for (const market of state.regionalMarkets) {
      if (this.regionsEntered.has(market.region)) {
        this.setPricing(market.region, 'budget');
      }
    }
  }

  private startNextResearch(state: GameState): void {
    // Start the next research in queue if we can afford it
    if (state.player.cash > 200000) {
      for (const nodeId of this.researchQueue) {
        const isCompleted = state.research?.completedNodes?.has?.(nodeId) || false;
        const isActive = state.research?.activeProjects?.includes(nodeId) || false;
        
        if (!isCompleted && !isActive) {
          if (this.startResearch(nodeId)) {
            this.lastResearchTick = this.tickCount;
            console.log(`\n🔬 Started research: ${nodeId}`);
            break;
          }
        }
      }
    }
  }
}