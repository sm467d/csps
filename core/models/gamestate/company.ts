export interface Company {
  id: string;
  name: string;
  cash: number;
  
  // Budget allocations (user-set percentages)
  budgetAllocation: {
    capex: number; // 0-100%
    opex: number;  // 0-100% 
    rnd: number;   // 0-100%
  };
  
  // Financial metrics
  monthlyRevenue: number;
  monthlyOpex: number;
  annualRevenue: number;
  profitMargin: number;
  
  // Performance metrics
  globalMarketShare: number;
  reputation: number; // SLA score
  carbonFootprint: number; // kgCO2e
}