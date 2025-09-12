
export enum ResearchCategory {
  HARDWARE_UPGRADES = 'hardware_upgrades',
  DC_DESIGN = 'dc_design', 
  FUTURE_HARDWARE = 'future_hardware'
}

export enum ResearchStatus {
  LOCKED = 'locked',
  AVAILABLE = 'available',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

export interface ResearchNode {
  id: string;
  name: string;
  category: ResearchCategory;
  status: ResearchStatus;
  
  // Research mechanics
  cost: number;
  duration: number; // months
  progress: number; // 0-100%
  prerequisites: string[]; // other research node IDs
  
  // Effects when completed
  effects: {
    // Performance improvements
    pueImprovement?: number;
    slaImprovement?: number;
    densityImprovement?: number;
    
    // Cost reductions
    buildCostReduction?: number;
    opexReduction?: number;
    
    // New capabilities
    unlocksHardwareGen?: number;
  };
  
  // Scope of effects
  retroactive: boolean; // applies to existing DCs
  futureOnly: boolean;  // only applies to new builds
}

export interface ResearchState {
  nodes: ResearchNode[];
  activeProjects: string[]; // research node IDs currently being worked on
  budget: number; // monthly R&D spend
}