import { CompetitorArchetype, GeographicalRegion } from '../initialization';

export interface Competitor {
  id: string;
  name: string;
  archetype: CompetitorArchetype;
  
  // Financial position
  estimatedRevenue: number;
  marketShare: number;
  
  // Strategy indicators
  aggressiveness: number;
  focusRegions: GeographicalRegion[];
  
  // Recent actions (for player intelligence)
  recentActions: string[];
  
  // Performance
  reputation: number;
  datacenterCount: number;
}