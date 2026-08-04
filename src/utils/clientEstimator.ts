import type {
  ChargerGroupInput,
  ClientEstimatorInputs,
  ClientEstimatorResults,
  ClientSiteInputs,
  GroupFinancials,
  GroupMechanics,
  TimelineMonth,
  TimelinePhaseLabel,
} from '../types/clientEstimator';

export const TIMELINE_MONTHS = 60;

function safeDiv(numerator: number, denominator: number): number {
  if (denominator === 0 || !Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    return 0;
  }
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : 0;
}

function qtyOrZero(qty: number | null | undefined): number {
  if (qty == null || Number.isNaN(qty)) return 0;
  return qty;
}

export function calculateGroupMechanics(group: ChargerGroupInput): GroupMechanics {
  const qty = qtyOrZero(group.qty);
  const actualAvgPowerKw = qty * group.ratedKw * group.powerFactor;
  const kwhPerSession = qty === 0 ? 0 : actualAvgPowerKw * group.avgSessionHrs;
  const cycleHrs = group.avgSessionHrs + group.idleGapHrs + group.blockingHrs;
  const sessionsPerHr = qty === 0 || cycleHrs === 0 ? 0 : 1 / cycleHrs;
  const kwhPerClockHr = qty === 0 ? 0 : kwhPerSession * sessionsPerHr;
  const dailyKwhGroup = qty === 0 ? 0 : kwhPerClockHr * group.activeDemandHrsDay;

  return {
    actualAvgPowerKw,
    kwhPerSession,
    sessionsPerHr,
    kwhPerClockHr,
    dailyKwhGroup,
  };
}

export function calculateGroupFinancials(
  group: ChargerGroupInput,
  site: ClientSiteInputs
): GroupFinancials {
  const mechanics = calculateGroupMechanics(group);
  const qty = qtyOrZero(group.qty);

  const monthlyKwh =
    mechanics.dailyKwhGroup *
    site.daysPerMonth *
    site.availability *
    site.billingRealization *
    site.rampUp;

  const revenuePerMo = monthlyKwh * site.sellingTariffPerKwh;
  const elecCostPerMo = monthlyKwh * site.electricityCostPerKwh;
  const varOpexPerMo = monthlyKwh * site.variableOpexPerKwh;
  const grossContribPerMo = revenuePerMo - elecCostPerMo - varOpexPerMo;
  const groupCapex = qty * group.capexPerUnit;

  return {
    name: group.name,
    monthlyKwh,
    revenuePerMo,
    elecCostPerMo,
    varOpexPerMo,
    grossContribPerMo,
    groupCapex,
    mechanics,
  };
}

export function buildTimeline(
  site: ClientSiteInputs,
  siteOperatingProfit: number,
  recoveryTarget: number
): TimelineMonth[] {
  const months: TimelineMonth[] = [];
  let cumulative = 0;

  for (let month = 1; month <= TIMELINE_MONTHS; month++) {
    let share: number;
    let phaseLabel: TimelinePhaseLabel;

    if (site.mode === 'Standalone') {
      share = 1;
      phaseLabel = 'Standalone';
    } else if (month === 1) {
      share = site.phase1Share;
      phaseLabel = 'Phase 1';
    } else {
      // Excel: IF(E{prev} < recoveryTarget, phase1, phase2)
      share = cumulative < recoveryTarget ? site.phase1Share : site.phase2Share;
      phaseLabel = share === site.phase1Share ? 'Phase 1' : 'Phase 2';
    }

    const operatorCashFlow = siteOperatingProfit * share;
    cumulative += operatorCashFlow;

    months.push({
      month,
      siteOperatingProfit,
      operatorShareFraction: share,
      operatorCashFlow,
      cumulativeOperatorCf: cumulative,
      recoveryTarget,
      recoveryProgress: safeDiv(cumulative, recoveryTarget),
      phaseLabel,
    });
  }

  return months;
}

export function calculateClientEstimator(inputs: ClientEstimatorInputs): ClientEstimatorResults {
  const { site, groups } = inputs;
  const groupFinancials = groups.map((g) => calculateGroupFinancials(g, site));

  const totals = {
    monthlyKwh: groupFinancials.reduce((s, g) => s + g.monthlyKwh, 0),
    chargingRevenuePerMo: groupFinancials.reduce((s, g) => s + g.revenuePerMo, 0),
    elecCostPerMo: groupFinancials.reduce((s, g) => s + g.elecCostPerMo, 0),
    varOpexPerMo: groupFinancials.reduce((s, g) => s + g.varOpexPerMo, 0),
    grossContribPerMo: groupFinancials.reduce((s, g) => s + g.grossContribPerMo, 0),
    chargerCapex: groupFinancials.reduce((s, g) => s + g.groupCapex, 0),
  };

  const totalMonthlyRevenue =
    totals.chargingRevenuePerMo + site.idleFeeRevenue + site.otherRevenue;
  const totalMonthlyCost = totals.elecCostPerMo + totals.varOpexPerMo + site.fixedSiteOpex;
  const siteOperatingProfit = totalMonthlyRevenue - totalMonthlyCost;
  const totalSiteCapex = totals.chargerCapex + site.sharedSiteCapex;

  // Excel K35: Shared uses Phase 1 share only (not timeline-aware)
  const selectedModeOperatorProfit =
    site.mode === 'Standalone' ? siteOperatingProfit : siteOperatingProfit * site.phase1Share;

  const standalonePaybackMonths = safeDiv(totalSiteCapex, siteOperatingProfit);
  const standalonePaybackYears = safeDiv(standalonePaybackMonths, 12);
  const selectedModePaybackMonths = safeDiv(totalSiteCapex, selectedModeOperatorProfit);
  const selectedModePaybackYears = safeDiv(selectedModePaybackMonths, 12);

  const recoveryTarget = totalSiteCapex * site.recoveryMultiple;
  const standaloneRecoveryMonths = safeDiv(recoveryTarget, siteOperatingProfit);
  const selectedModeInitialRecoveryMonths = safeDiv(recoveryTarget, selectedModeOperatorProfit);

  const totalChargers = groups.reduce((s, g) => s + qtyOrZero(g.qty), 0);
  const acChargers = groups.reduce(
    (s, g) => s + (g.type === 'AC' ? qtyOrZero(g.qty) : 0),
    0
  );
  const dcChargers = groups.reduce(
    (s, g) => s + (g.type === 'DC' ? qtyOrZero(g.qty) : 0),
    0
  );

  const siteDailyKwhAdjusted =
    groupFinancials.reduce((s, g) => s + g.mechanics.dailyKwhGroup, 0) *
    site.availability *
    site.billingRealization *
    site.rampUp;

  const timeline = buildTimeline(site, siteOperatingProfit, recoveryTarget);

  // Excel K51 = MATCH("Phase 2", …) - 1  (last Phase-1 month; 0 if never / Standalone)
  let phaseSwitchMonth = 0;
  if (site.mode !== 'Standalone') {
    const phase2Index = timeline.findIndex((m) => m.phaseLabel === 'Phase 2');
    // phase2Index is 0-based; MATCH is 1-based → K51 = MATCH - 1 = phase2Index
    phaseSwitchMonth = phase2Index < 0 ? 0 : phase2Index;
  }

  // Excel K52 Shared: IF(K51=0, 0, (K51-1)/12)
  const operatorPaybackToTargetYears =
    site.mode === 'Standalone'
      ? safeDiv(standaloneRecoveryMonths, 12)
      : phaseSwitchMonth === 0
        ? 0
        : safeDiv(phaseSwitchMonth - 1, 12);

  const modeNote =
    site.mode === 'Standalone'
      ? 'Operator keeps full operating profit'
      : 'Operator receives Phase 1 share until recovery target, then Phase 2 share';

  return {
    groups: groupFinancials,
    totals,
    site: {
      totalMonthlyRevenue,
      totalMonthlyCost,
      siteOperatingProfit,
      totalSiteCapex,
      selectedModeOperatorProfit,
      standalonePaybackMonths,
      standalonePaybackYears,
      selectedModePaybackMonths,
      selectedModePaybackYears,
      recoveryTarget,
      standaloneRecoveryMonths,
      selectedModeInitialRecoveryMonths,
      totalChargers,
      acChargers,
      dcChargers,
      siteDailyKwhAdjusted,
      siteMonthlyKwh: totals.monthlyKwh,
    },
    timeline,
    timelineSummary: {
      phaseSwitchMonth,
      operatorPaybackToTargetYears,
      month60CumulativeOperatorCf: timeline[TIMELINE_MONTHS - 1]?.cumulativeOperatorCf ?? 0,
      sumSiteOperatingProfit60: timeline.reduce((s, m) => s + m.siteOperatingProfit, 0),
      modeNote,
    },
  };
}

export function formatPHP(amount: number, compact = false): string {
  if (compact && Math.abs(amount) >= 1_000_000) {
    return `₱${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (compact && Math.abs(amount) >= 10_000) {
    return `₱${(amount / 1_000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPHPExact(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
