import { StateManager } from './StateManager.js';
import { 
  Action, 
  ActionStatus, 
  ActionType,
  BuildDatacenterAction,
  DeployRacksAction,
  SetBudgetAllocationAction,
  SetRegionalPricingAction,
  StartResearchAction
} from '../models/actions/index.js';
import { DataCenter } from '../models/gamestate/index.js';
import { DCStatus } from '../models/gamestate/datacenter.js';
import { DeployedRack, RackType, BASE_RACK_SPECS } from '../models/rack.js';
import { FormFactorType, FORM_FACTOR_SPECS, getFormFactorSpecs } from '../models/gamestate/form-factors.js';
import { v4 as uuidv4 } from 'uuid';

export class ActionProcessor {
  constructor(private stateManager: StateManager) {}
  
  // Queue a new action
  queueAction(action: Action): { success: boolean; error?: string } {
    // Validate the action
    if (!this.validateAction(action)) {
      return { 
        success: false, 
        error: this.getValidationError(action)
      };
    }
    
    // Add to queue
    this.stateManager.queueAction(action);
    
    return { success: true };
  }
  
  // Process all pending actions for current tick
  processActions(currentTick: number): void {
    const state = this.stateManager.getState();
    const actionIds = state.pendingActions.map(a => a.id);
    
    for (const actionId of actionIds) {
      // Get fresh action state for each iteration
      const currentState = this.stateManager.getState();
      const action = currentState.pendingActions.find(a => a.id === actionId);
      if (!action) continue;
      
      // Skip if not ready to execute
      if (action.status === ActionStatus.COMPLETED || action.status === ActionStatus.FAILED) {
        continue;
      }
      
      // Process based on status
      if (action.status === ActionStatus.QUEUED) {
        this.startAction(action, currentTick);
      } else if (action.status === ActionStatus.IN_PROGRESS) {
        this.updateActionProgress(action, currentTick);
      }
    }
    
    // Clean up completed actions
    this.stateManager.removeCompletedActions();
  }
  
  private startAction(action: Action, currentTick: number): void {
    // Validate prerequisites
    if (!this.validateAction(action)) {
      this.stateManager.updateActionStatus(action.id, ActionStatus.FAILED);
      return;
    }
    
    // Deduct costs
    if (action.requirements.cash) {
      this.stateManager.updateCompanyCash(-action.requirements.cash);
    }
    
    // Process immediate actions
    if (action.duration === 0) {
      this.executeAction(action);
      this.stateManager.updateActionStatus(action.id, ActionStatus.COMPLETED, 100);
    } else {
      // Start long-running actions
      action.startedAt = currentTick;
      action.completesAt = currentTick + action.duration;
      action.status = ActionStatus.IN_PROGRESS;
      action.progress = 0;
      
      this.stateManager.updateAction(action.id, {
        startedAt: currentTick,
        completesAt: currentTick + action.duration,
        status: ActionStatus.IN_PROGRESS,
        progress: 0
      });
    }
  }
  
  private updateActionProgress(action: Action, currentTick: number): void {
    if (action.startedAt === undefined || action.duration === undefined) {
      // Try to get from completesAt
      if (action.completesAt === undefined) return;
    }
    
    const duration = action.duration || (action.completesAt! - action.startedAt!);
    const elapsed = currentTick - action.startedAt!;
    const progress = Math.min(100, (elapsed / duration) * 100);
    
    if (progress >= 100 || (action.completesAt && currentTick >= action.completesAt)) {
      // Action complete - execute it
      this.executeAction(action);
      // Only mark as completed if it still exists (wasn't removed due to failure)
      if (this.stateManager.getState().pendingActions.find(a => a.id === action.id)) {
        this.stateManager.updateActionStatus(action.id, ActionStatus.COMPLETED, 100);
      }
    } else {
      // Update progress in state
      this.stateManager.updateActionProgress(action.id, progress);
      this.stateManager.updateActionStatus(action.id, ActionStatus.IN_PROGRESS, progress);
    }
  }
  
  private executeAction(action: Action): void {
    switch (action.type) {
      case ActionType.BUILD_DATACENTER:
        this.executeBuildDatacenter(action as BuildDatacenterAction);
        break;
        
      case ActionType.DEPLOY_RACKS:
        this.executeDeployRacks(action as DeployRacksAction);
        break;
        
      case ActionType.SET_BUDGET_ALLOCATION:
        this.executeSetBudgetAllocation(action as SetBudgetAllocationAction);
        break;
        
      case ActionType.SET_REGIONAL_PRICING:
        this.executeSetRegionalPricing(action as SetRegionalPricingAction);
        break;
        
      case ActionType.START_RESEARCH:
        this.executeStartResearch(action as StartResearchAction);
        break;
        
      // Add more action handlers as needed
      default:
        console.warn(`Unhandled action type: ${action.type}`);
    }
  }
  
  // === ACTION EXECUTORS ===
  
  private executeBuildDatacenter(action: BuildDatacenterAction): void {
    // Support both direct properties and params wrapper
    const params = action.params || action;
    
    // Ensure we have required properties
    if (!params.name || !params.region) {
      console.error('BuildDatacenter missing required properties');
      return;
    }
    
    // Get form factor specs if provided
    let formFactorSpecs = null;
    let footprint = { width: 2, height: 2 }; // Default
    let rackCapacity = 100; // Default
    let powerMW = 10; // Default
    let pue = 1.5; // Default
    let buildCost = (action as any).requirements?.cash || params.estimatedBuildCost || 500000;
    let monthlyOpex = 10000;
    let buildTime = (action as any).duration || params.estimatedConstructionTime || 12;
    
    if (params.formFactor && params.generation) {
      formFactorSpecs = getFormFactorSpecs(params.formFactor, params.generation);
      if (formFactorSpecs) {
        const formFactor = FORM_FACTOR_SPECS[params.formFactor];
        footprint = formFactor.footprint;
        rackCapacity = formFactorSpecs.rackCapacity;
        powerMW = formFactorSpecs.powerMW;
        pue = formFactorSpecs.pue;
        buildCost = formFactorSpecs.buildCost;
        monthlyOpex = formFactorSpecs.monthlyOpexPerRack * rackCapacity;
        buildTime = formFactorSpecs.buildTimeMonths;
      }
    }
    
    const datacenter: DataCenter = {
      id: uuidv4(),
      name: params.name,
      region: params.region,
      status: DCStatus.OPERATIONAL,
      // tier: (action as any).tier || 3, // removed - using networkTier instead
      
      // Form factor fields
      formFactor: params.formFactor,
      generation: params.generation,
      gridPosition: params.gridPosition,
      footprint: footprint,
      
      // Power/cooling/space configuration
      power: params.power ? {
        provisionedMW: params.power.provisionedMW,
        deployedMW: 0  // Start at 0, will be calculated when racks are deployed
      } : {
        provisionedMW: powerMW,
        deployedMW: 0
      },
      
      cooling: params.cooling || 'air',
      
      space: params.space ? {
        totalTiles: params.space.totalTiles,
        serverTiles: Math.floor(params.space.totalTiles * 0.7)  // 70% for servers
      } : {
        totalTiles: footprint.width * footprint.height * 100,
        serverTiles: footprint.width * footprint.height * 70
      },
      
      redundancy: params.redundancy || 'N+1',
      networkTier: params.networkTier || 3,
      automationLevel: params.automationLevel || 0,
      
      utilizationPercent: 0,
      pue: pue,
      slaScore: 95,
      
      maxRackSlots: rackCapacity,
      deployedRacks: [],
      
      totalCapacity: { vcpu: 0, gpu: 0, storage: 0 },
      availableCapacity: { vcpu: 0, gpu: 0, storage: 0 },
      
      buildCost: params.estimatedBuildCost || buildCost,
      monthlyCost: params.estimatedMonthlyCost || monthlyOpex,
      monthlyRevenue: 0,
      
      constructionDuration: params.estimatedConstructionTime || buildTime,
      
      coloSlots: params.coloSlots || 0,
      incidents: 0
    };
    
    this.stateManager.addDatacenter(datacenter);
  }
  
  private executeDeployRacks(action: DeployRacksAction): void {
    const params = action.params || action;
    
    // Handle test format - check if we have direct properties instead of rackDeployment
    if ((action as any).datacenterId && !(params as any).rackDeployment) {
      // Test format with direct properties
      const dcId = (action as any).datacenterId;
      const dc = this.stateManager.getDatacenter(dcId);
      if (!dc) {
        console.error(`Datacenter not found for rack deployment: ${dcId}`);
        // Mark action as failed and remove it
        this.stateManager.updateActionStatus(action.id, ActionStatus.FAILED);
        this.stateManager.removeAction(action.id);
        return;
      }
      
      const deployedRacks: DeployedRack[] = [];
      for (let i = 0; i < ((action as any).quantity || 1); i++) {
        const rack: DeployedRack = {
          id: uuidv4(),
          datacenterId: dcId,
          config: (action as any).config || {
            vcpu: 24,
            gpu: 2,
            storage: 60,
            memory: 128,
            networkBandwidth: 10
          },
          status: 'active',
          health: 100,
          age: 0,
          maintenanceSchedule: null
        } as any;
        deployedRacks.push(rack);
      }
      
      // Store racks in the StateManager
      this.stateManager.deployRacks(dcId, deployedRacks);
      
      // Do not try to update dc.capacity as it doesn't exist in the new model
      // Capacity is calculated from deployed racks
      return;
    }
    
    // Original format with rackDeployment
    const deployedRacks: DeployedRack[] = [];
    
    // Create CPU racks
    for (let i = 0; i < params.rackDeployment.cpuRacks; i++) {
      const rack: DeployedRack = {
        id: uuidv4(),
        rackSpec: {
          type: RackType.CPU,
          generation: params.preferredGenerations?.cpu || 1,
          ...BASE_RACK_SPECS[RackType.CPU],
          researchModifiers: {
            performanceMultiplier: 1.0,
            efficiencyMultiplier: 1.0,
            densityMultiplier: 1.0,
            reliabilityMultiplier: 1.0,
            buildCostMultiplier: 1.0,
            opexMultiplier: 1.0,
            lifespanMultiplier: 1.0,
            advancedFeatures: []
          }
        },
        deployedAt: this.stateManager.getState().currentTick,
        status: 'active',
        utilizationPercent: 0,
        availableCapacity: { vcpu: BASE_RACK_SPECS[RackType.CPU].coresPerRack },
        currentPerformance: BASE_RACK_SPECS[RackType.CPU].performance,
        monthlyRevenue: 0,
        monthlyOpex: BASE_RACK_SPECS[RackType.CPU].economics.monthlyOpex
      };
      deployedRacks.push(rack);
    }
    
    // Create GPU racks
    for (let i = 0; i < params.rackDeployment.gpuRacks; i++) {
      const rack: DeployedRack = {
        id: uuidv4(),
        rackSpec: {
          type: RackType.GPU,
          generation: params.preferredGenerations?.gpu || 1,
          ...BASE_RACK_SPECS[RackType.GPU],
          researchModifiers: {
            performanceMultiplier: 1.0,
            efficiencyMultiplier: 1.0,
            densityMultiplier: 1.0,
            reliabilityMultiplier: 1.0,
            buildCostMultiplier: 1.0,
            opexMultiplier: 1.0,
            lifespanMultiplier: 1.0,
            advancedFeatures: []
          }
        },
        deployedAt: this.stateManager.getState().currentTick,
        status: 'active',
        utilizationPercent: 0,
        availableCapacity: { gpu: BASE_RACK_SPECS[RackType.GPU].coresPerRack },
        currentPerformance: BASE_RACK_SPECS[RackType.GPU].performance,
        monthlyRevenue: 0,
        monthlyOpex: BASE_RACK_SPECS[RackType.GPU].economics.monthlyOpex
      };
      deployedRacks.push(rack);
    }
    
    // Create Storage racks
    for (let i = 0; i < params.rackDeployment.storageRacks; i++) {
      const rack: DeployedRack = {
        id: uuidv4(),
        rackSpec: {
          type: RackType.STORAGE,
          generation: params.preferredGenerations?.storage || 1,
          ...BASE_RACK_SPECS[RackType.STORAGE],
          researchModifiers: {
            performanceMultiplier: 1.0,
            efficiencyMultiplier: 1.0,
            densityMultiplier: 1.0,
            reliabilityMultiplier: 1.0,
            buildCostMultiplier: 1.0,
            opexMultiplier: 1.0,
            lifespanMultiplier: 1.0,
            advancedFeatures: []
          }
        },
        deployedAt: this.stateManager.getState().currentTick,
        status: 'active',
        utilizationPercent: 0,
        availableCapacity: { storage: BASE_RACK_SPECS[RackType.STORAGE].coresPerRack * 10 }, // 10TB per core
        currentPerformance: BASE_RACK_SPECS[RackType.STORAGE].performance,
        monthlyRevenue: 0,
        monthlyOpex: BASE_RACK_SPECS[RackType.STORAGE].economics.monthlyOpex
      };
      deployedRacks.push(rack);
    }
    
    this.stateManager.deployRacks(params.datacenterId, deployedRacks);
  }
  
  private executeSetBudgetAllocation(action: SetBudgetAllocationAction): void {
    const allocation = action.params?.allocation || (action as any).allocation;
    if (!allocation) return;
    
    // Handle both naming conventions
    const capex = allocation.capex || (allocation as any).infrastructure || 40;
    const opex = allocation.opex || (allocation as any).operations || 40;
    const rnd = allocation.rnd || (allocation as any).research || 20;
    
    // Update player budget allocation - use the setBudgetAllocation method
    this.stateManager.setBudgetAllocation(capex, opex, rnd);
  }
  
  private executeSetRegionalPricing(action: SetRegionalPricingAction): void {
    // Handle both params and direct properties
    const region = action.params?.region || (action as any).region;
    const pricing = action.params?.pricing || (action as any).pricing;
    
    if (!region || !pricing) {
      console.warn('SetRegionalPricing action missing region or pricing');
      return;
    }
    
    // Store pricing in state manager
    this.stateManager.setRegionalPricing(
      region,
      pricing.vcpuPrice || (pricing as any).vcpu || 10,
      pricing.gpuPrice || (pricing as any).gpu || 100,
      pricing.storagePrice || (pricing as any).storage || 0.1,
      pricing.egressPrice || (pricing as any).egress || 0.05
    );
    
    console.log(`Pricing set for ${region}: vCPU=$${pricing.vcpuPrice || (pricing as any).vcpu}, GPU=$${pricing.gpuPrice || (pricing as any).gpu}`);
  }
  
  private executeStartResearch(action: StartResearchAction): void {
    const nodeId = action.params?.researchNodeId || (action as any).nodeId || (action as any).researchNodeId;
    if (nodeId) {
      this.stateManager.startResearch(nodeId);
    }
    
    // Set research budget if provided
    if (action.params?.monthlyBudget) {
      const state = this.stateManager.getState();
      state.research.budget = action.params.monthlyBudget;
    }
  }
  
  // === VALIDATION ===
  
  private getValidationError(action: Action): string {
    const state = this.stateManager.getState();
    
    // Check cash requirements
    if (action.requirements?.cash && !this.stateManager.canAfford(action.requirements.cash)) {
      return `Insufficient funds. Required: $${action.requirements.cash.toLocaleString()}, Available: $${state.player.cash.toLocaleString()}`;
    }
    
    // Check research requirements
    if (action.requirements?.researchCompleted) {
      const missingResearch = action.requirements.researchCompleted.filter(
        nodeId => !this.stateManager.isResearchCompleted([nodeId])
      );
      if (missingResearch.length > 0) {
        return `Missing research requirements: ${missingResearch.join(', ')}`;
      }
    }
    
    // Check datacenter requirements for rack deployment
    if (action.type === ActionType.DEPLOY_RACKS) {
      const deployAction = action as DeployRacksAction;
      const dcId = (deployAction as any).datacenterId || deployAction.params?.datacenterId;
      if (dcId && !this.stateManager.hasDatacenter(dcId)) {
        return `Datacenter not found: ${dcId}`;
      }
      
      const dc = dcId ? this.stateManager.getDatacenter(dcId) : null;
      if (dc) {
        if ((deployAction.requirements as any)?.datacenterSpace && 
            (dc as any).capacity?.racks?.available < (deployAction.requirements as any).datacenterSpace) {
          return `Insufficient rack space. Required: ${(deployAction.requirements as any).datacenterSpace}, Available: ${(dc as any).capacity?.racks?.available}`;
        }
      }
    }
    
    // Check regional presence
    if (action.requirements?.regionPresence) {
      const buildAction = action as BuildDatacenterAction;
      if (buildAction.region && !this.stateManager.hasRegionalPresence(buildAction.region)) {
        return `No regional presence in ${buildAction.region}`;
      }
    }
    
    return 'Unknown validation error';
  }
  
  private validateAction(action: Action): boolean {
    const state = this.stateManager.getState();
    
    // Check cash requirements
    if (action.requirements?.cash && !this.stateManager.canAfford(action.requirements.cash)) {
      console.log(`Action ${action.type} failed: insufficient funds`);
      return false;
    }
    
    // Check research requirements  
    if (action.requirements?.researchCompleted) {
      if (!this.stateManager.isResearchCompleted(action.requirements.researchCompleted)) {
        console.log(`Action ${action.type} failed: missing research`);
        return false;
      }
    }
    
    // Check datacenter requirements for rack deployment
    if (action.type === ActionType.DEPLOY_RACKS) {
      const deployAction = action as DeployRacksAction;
      const dcId = (deployAction as any).datacenterId || deployAction.params?.datacenterId;
      if (dcId && !this.stateManager.hasDatacenter(dcId)) {
        console.log(`Action ${action.type} failed: datacenter not found`);
        return false;
      }
      
      const dc = dcId ? this.stateManager.getDatacenter(dcId) : null;
      if (dc && (deployAction.requirements as any)?.datacenterSpace) {
        if (!(dc as any).capacity?.racks?.available || 
            (dc as any).capacity.racks.available < (deployAction.requirements as any).datacenterSpace) {
          console.log(`Action ${action.type} failed: insufficient rack space`);
          return false;
        }
      }
    }
    
    // Check region presence
    if (action.requirements?.regionPresence) {
      // regionPresence is a boolean - if true, check if we have presence in the action's region
      const targetRegion = (action as any).region || (action as any).params?.region;
      if (targetRegion) {
        const hasPresence = this.stateManager.hasRegionalPresence(targetRegion);
        if (!hasPresence) {
          console.log(`Action ${action.type} failed: no presence in region ${targetRegion}`);
          return false;
        }
      }
    }
    
    // Check datacenter requirements
    if (action.requirements.datacenterOperational) {
      if (!this.stateManager.hasDatacenter(action.requirements.datacenterOperational)) {
        console.log(`Action ${action.type} failed: datacenter not found`);
        return false;
      }
    }
    
    return true;
  }
}