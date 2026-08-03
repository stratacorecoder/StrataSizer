export type LocationType = 'mall' | 'highway' | 'condo' | 'office' | 'gas_station';

export type UtilityRateClass = 'meralco_commercial' | 'meralco_industrial' | 'provincial_du' | 'custom';

export type FinancingType = 'cash' | 'loan' | 'no_capex';

export interface SiteProfile {
  locationType: LocationType;
  dailyTraffic: number; // vehicles passing or entering per day
  dwellTimeMinutes: number; // average duration of stay in minutes
  evAdoptionRatePercent: number; // % of total traffic that are EVs seeking charge
  availableGridKw: number; // Available grid capacity in kW
  utilityRateClass: UtilityRateClass;
}

export interface ChargerSelection {
  // AC Level 2 (7-22kW)
  acLevel2Ports: number;
  acPowerKw: number;
  acCapexPerPort: number; // PHP

  // DC Fast (30-60kW)
  dcFastPorts: number;
  dcPowerKw: number;
  dcCapexPerPort: number; // PHP

  // DC Ultra-Fast (100kW+)
  dcUltraFastPorts: number;
  dcUltraPowerKw: number;
  dcUltraCapexPerPort: number; // PHP

  // Installation & Civil Works per port
  installationCostPerPort: number; // PHP
}

export interface FinancialAssumptions {
  // Utility & Tariff (PHP/kWh)
  electricityCostPerKwh: number;
  
  // Pricing charged to EV drivers (PHP/kWh)
  driverPriceAcPerKwh: number;
  driverPriceDcPerKwh: number;
  driverPriceDcUltraPerKwh: number;

  // Operating Expenses (OPEX)
  maintenancePercentAnnual: number; // % of Total Hardware CAPEX per year
  networkSoftwareFeeMonthlyPerPort: number; // PHP/month per port
  insuranceAnnualPercent: number; // % of Hardware CAPEX
  landRentMonthly: number; // PHP/month total site rent

  // Financing
  financingType: FinancingType;
  downPaymentPercent: number; // e.g., 30%
  loanInterestRateAnnual: number; // e.g., 9.5%
  loanTermYears: number; // e.g., 5
  /** Operator share of monthly operating profit under No CAPEX (0–100). Investor gets the rest. */
  operatorProfitSharePercent: number;

  // Utilization Ramp Curve (% of maximum operating hours per day, e.g. max 16 hrs/day)
  utilizationRamp: {
    month1to6: number;   // e.g. 18%
    month7to12: number;  // e.g. 28%
    year2: number;       // e.g. 42%
    year3: number;       // e.g. 58%
    year4to5: number;    // e.g. 70%
  };
}

export interface MonthlyData {
  month: number;
  utilizationPercent: number;
  kwhDelivered: number;
  revenue: number;
  electricityCost: number;
  opex: number;
  debtService: number;
  /** Gross revenue − electricity − OPEX (before debt / profit share). */
  operatingProfit: number;
  /** Operator portion after profit share (No CAPEX) or full residual (cash/loan). */
  operatorShare: number;
  /** Capex partner / investor portion (No CAPEX only; else 0). */
  investorShare: number;
  netCashFlow: number;
  cumulativeCashFlow: number;
}

export interface YearlyData {
  year: number;
  utilizationPercent: number;
  kwhDelivered: number;
  grossRevenue: number;
  electricityCost: number;
  opexTotal: number;
  netOperatingIncome: number; // EBITDA-like before debt
  debtService: number;
  freeCashFlow: number;
  cumulativeCashFlow: number;
}

export interface CalculationResults {
  totalCapex: number;
  hardwareCapex: number;
  installationCapex: number;
  equityInvestment: number; // Initial cash outlay (Cash = 100% CAPEX, Loan = Downpayment, No CAPEX = 0)
  loanAmount: number;
  monthlyDebtPayment: number;
  /** True when site host funds $0 CAPEX and shares operating profit with the capex partner. */
  isNoCapexModel: boolean;
  operatorProfitSharePercent: number;
  investorProfitSharePercent: number;
  fiveYearOperatorProfit: number;
  fiveYearInvestorProfit: number;
  
  // Sizing & Grid Load Metrics
  totalKwDemand: number;
  availableGridKw: number;
  isGridOverloaded: boolean;
  gridUtilizationPercent: number;
  recommendedAcPorts: number;
  recommendedDcPorts: number;
  recommendedDcUltraPorts: number;
  
  // Throughput & Traffic Feasibility
  maxDailyKwhCapacity: number;
  expectedDailySessions: number;
  trafficDemandSessionsPerDay: number;
  isTrafficConstrained: boolean;

  // Financial Outputs
  yearlyBreakdown: YearlyData[];
  monthlyBreakdown: MonthlyData[];
  paybackPeriodMonths: number | null; // null if never pays back within 60 months
  fiveYearRoiPercent: number;
  npv: number;
  irr: number | null;
}

export interface SensitivityMatrixCell {
  var1Value: number;
  var2Value: number;
  paybackMonths: number | null;
  fiveYearRoi: number;
  npv: number;
  fiveYearOperatorProfit: number;
}

export interface SensitivityMatrix {
  var1Name: string;
  var1Label: string;
  var1Unit: string;
  var1Values: number[];
  var2Name: string;
  var2Label: string;
  var2Unit: string;
  var2Values: number[];
  matrix: SensitivityMatrixCell[][];
}
