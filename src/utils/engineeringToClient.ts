/**
 * Bridge Engineering Sizer charger mix → Business Case inputs,
 * then run calculateClientEstimator (source of truth for payback).
 */

import type {
  ChargerGroupInput,
  ClientEstimatorInputs,
  ClientEstimatorResults,
  ClientSiteInputs,
} from '../types/clientEstimator';
import type { ChargerAllocationLine, ConfigOption, EngineeringProject } from '../types/engineeringSizer';
import { CLIENT_ESTIMATOR_DEFAULTS } from '../constants/clientEstimatorPresets';
import { calculateClientEstimator } from './clientEstimator';

/** Session / utilization defaults matching Client Estimator group templates. */
function sessionDefaultsForKw(
  outputKw: number,
  classification: 'AC' | 'DC'
): Pick<
  ChargerGroupInput,
  'avgSessionHrs' | 'idleGapHrs' | 'blockingHrs' | 'activeDemandHrsDay' | 'powerFactor'
> {
  if (classification === 'AC') {
    if (outputKw <= 11) {
      return {
        avgSessionHrs: 1.5,
        idleGapHrs: 0.25,
        blockingHrs: 0.1,
        activeDemandHrsDay: 8,
        powerFactor: 0.75,
      };
    }
    return {
      avgSessionHrs: 1.25,
      idleGapHrs: 0.2,
      blockingHrs: 0.1,
      activeDemandHrsDay: 8,
      powerFactor: 0.75,
    };
  }
  // DC
  if (outputKw <= 35) {
    return {
      avgSessionHrs: 0.6,
      idleGapHrs: 0.15,
      blockingHrs: 0.1,
      activeDemandHrsDay: 4,
      powerFactor: 0.9,
    };
  }
  if (outputKw <= 80) {
    return {
      avgSessionHrs: 0.6,
      idleGapHrs: 0.15,
      blockingHrs: 0.1,
      activeDemandHrsDay: 10,
      powerFactor: 0.7,
    };
  }
  return {
    avgSessionHrs: 0.45,
    idleGapHrs: 0.15,
    blockingHrs: 0.1,
    activeDemandHrsDay: 10,
    powerFactor: 0.65,
  };
}

function lineToGroup(line: ChargerAllocationLine, index: number): ChargerGroupInput {
  const sessions = sessionDefaultsForKw(line.product.outputKw, line.product.classification);
  return {
    name: `Group ${index + 1} — ${line.product.model}`,
    qty: line.qty,
    type: line.product.classification,
    ratedKw: line.product.outputKw,
    powerFactor: line.product.inputPowerFactor || sessions.powerFactor,
    avgSessionHrs: sessions.avgSessionHrs,
    idleGapHrs: sessions.idleGapHrs,
    blockingHrs: sessions.blockingHrs,
    activeDemandHrsDay: sessions.activeDemandHrsDay,
    capexPerUnit: line.product.unitCostPhp,
  };
}

function emptyGroup(index: number): ChargerGroupInput {
  return {
    name: `Group ${index + 1}`,
    qty: 0,
    type: 'AC',
    ratedKw: 7,
    powerFactor: 0.75,
    avgSessionHrs: 1.5,
    idleGapHrs: 0.25,
    blockingHrs: 0.1,
    activeDemandHrsDay: 8,
    capexPerUnit: 80000,
  };
}

/** Prefer day mix; fall back to night if day is empty. */
function primaryLines(option: ConfigOption): ChargerAllocationLine[] {
  if (option.dayLines.some((l) => l.qty > 0)) return option.dayLines.filter((l) => l.qty > 0);
  return option.nightLines.filter((l) => l.qty > 0);
}

/**
 * Map engineering option → Client Estimator inputs.
 * Site economics come from engineering.financialAssumptions (Client Estimator defaults).
 * Shared site CAPEX = non-charger BOQ material+labor cost basis (infrastructure).
 */
export function engineeringToClientInputs(
  project: EngineeringProject,
  option: ConfigOption,
  infrastructureCapexPhp: number
): ClientEstimatorInputs {
  const lines = primaryLines(option);
  const built = lines.slice(0, 4).map((l, i) => lineToGroup(l, i));
  while (built.length < 4) {
    built.push(emptyGroup(built.length));
  }

  // If more than 4 product lines, fold extras into group 4 by combining CAPEX-weighted qty
  if (lines.length > 4) {
    const extras = lines.slice(3);
    let qty = built[3].qty;
    let capexSum = built[3].qty * built[3].capexPerUnit;
    for (const ex of extras) {
      qty += ex.qty;
      capexSum += ex.totalCapex;
    }
    built[3] = {
      ...built[3],
      name: `${built[3].name} (+extras)`,
      qty,
      capexPerUnit: qty > 0 ? Math.round(capexSum / qty) : built[3].capexPerUnit,
    };
  }

  const site: ClientSiteInputs = {
    ...project.financialAssumptions,
    sharedSiteCapex: Math.max(0, infrastructureCapexPhp),
  };

  return {
    useCase: 'retail_mall',
    site,
    groups: built as ClientEstimatorInputs['groups'],
  };
}

export interface EngineeringPaybackSummary {
  /** From calculateClientEstimator — selected-mode payback months (Excel K) */
  paybackMonths: number;
  paybackYears: number;
  standalonePaybackMonths: number;
  siteOperatingProfit: number;
  selectedModeOperatorProfit: number;
  totalSiteCapex: number;
  chargerCapex: number;
  recoveryTarget: number;
  operatorPaybackToTargetYears: number;
  mode: ClientSiteInputs['mode'];
  hasChargers: boolean;
  /** Raw Client Estimator results for advanced views */
  clientResults: ClientEstimatorResults | null;
}

export function calculateEngineeringPayback(
  project: EngineeringProject,
  option: ConfigOption | null,
  infrastructureCapexPhp: number
): EngineeringPaybackSummary {
  const empty: EngineeringPaybackSummary = {
    paybackMonths: 0,
    paybackYears: 0,
    standalonePaybackMonths: 0,
    siteOperatingProfit: 0,
    selectedModeOperatorProfit: 0,
    totalSiteCapex: 0,
    chargerCapex: 0,
    recoveryTarget: 0,
    operatorPaybackToTargetYears: 0,
    mode: project.financialAssumptions.mode,
    hasChargers: false,
    clientResults: null,
  };

  if (!option || option.chargerCount <= 0) return empty;

  const inputs = engineeringToClientInputs(project, option, infrastructureCapexPhp);
  const clientResults = calculateClientEstimator(inputs);
  const mode = inputs.site.mode;
  const paybackMonths =
    mode === 'Standalone'
      ? clientResults.site.standalonePaybackMonths
      : clientResults.site.selectedModePaybackMonths;
  const paybackYears =
    mode === 'Standalone'
      ? clientResults.site.standalonePaybackYears
      : clientResults.site.selectedModePaybackYears;

  return {
    paybackMonths,
    paybackYears,
    standalonePaybackMonths: clientResults.site.standalonePaybackMonths,
    siteOperatingProfit: clientResults.site.siteOperatingProfit,
    selectedModeOperatorProfit: clientResults.site.selectedModeOperatorProfit,
    totalSiteCapex: clientResults.site.totalSiteCapex,
    chargerCapex: clientResults.totals.chargerCapex,
    recoveryTarget: clientResults.site.recoveryTarget,
    operatorPaybackToTargetYears: clientResults.timelineSummary.operatorPaybackToTargetYears,
    mode,
    hasChargers: true,
    clientResults,
  };
}

export function defaultFinancialAssumptions(): ClientSiteInputs {
  return structuredClone(CLIENT_ESTIMATOR_DEFAULTS.retail_mall.site);
}
