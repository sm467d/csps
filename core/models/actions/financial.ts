import { BaseAction, ActionType, ActionCategory } from './base';
import { GeographicalRegion } from '../initialization';

// === TAKE LOAN ===
export interface TakeLoanParams {
  // Loan terms
  principal: number;           // $ amount to borrow
  interestRate: number;        // annual % rate
  termMonths: number;          // loan duration
  
  // Loan type
  loanType: 'working_capital' | 'equipment_financing' | 'construction' | 'acquisition';
  
  // Collateral (if required)
  collateralType?: 'datacenter_assets' | 'revenue_stream' | 'equipment' | 'unsecured';
  collateralValue?: number;    // estimated value of collateral
  
  // Use of funds
  intendedUse: string;         // description of how funds will be used
  
  // Lender requirements
  personalGuarantee: boolean;
  financialCovenants?: string[]; // e.g., minimum cash balance, debt ratios
  
  // Calculated terms (populated by system based on credit profile)
  creditScore?: number;        // company credit score
  approvedAmount?: number;     // may be less than requested
  monthlyPayment?: number;     // calculated payment amount
}

export interface TakeLoanAction extends BaseAction {
  type: ActionType.TAKE_LOAN;
  category: ActionCategory.SCHEDULED; // loan approval takes time
  params: TakeLoanParams;
}

// === REPAY LOAN ===
export interface RepayLoanParams {
  loanId: string;              // ID of existing loan
  
  // Repayment strategy
  repaymentType: 'full_payoff' | 'partial_payment' | 'refinance';
  
  // For partial payment
  additionalPrincipal?: number; // extra principal payment
  
  // For refinance
  newLoanTerms?: {
    interestRate: number;
    termMonths: number;
    newLender?: string;
  };
  
  // Financial impact
  currentBalance?: number;      // remaining loan balance
  prepaymentPenalty?: number;   // early payoff penalty
  interestSavings?: number;     // interest saved by early payoff
}

export interface RepayLoanAction extends BaseAction {
  type: ActionType.REPAY_LOAN;
  category: ActionCategory.IMMEDIATE;
  params: RepayLoanParams;
}

// === BUY CARBON CREDITS ===
export interface BuyCarbonCreditsParams {
  // Carbon credits purchase
  creditsToByy: number;        // metric tons CO2 equivalent
  maxPricePerCredit: number;   // maximum $ per credit willing to pay
  
  // Credit preferences
  creditType: 'renewable_energy' | 'forestry' | 'carbon_capture' | 'verified_emission_reduction' | 'any';
  vintageYear?: number;        // year credits were generated (newer = more expensive)
  
  // Certification requirements
  requiredStandards?: string[]; // e.g., 'VCS', 'Gold Standard', 'CAR'
  additionalityRequired: boolean; // credits must represent additional emissions reductions
  
  // Strategy
  purchaseStrategy: 'immediate' | 'dollar_cost_average' | 'market_order';
  averagingMonths?: number;     // for dollar cost averaging
  
  // Impact projections
  projectedCarbonNeutrality?: number; // months to carbon neutrality
  reputationImpact?: number;    // expected reputation boost
  marketingValue?: number;      // marketing/PR value
}

export interface BuyCarbonCreditsAction extends BaseAction {
  type: ActionType.BUY_CARBON_CREDITS;
  category: ActionCategory.IMMEDIATE;
  params: BuyCarbonCreditsParams;
}

// === HEDGE POWER PRICE ===
export interface HedgePowerPriceParams {
  // Hedging parameters
  region: GeographicalRegion;   // region to hedge power prices
  hedgeAmount: number;          // MW to hedge
  hedgeDuration: number;        // months of hedging
  
  // Hedging instrument
  instrumentType: 'fixed_price_contract' | 'power_purchase_agreement' | 'futures' | 'options';
  
  // For fixed price contracts
  fixedPricePerMWh?: number;    // locked-in price per MWh
  
  // For PPAs (Power Purchase Agreements)
  renewableEnergyType?: 'solar' | 'wind' | 'hydro' | 'nuclear';
  sustainabilityCertificates: boolean; // include renewable energy certificates
  
  // For futures/options
  strikePrice?: number;         // option strike price
  premiumCost?: number;         // upfront premium to pay
  
  // Risk management
  hedgeRatio: number;           // % of power consumption to hedge (0-100)
  
  // Financial projections
  currentSpotPrice?: number;    // current power price for comparison
  volatilityProtection?: number; // $ protected from price swings
  expectedSavings?: number;     // projected annual savings
  maxDownsideRisk?: number;     // maximum loss if prices move against position
}

export interface HedgePowerPriceAction extends BaseAction {
  type: ActionType.HEDGE_POWER_PRICE;
  category: ActionCategory.SCHEDULED; // contracts take time to negotiate
  params: HedgePowerPriceParams;
}

// Union type for all financial actions
export type FinancialAction = 
  | TakeLoanAction
  | RepayLoanAction
  | BuyCarbonCreditsAction
  | HedgePowerPriceAction;