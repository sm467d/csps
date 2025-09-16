import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';
export interface TakeLoanParams {
    principal: number;
    interestRate: number;
    termMonths: number;
    loanType: 'working_capital' | 'equipment_financing' | 'construction' | 'acquisition';
    collateralType?: 'datacenter_assets' | 'revenue_stream' | 'equipment' | 'unsecured';
    collateralValue?: number;
    intendedUse: string;
    personalGuarantee: boolean;
    financialCovenants?: string[];
    creditScore?: number;
    approvedAmount?: number;
    monthlyPayment?: number;
}
export interface TakeLoanAction extends BaseAction {
    type: ActionType.TAKE_LOAN;
    category: ActionCategory.SCHEDULED;
    params: TakeLoanParams;
}
export interface RepayLoanParams {
    loanId: string;
    repaymentType: 'full_payoff' | 'partial_payment' | 'refinance';
    additionalPrincipal?: number;
    newLoanTerms?: {
        interestRate: number;
        termMonths: number;
        newLender?: string;
    };
    currentBalance?: number;
    prepaymentPenalty?: number;
    interestSavings?: number;
}
export interface RepayLoanAction extends BaseAction {
    type: ActionType.REPAY_LOAN;
    category: ActionCategory.IMMEDIATE;
    params: RepayLoanParams;
}
export interface BuyCarbonCreditsParams {
    creditsToByy: number;
    maxPricePerCredit: number;
    creditType: 'renewable_energy' | 'forestry' | 'carbon_capture' | 'verified_emission_reduction' | 'any';
    vintageYear?: number;
    requiredStandards?: string[];
    additionalityRequired: boolean;
    purchaseStrategy: 'immediate' | 'dollar_cost_average' | 'market_order';
    averagingMonths?: number;
    projectedCarbonNeutrality?: number;
    reputationImpact?: number;
    marketingValue?: number;
}
export interface BuyCarbonCreditsAction extends BaseAction {
    type: ActionType.BUY_CARBON_CREDITS;
    category: ActionCategory.IMMEDIATE;
    params: BuyCarbonCreditsParams;
}
export interface HedgePowerPriceParams {
    region: GeographicalRegion;
    hedgeAmount: number;
    hedgeDuration: number;
    instrumentType: 'fixed_price_contract' | 'power_purchase_agreement' | 'futures' | 'options';
    fixedPricePerMWh?: number;
    renewableEnergyType?: 'solar' | 'wind' | 'hydro' | 'nuclear';
    sustainabilityCertificates: boolean;
    strikePrice?: number;
    premiumCost?: number;
    hedgeRatio: number;
    currentSpotPrice?: number;
    volatilityProtection?: number;
    expectedSavings?: number;
    maxDownsideRisk?: number;
}
export interface HedgePowerPriceAction extends BaseAction {
    type: ActionType.HEDGE_POWER_PRICE;
    category: ActionCategory.SCHEDULED;
    params: HedgePowerPriceParams;
}
export type FinancialAction = TakeLoanAction | RepayLoanAction | BuyCarbonCreditsAction | HedgePowerPriceAction;
//# sourceMappingURL=financial.d.ts.map