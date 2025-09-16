import { CompetitorArchetype, GeographicalRegion } from '../initialization';
export interface Competitor {
    id: string;
    name: string;
    archetype: CompetitorArchetype;
    estimatedRevenue: number;
    marketShare: number;
    aggressiveness: number;
    focusRegions: GeographicalRegion[];
    recentActions: string[];
    reputation: number;
    datacenterCount: number;
}
//# sourceMappingURL=competitor.d.ts.map