/** Excel V3 Client Estimator domain types (money source of truth). */

export type SiteUseCase =
  | 'retail_mall'
  | 'workplace'
  | 'hotel_destination'
  | 'urban_public'
  | 'highway_corridor'
  | 'fleet_hub'
  | 'lgu_civic'
  | 'multifamily';

export type OperatorMode = 'Standalone' | 'Shared';

export type ChargerType = 'AC' | 'DC';

export interface ChargerGroupInput {
  name: string;
  qty: number;
  type: ChargerType;
  ratedKw: number;
  powerFactor: number;
  avgSessionHrs: number;
  idleGapHrs: number;
  blockingHrs: number;
  activeDemandHrsDay: number;
  capexPerUnit: number;
}

export interface ClientSiteInputs {
  mode: OperatorMode;
  daysPerMonth: number;
  electricityCostPerKwh: number;
  sellingTariffPerKwh: number;
  variableOpexPerKwh: number;
  fixedSiteOpex: number;
  sharedSiteCapex: number;
  idleFeeRevenue: number;
  otherRevenue: number;
  availability: number;
  billingRealization: number;
  rampUp: number;
  recoveryMultiple: number;
  phase1Share: number;
  phase2Share: number;
  /** Display only in Excel — timeline is always 60 months. */
  timelineMonthsDisplay: number;
}

export interface ClientEstimatorInputs {
  useCase: SiteUseCase;
  site: ClientSiteInputs;
  groups: [ChargerGroupInput, ChargerGroupInput, ChargerGroupInput, ChargerGroupInput];
}

export interface GroupMechanics {
  actualAvgPowerKw: number;
  kwhPerSession: number;
  sessionsPerHr: number;
  kwhPerClockHr: number;
  dailyKwhGroup: number;
}

export interface GroupFinancials {
  name: string;
  monthlyKwh: number;
  revenuePerMo: number;
  elecCostPerMo: number;
  varOpexPerMo: number;
  grossContribPerMo: number;
  groupCapex: number;
  mechanics: GroupMechanics;
}

export type TimelinePhaseLabel = 'Standalone' | 'Phase 1' | 'Phase 2';

export interface TimelineMonth {
  month: number;
  siteOperatingProfit: number;
  operatorShareFraction: number;
  operatorCashFlow: number;
  cumulativeOperatorCf: number;
  recoveryTarget: number;
  recoveryProgress: number;
  phaseLabel: TimelinePhaseLabel;
}

export interface ClientEstimatorResults {
  groups: GroupFinancials[];
  totals: {
    monthlyKwh: number;
    chargingRevenuePerMo: number;
    elecCostPerMo: number;
    varOpexPerMo: number;
    grossContribPerMo: number;
    chargerCapex: number;
  };
  site: {
    totalMonthlyRevenue: number;
    totalMonthlyCost: number;
    siteOperatingProfit: number;
    totalSiteCapex: number;
    /** Phase-1 share forever when Shared — matches Excel K35. */
    selectedModeOperatorProfit: number;
    standalonePaybackMonths: number;
    /** Excel “ROI (years)” = payback months / 12 */
    standalonePaybackYears: number;
    selectedModePaybackMonths: number;
    selectedModePaybackYears: number;
    recoveryTarget: number;
    standaloneRecoveryMonths: number;
    selectedModeInitialRecoveryMonths: number;
    totalChargers: number;
    acChargers: number;
    dcChargers: number;
    siteDailyKwhAdjusted: number;
    siteMonthlyKwh: number;
  };
  timeline: TimelineMonth[];
  timelineSummary: {
    phaseSwitchMonth: number;
    /** Excel K52 — Shared uses (phaseSwitchMonth - 1) / 12 */
    operatorPaybackToTargetYears: number;
    month60CumulativeOperatorCf: number;
    sumSiteOperatingProfit60: number;
    modeNote: string;
  };
}
