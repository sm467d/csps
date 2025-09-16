export interface Company {
    id: string;
    name: string;
    cash: number;
    budgetAllocation: {
        capex: number;
        opex: number;
        rnd: number;
    };
    monthlyRevenue: number;
    monthlyOpex: number;
    annualRevenue: number;
    profitMargin: number;
    globalMarketShare: number;
    reputation: number;
    carbonFootprint: number;
}
//# sourceMappingURL=company.d.ts.map