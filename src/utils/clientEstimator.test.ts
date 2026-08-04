import { describe, expect, it } from 'vitest';
import { calculateClientEstimator } from './clientEstimator';
import type {
  ChargerGroupInput,
  ClientEstimatorInputs,
  ClientSiteInputs,
  OperatorMode,
} from '../types/clientEstimator';
import { CLIENT_ESTIMATOR_DEFAULTS } from '../constants/clientEstimatorPresets';
import golden from './__fixtures__/excel_v3_golden.json';

const PHP_TOL = 0.01;
const REL_TOL = 1e-9;

function approx(actual: number, expected: number, absTol = PHP_TOL) {
  const scale = Math.max(1, Math.abs(expected));
  const tol = Math.max(absTol, scale * REL_TOL);
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tol);
}

function toInputs(
  useCase: ClientEstimatorInputs['useCase'],
  siteRaw: Record<string, unknown>,
  groupsRaw: Record<string, unknown>[]
): ClientEstimatorInputs {
  const site: ClientSiteInputs = {
    mode: siteRaw.mode as OperatorMode,
    daysPerMonth: Number(siteRaw.daysPerMonth),
    electricityCostPerKwh: Number(siteRaw.electricityCostPerKwh),
    sellingTariffPerKwh: Number(siteRaw.sellingTariffPerKwh),
    variableOpexPerKwh: Number(siteRaw.variableOpexPerKwh),
    fixedSiteOpex: Number(siteRaw.fixedSiteOpex),
    sharedSiteCapex: Number(siteRaw.sharedSiteCapex),
    idleFeeRevenue: Number(siteRaw.idleFeeRevenue),
    otherRevenue: Number(siteRaw.otherRevenue),
    availability: Number(siteRaw.availability),
    billingRealization: Number(siteRaw.billingRealization),
    rampUp: Number(siteRaw.rampUp),
    recoveryMultiple: Number(siteRaw.recoveryMultiple),
    phase1Share: Number(siteRaw.phase1Share),
    phase2Share: Number(siteRaw.phase2Share),
    timelineMonthsDisplay: 60,
  };

  const groups = groupsRaw.map((g, i) => ({
    name: `Group ${i + 1}`,
    qty: Number(g.qty),
    type: (g.type as 'AC' | 'DC') || 'AC',
    ratedKw: Number(g.ratedKw),
    powerFactor: Number(g.powerFactor),
    avgSessionHrs: Number(g.avgSessionHrs),
    idleGapHrs: Number(g.idleGapHrs),
    blockingHrs: Number(g.blockingHrs),
    activeDemandHrsDay: Number(g.activeDemandHrsDay),
    capexPerUnit: Number(g.capexPerUnit),
  })) as ClientEstimatorInputs['groups'];

  return { useCase, site, groups };
}

function assertAgainstExpected(
  results: ReturnType<typeof calculateClientEstimator>,
  expected: Record<string, unknown>
) {
  approx(results.site.siteMonthlyKwh, Number(expected.siteMonthlyKwh));
  approx(results.site.totalMonthlyRevenue, Number(expected.totalMonthlyRevenue));
  approx(results.site.totalMonthlyCost, Number(expected.totalMonthlyCost));
  approx(results.site.siteOperatingProfit, Number(expected.siteOperatingProfit));
  approx(results.site.totalSiteCapex, Number(expected.totalSiteCapex));
  approx(results.site.selectedModeOperatorProfit, Number(expected.selectedModeOperatorProfit));
  approx(results.site.standalonePaybackMonths, Number(expected.standalonePaybackMonths));
  approx(results.site.standalonePaybackYears, Number(expected.standalonePaybackYears));
  approx(results.site.selectedModePaybackMonths, Number(expected.selectedModePaybackMonths));
  approx(results.site.selectedModePaybackYears, Number(expected.selectedModePaybackYears));
  approx(results.site.recoveryTarget, Number(expected.recoveryTarget));
  approx(results.site.standaloneRecoveryMonths, Number(expected.standaloneRecoveryMonths));
  approx(
    results.site.selectedModeInitialRecoveryMonths,
    Number(expected.selectedModeInitialRecoveryMonths)
  );
  expect(results.timelineSummary.phaseSwitchMonth).toBe(Number(expected.phaseSwitchMonth));
  approx(
    results.timelineSummary.operatorPaybackToTargetYears,
    Number(expected.operatorPaybackToTargetYears)
  );
  approx(
    results.timelineSummary.month60CumulativeOperatorCf,
    Number(expected.month60CumulativeOperatorCf)
  );
  approx(
    results.timelineSummary.sumSiteOperatingProfit60,
    Number(expected.sumSiteOperatingProfit60)
  );

  const expectedGroups = expected.groups as Array<Record<string, number>>;
  expectedGroups.forEach((g, i) => {
    approx(results.groups[i].monthlyKwh, g.monthlyKwh);
    approx(results.groups[i].revenuePerMo, g.revenuePerMo);
    approx(results.groups[i].groupCapex, g.groupCapex);
  });
}

describe('calculateClientEstimator — Excel V3 golden parity', () => {
  it('matches Workplace Standalone defaults', () => {
    const fixture = golden.workplace;
    const inputs = toInputs('workplace', fixture.inputs.site, fixture.inputs.groups);
    assertAgainstExpected(calculateClientEstimator(inputs), fixture.expected);
  });

  it('matches Retail_Mall Shared defaults (blank qty → 0)', () => {
    const fixture = golden.retail_mall;
    const inputs = toInputs('retail_mall', fixture.inputs.site, fixture.inputs.groups);
    assertAgainstExpected(calculateClientEstimator(inputs), fixture.expected);
  });

  it('matches Hotel_Destination template defaults', () => {
    const fixture = golden.hotel_destination;
    const inputs = toInputs('hotel_destination', fixture.inputs.site, fixture.inputs.groups);
    assertAgainstExpected(calculateClientEstimator(inputs), fixture.expected);
  });

  it('returns zeros when all charger qty are 0', () => {
    const fixture = golden.workplace_zero_qty;
    const inputs = toInputs('workplace', fixture.inputs.site, fixture.inputs.groups);
    const results = calculateClientEstimator(inputs);
    assertAgainstExpected(results, fixture.expected);
    expect(results.site.siteOperatingProfit).toBeLessThan(0); // fixed OPEX still applies
    expect(results.site.totalChargers).toBe(0);
  });

  it('switches Shared Phase 1 → Phase 2 after recovery target', () => {
    const fixture = golden.shared_phase_switch;
    const inputs = toInputs('retail_mall', fixture.inputs.site, fixture.inputs.groups);
    const results = calculateClientEstimator(inputs);
    assertAgainstExpected(results, fixture.expected);
    expect(results.timelineSummary.phaseSwitchMonth).toBeGreaterThan(0);
    const firstPhase2 = results.timeline.find((m) => m.phaseLabel === 'Phase 2');
    expect(firstPhase2).toBeDefined();
    expect(firstPhase2!.month).toBe(6);
    expect(results.timeline[0].phaseLabel).toBe('Phase 1');
    expect(results.timeline[4].phaseLabel).toBe('Phase 1');
    expect(results.timeline[5].phaseLabel).toBe('Phase 2');
  });

  it('preset clones for all 8 use cases are calculable', () => {
    for (const inputs of Object.values(CLIENT_ESTIMATOR_DEFAULTS)) {
      const results = calculateClientEstimator(structuredClone(inputs));
      expect(results.timeline).toHaveLength(60);
      expect(Number.isFinite(results.site.totalSiteCapex)).toBe(true);
    }
  });

  it('labels Shared selected-mode profit as Phase-1-only (Excel K35)', () => {
    const inputs = structuredClone(CLIENT_ESTIMATOR_DEFAULTS.retail_mall);
    const results = calculateClientEstimator(inputs);
    expect(results.site.selectedModeOperatorProfit).toBeCloseTo(
      results.site.siteOperatingProfit * inputs.site.phase1Share,
      10
    );
  });
});

describe('edge guards', () => {
  it('treats blank/NaN qty as 0', () => {
    const inputs = structuredClone(CLIENT_ESTIMATOR_DEFAULTS.workplace);
    (inputs.groups[0] as ChargerGroupInput).qty = Number.NaN;
    const results = calculateClientEstimator(inputs);
    expect(results.groups[0].monthlyKwh).toBe(0);
    expect(results.groups[0].groupCapex).toBe(0);
  });
});
