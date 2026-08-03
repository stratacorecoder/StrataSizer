import type {
  SiteProfile,
  ChargerSelection,
  FinancialAssumptions,
  CalculationResults,
  MonthlyData,
  YearlyData,
  SensitivityMatrix,
  SensitivityMatrixCell,
} from '../types';

/**
 * Single Auditable Calculations Engine for Philippine EVCS ROI & Sizing Estimator.
 * All financial formulas, sizing limits, cash flow iterations, and NPV/IRR
 * calculations are consolidated here.
 */

// Daily operating window base (hours per day chargers are active / available)
const OPERATING_HOURS_PER_DAY = 16;
// Average days per month
const DAYS_PER_MONTH = 30.417;

/**
 * Calculates PMT (Monthly Loan Payment) given principal, annual interest rate, and term in years.
 */
export function calculateMonthlyLoanPayment(
  principal: number,
  annualInterestRatePercent: number,
  termYears: number
): number {
  if (principal <= 0 || termYears <= 0) return 0;
  const monthlyRate = annualInterestRatePercent / 100 / 12;
  const totalMonths = termYears * 12;
  if (monthlyRate === 0) return principal / totalMonths;

  const pmt =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1);

  return isNaN(pmt) ? 0 : pmt;
}

/**
 * Helper to get utilization percent for a specific month (1 to 60) based on ramp curve.
 */
export function getUtilizationForMonth(
  month: number,
  ramp: FinancialAssumptions['utilizationRamp']
): number {
  if (month <= 6) return ramp.month1to6;
  if (month <= 12) return ramp.month7to12;
  if (month <= 24) return ramp.year2;
  if (month <= 36) return ramp.year3;
  return ramp.year4to5;
}

/**
 * Internal Rate of Return (IRR) numerical solver using Newton-Raphson method.
 */
export function calculateIRR(
  initialOutlay: number,
  monthlyCashFlows: number[]
): number | null {
  if (initialOutlay <= 0 || monthlyCashFlows.length === 0) return null;

  let rate = 0.01; // initial guess for monthly rate
  const maxIterations = 100;
  const tolerance = 1e-6;

  for (let i = 0; i < maxIterations; i++) {
    let npv = -initialOutlay;
    let dNpv = 0;

    for (let m = 0; m < monthlyCashFlows.length; m++) {
      const t = m + 1;
      const c = monthlyCashFlows[m];
      const discountFactor = Math.pow(1 + rate, t);
      npv += c / discountFactor;
      dNpv -= (t * c) / Math.pow(1 + rate, t + 1);
    }

    if (Math.abs(npv) < tolerance) {
      // Annualized IRR from monthly rate
      const annualIrr = (Math.pow(1 + rate, 12) - 1) * 100;
      return isNaN(annualIrr) || !isFinite(annualIrr) ? null : annualIrr;
    }

    if (Math.abs(dNpv) < 1e-12) break;
    rate = rate - npv / dNpv;
    if (rate <= -0.99) rate = -0.9;
  }

  const finalAnnualIrr = (Math.pow(1 + rate, 12) - 1) * 100;
  return isNaN(finalAnnualIrr) || !isFinite(finalAnnualIrr) || finalAnnualIrr < -100 || finalAnnualIrr > 1000
    ? null
    : finalAnnualIrr;
}

/**
 * Net Present Value (NPV) calculation with default 8% annual discount rate.
 */
export function calculateNPV(
  initialOutlay: number,
  monthlyCashFlows: number[],
  annualDiscountRatePercent: number = 8.0
): number {
  const monthlyDiscountRate = Math.pow(1 + annualDiscountRatePercent / 100, 1 / 12) - 1;
  let npv = -initialOutlay;

  for (let m = 0; m < monthlyCashFlows.length; m++) {
    npv += monthlyCashFlows[m] / Math.pow(1 + monthlyDiscountRate, m + 1);
  }

  return npv;
}

/**
 * Recommended Charger Sizing Logic based on site traffic, dwell time, and grid limit.
 */
export function calculateRecommendedPorts(
  site: SiteProfile,
  _chargers?: ChargerSelection
): { ac: number; dc: number; dcUltra: number } {
  const estimatedEvPerDay = site.dailyTraffic * (site.evAdoptionRatePercent / 100);
  
  // High dwell time (>90 mins) leans towards AC Level 2; low dwell (<45 mins) requires DC fast charging
  if (site.dwellTimeMinutes >= 120) {
    const totalPortsNeeded = Math.min(12, Math.max(2, Math.ceil(estimatedEvPerDay / 8)));
    const ac = Math.ceil(totalPortsNeeded * 0.75);
    const dc = Math.max(1, Math.floor(totalPortsNeeded * 0.25));
    return { ac, dc, dcUltra: 0 };
  } else if (site.dwellTimeMinutes <= 40) {
    const totalPortsNeeded = Math.min(8, Math.max(2, Math.ceil(estimatedEvPerDay / 12)));
    const dcUltra = Math.max(1, Math.floor(totalPortsNeeded * 0.4));
    const dc = Math.ceil(totalPortsNeeded * 0.6);
    return { ac: 0, dc, dcUltra };
  } else {
    // Balanced commercial profile
    const totalPortsNeeded = Math.min(10, Math.max(2, Math.ceil(estimatedEvPerDay / 10)));
    const ac = Math.ceil(totalPortsNeeded * 0.5);
    const dc = Math.ceil(totalPortsNeeded * 0.4);
    const dcUltra = Math.max(0, totalPortsNeeded - ac - dc);
    return { ac, dc, dcUltra };
  }
}

/**
 * Core Main Function: Computes full 60-month financial schedule & sizing checks.
 */
export function calculateResults(
  site: SiteProfile,
  chargers: ChargerSelection,
  financials: FinancialAssumptions
): CalculationResults {
  // 1. Hardware CAPEX & Installation
  const hardwareAc = chargers.acLevel2Ports * chargers.acCapexPerPort;
  const hardwareDc = chargers.dcFastPorts * chargers.dcCapexPerPort;
  const hardwareDcUltra = chargers.dcUltraFastPorts * chargers.dcUltraCapexPerPort;
  const hardwareCapex = hardwareAc + hardwareDc + hardwareDcUltra;

  const totalPorts = chargers.acLevel2Ports + chargers.dcFastPorts + chargers.dcUltraFastPorts;
  const installationCapex = totalPorts * chargers.installationCostPerPort;
  const totalCapex = hardwareCapex + installationCapex;

  // 2. Financing Setup
  const isNoCapex = financials.financingType === 'no_capex';
  const operatorSharePct = Math.min(100, Math.max(0, financials.operatorProfitSharePercent));
  const investorSharePct = 100 - operatorSharePct;

  let equityInvestment = totalCapex;
  let loanAmount = 0;
  let monthlyDebtPayment = 0;

  if (financials.financingType === 'loan') {
    equityInvestment = totalCapex * (financials.downPaymentPercent / 100);
    loanAmount = totalCapex - equityInvestment;
    monthlyDebtPayment = calculateMonthlyLoanPayment(
      loanAmount,
      financials.loanInterestRateAnnual,
      financials.loanTermYears
    );
  } else if (isNoCapex) {
    // Capex partner funds hardware + install; site host puts up $0 equity
    equityInvestment = 0;
    loanAmount = 0;
    monthlyDebtPayment = 0;
  }

  // 3. Grid Power Load & Sizing Checks
  const totalKwDemand =
    chargers.acLevel2Ports * chargers.acPowerKw +
    chargers.dcFastPorts * chargers.dcPowerKw +
    chargers.dcUltraFastPorts * chargers.dcUltraPowerKw;

  const isGridOverloaded = totalKwDemand > site.availableGridKw;
  const gridUtilizationPercent =
    site.availableGridKw > 0 ? (totalKwDemand / site.availableGridKw) * 100 : 0;

  // 4. Maximum Charger kWh Capacity per month (at 100% capacity)
  const monthlyMaxKwhAc =
    chargers.acLevel2Ports * chargers.acPowerKw * OPERATING_HOURS_PER_DAY * DAYS_PER_MONTH;
  const monthlyMaxKwhDc =
    chargers.dcFastPorts * chargers.dcPowerKw * OPERATING_HOURS_PER_DAY * DAYS_PER_MONTH;
  const monthlyMaxKwhDcUltra =
    chargers.dcUltraFastPorts * chargers.dcUltraPowerKw * OPERATING_HOURS_PER_DAY * DAYS_PER_MONTH;
  
  const maxDailyKwhCapacity = (monthlyMaxKwhAc + monthlyMaxKwhDc + monthlyMaxKwhDcUltra) / DAYS_PER_MONTH;

  // Traffic feasibility
  const trafficDemandVehiclesPerDay = site.dailyTraffic * (site.evAdoptionRatePercent / 100);
  const avgKwhPerSession = 25; // kWh transferred per EV session
  const trafficDemandSessionsPerDay = trafficDemandVehiclesPerDay;
  const expectedDailySessions = Math.round(
    Math.min(trafficDemandSessionsPerDay, maxDailyKwhCapacity / avgKwhPerSession)
  );
  const isTrafficConstrained = trafficDemandSessionsPerDay < maxDailyKwhCapacity / avgKwhPerSession;

  // 5. Monthly Expenses (Fixed component)
  const monthlyMaintenance = (hardwareCapex * (financials.maintenancePercentAnnual / 100)) / 12;
  const monthlyInsurance = (hardwareCapex * (financials.insuranceAnnualPercent / 100)) / 12;
  const monthlySoftwareFees = totalPorts * financials.networkSoftwareFeeMonthlyPerPort;
  const fixedOpexMonthly = monthlyMaintenance + monthlyInsurance + monthlySoftwareFees + financials.landRentMonthly;

  // 6. 60-Month Timeline Calculation
  const monthlyBreakdown: MonthlyData[] = [];
  const monthlyCashFlowList: number[] = [];
  let cumulativeCash = -equityInvestment;
  let paybackMonth: number | null = null;

  for (let m = 1; m <= 60; m++) {
    const utilPercent = getUtilizationForMonth(m, financials.utilizationRamp);
    const utilRatio = utilPercent / 100;

    // Monthly kWh delivered per charger type
    const kwhAc = monthlyMaxKwhAc * utilRatio;
    const kwhDc = monthlyMaxKwhDc * utilRatio;
    const kwhDcUltra = monthlyMaxKwhDcUltra * utilRatio;
    const totalKwhDelivered = kwhAc + kwhDc + kwhDcUltra;

    // Revenue
    const revenueAc = kwhAc * financials.driverPriceAcPerKwh;
    const revenueDc = kwhDc * financials.driverPriceDcPerKwh;
    const revenueDcUltra = kwhDcUltra * financials.driverPriceDcUltraPerKwh;
    const grossRevenue = revenueAc + revenueDc + revenueDcUltra;

    // Electricity CoGS
    const electricityCost = totalKwhDelivered * financials.electricityCostPerKwh;

    // Operating profit before debt / profit share
    const operatingProfit = grossRevenue - electricityCost - fixedOpexMonthly;

    // Debt payment applies during loan term (cash / no-capex → 0)
    const activeDebtPayment =
      financials.financingType === 'loan' && m <= financials.loanTermYears * 12
        ? monthlyDebtPayment
        : 0;

    let operatorShare = 0;
    let investorShare = 0;
    let netCashFlow = 0;

    if (isNoCapex) {
      /**
       * No CAPEX profit share:
       * - Positive operating profit is split by negotiated %.
       * - Losses stay with the operator (host keeps site viable; investor is not billed).
       */
      if (operatingProfit > 0) {
        operatorShare = operatingProfit * (operatorSharePct / 100);
        investorShare = operatingProfit * (investorSharePct / 100);
      } else {
        operatorShare = operatingProfit;
        investorShare = 0;
      }
      netCashFlow = operatorShare;
    } else {
      operatorShare = operatingProfit - activeDebtPayment;
      investorShare = 0;
      netCashFlow = operatorShare;
    }

    // Check payback period (N/A conceptually for zero equity — leave null when no CAPEX)
    const prevCumulative = cumulativeCash;
    cumulativeCash += netCashFlow;

    if (!isNoCapex && paybackMonth === null && cumulativeCash >= 0) {
      if (netCashFlow > 0) {
        const fraction = Math.abs(prevCumulative) / netCashFlow;
        paybackMonth = Math.round(((m - 1) + fraction) * 10) / 10;
      } else {
        paybackMonth = m;
      }
    }

    monthlyBreakdown.push({
      month: m,
      utilizationPercent: utilPercent,
      kwhDelivered: Math.round(totalKwhDelivered),
      revenue: Math.round(grossRevenue),
      electricityCost: Math.round(electricityCost),
      opex: Math.round(fixedOpexMonthly),
      debtService: Math.round(activeDebtPayment),
      operatingProfit: Math.round(operatingProfit),
      operatorShare: Math.round(operatorShare),
      investorShare: Math.round(investorShare),
      netCashFlow: Math.round(netCashFlow),
      cumulativeCashFlow: Math.round(cumulativeCash),
    });

    monthlyCashFlowList.push(netCashFlow);
  }

  // 7. Aggregate Yearly Breakdown (Years 1 to 5)
  const yearlyBreakdown: YearlyData[] = [];
  for (let y = 1; y <= 5; y++) {
    const yearMonths = monthlyBreakdown.slice((y - 1) * 12, y * 12);
    const grossRev = yearMonths.reduce((sum, m) => sum + m.revenue, 0);
    const elecCost = yearMonths.reduce((sum, m) => sum + m.electricityCost, 0);
    const opexTot = yearMonths.reduce((sum, m) => sum + m.opex, 0);
    const debtServ = yearMonths.reduce((sum, m) => sum + m.debtService, 0);
    const kwhDel = yearMonths.reduce((sum, m) => sum + m.kwhDelivered, 0);
    const avgUtil = Math.round(
      yearMonths.reduce((sum, m) => sum + m.utilizationPercent, 0) / 12
    );
    const noi = grossRev - elecCost - opexTot;
    const operatorYear = yearMonths.reduce((sum, m) => sum + m.operatorShare, 0);
    const fcf = isNoCapex ? operatorYear : noi - debtServ;
    const endCumulative = yearMonths[11].cumulativeCashFlow;

    yearlyBreakdown.push({
      year: y,
      utilizationPercent: avgUtil,
      kwhDelivered: kwhDel,
      grossRevenue: grossRev,
      electricityCost: elecCost,
      opexTotal: opexTot,
      netOperatingIncome: noi,
      debtService: debtServ,
      freeCashFlow: fcf,
      cumulativeCashFlow: endCumulative,
    });
  }

  // 8. ROI, NPV, and IRR
  const year5Cumulative = monthlyBreakdown[59].cumulativeCashFlow;
  const fiveYearOperatorProfit = monthlyBreakdown.reduce((s, m) => s + m.operatorShare, 0);
  const fiveYearInvestorProfit = monthlyBreakdown.reduce((s, m) => s + m.investorShare, 0);
  const fiveYearRoiPercent =
    equityInvestment > 0 ? (year5Cumulative / equityInvestment) * 100 : 0;
  const npv = calculateNPV(equityInvestment, monthlyCashFlowList);
  const irr = equityInvestment > 0 ? calculateIRR(equityInvestment, monthlyCashFlowList) : null;

  // Recommendations
  const recs = calculateRecommendedPorts(site, chargers);

  return {
    totalCapex,
    hardwareCapex,
    installationCapex,
    equityInvestment,
    loanAmount,
    monthlyDebtPayment: Math.round(monthlyDebtPayment),
    isNoCapexModel: isNoCapex,
    operatorProfitSharePercent: operatorSharePct,
    investorProfitSharePercent: investorSharePct,
    fiveYearOperatorProfit: Math.round(fiveYearOperatorProfit),
    fiveYearInvestorProfit: Math.round(fiveYearInvestorProfit),

    totalKwDemand,
    availableGridKw: site.availableGridKw,
    isGridOverloaded,
    gridUtilizationPercent: Math.round(gridUtilizationPercent),
    recommendedAcPorts: recs.ac,
    recommendedDcPorts: recs.dc,
    recommendedDcUltraPorts: recs.dcUltra,

    maxDailyKwhCapacity: Math.round(maxDailyKwhCapacity),
    expectedDailySessions,
    trafficDemandSessionsPerDay: Math.round(trafficDemandSessionsPerDay),
    isTrafficConstrained,

    yearlyBreakdown,
    monthlyBreakdown,
    paybackPeriodMonths: paybackMonth,
    fiveYearRoiPercent: Math.round(fiveYearRoiPercent * 10) / 10,
    npv: Math.round(npv),
    irr: irr !== null ? Math.round(irr * 10) / 10 : null,
  };
}

/**
 * Generates a 2-Variable Live Sensitivity Matrix.
 */
export function generateSensitivityMatrix(
  site: SiteProfile,
  chargers: ChargerSelection,
  financials: FinancialAssumptions,
  var1Type: 'utilization' | 'traffic',
  var2Type: 'driver_price' | 'utility_cost'
): SensitivityMatrix {
  let var1Label = 'Utilization Multiplier';
  let var1Unit = '%';
  let var1Values = [70, 85, 100, 115, 130];

  if (var1Type === 'traffic') {
    var1Label = 'EV Traffic Adoption';
    var1Unit = '%';
    var1Values = [1.0, 2.0, 3.0, 4.0, 5.0];
  }

  let var2Label = 'DC Driver Price';
  let var2Unit = '₱/kWh';
  let var2Values = [22, 25, 28, 32, 36];

  if (var2Type === 'utility_cost') {
    var2Label = 'Utility Tariff Cost';
    var2Unit = '₱/kWh';
    var2Values = [9.5, 10.5, 11.5, 13.0, 14.5];
  }

  const matrix: SensitivityMatrixCell[][] = [];

  for (let i = 0; i < var1Values.length; i++) {
    const row: SensitivityMatrixCell[] = [];
    const v1 = var1Values[i];

    for (let j = 0; j < var2Values.length; j++) {
      const v2 = var2Values[j];

      const simSite = { ...site };
      const simFinancials = {
        ...financials,
        utilizationRamp: { ...financials.utilizationRamp },
      };

      if (var1Type === 'utilization') {
        const mult = v1 / 100;
        simFinancials.utilizationRamp.month1to6 = Math.min(100, financials.utilizationRamp.month1to6 * mult);
        simFinancials.utilizationRamp.month7to12 = Math.min(100, financials.utilizationRamp.month7to12 * mult);
        simFinancials.utilizationRamp.year2 = Math.min(100, financials.utilizationRamp.year2 * mult);
        simFinancials.utilizationRamp.year3 = Math.min(100, financials.utilizationRamp.year3 * mult);
        simFinancials.utilizationRamp.year4to5 = Math.min(100, financials.utilizationRamp.year4to5 * mult);
      } else if (var1Type === 'traffic') {
        simSite.evAdoptionRatePercent = v1;
      }

      if (var2Type === 'driver_price') {
        simFinancials.driverPriceDcPerKwh = v2;
        simFinancials.driverPriceDcUltraPerKwh = v2 * 1.15;
      } else if (var2Type === 'utility_cost') {
        simFinancials.electricityCostPerKwh = v2;
      }

      const res = calculateResults(simSite, chargers, simFinancials);

      row.push({
        var1Value: v1,
        var2Value: v2,
        paybackMonths: res.paybackPeriodMonths,
        fiveYearRoi: res.fiveYearRoiPercent,
        npv: res.npv,
        fiveYearOperatorProfit: res.fiveYearOperatorProfit,
      });
    }

    matrix.push(row);
  }

  return {
    var1Name: var1Type,
    var1Label,
    var1Unit,
    var1Values,
    var2Name: var2Type,
    var2Label,
    var2Unit,
    var2Values,
    matrix,
  };
}

/**
 * Format Currency helper for Philippine Peso (₱).
 */
export function formatPHP(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(amount);
}
