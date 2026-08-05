/**
 * Engineering Sizer calculation engine.
 * Electrical capacity / allocation math is independent of the Business Case
 * money model, but charger CAPEX and ratings come from the shared product catalog
 * (same source of truth as Business Case presets).
 */

import type { ChargerProduct } from '../types/productCatalog';
import type {
  EngineeringProject,
  EngineeringResults,
  FormulaTrace,
  ProfileCapacityResult,
  LoadProfile,
  ChargerAllocationLine,
  ConfigOption,
  PhaseAllocation,
  BoqLineItem,
  QuotationTotals,
  TechnicalWarning,
  AllocationStrategy,
  AllocationStep,
  ElectricalSupply,
} from '../types/engineeringSizer';
import { CHARGER_PRODUCT_CATALOG } from '../constants/productCatalog';
import { calculateEngineeringPayback } from './engineeringToClient';

const SQRT3 = Math.sqrt(3);

function round(n: number, d = 2): number {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function stableBoqId(category: string, description: string): string {
  return `boq-${category}-${description.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;
}

/** Convert service capacity entry to kVA with transparent traces. */
export function convertServiceToKva(supply: ElectricalSupply): {
  kva: number;
  kw: number;
  fromAmps: boolean;
  traces: FormulaTrace[];
} {
  const traces: FormulaTrace[] = [];
  const { serviceCapacityValue: v, serviceCapacityUnit: unit, powerFactor: pf } = supply;
  const phases = supply.phases;
  const vll = supply.voltageLineToLineV;
  const vln = supply.voltageLineToNeutralV;

  if (unit === 'kVA') {
    traces.push({
      title: 'Service capacity (entered as kVA)',
      lines: [`Entered service capacity = ${v} kVA`],
      resultLabel: 'Service capacity',
      resultValue: v,
      resultUnit: 'kVA',
    });
    return { kva: v, kw: v * pf, fromAmps: false, traces };
  }

  if (unit === 'kW') {
    const kva = pf > 0 ? v / pf : v;
    traces.push({
      title: 'Service capacity (entered as kW → kVA)',
      lines: [
        `Entered real power = ${v} kW`,
        `Power factor = ${pf}`,
        `Apparent power kVA = kW ÷ PF = ${v} ÷ ${pf} = ${round(kva)} kVA`,
      ],
      resultLabel: 'Service capacity',
      resultValue: round(kva),
      resultUnit: 'kVA',
    });
    return { kva: round(kva), kw: v, fromAmps: false, traces };
  }

  // Amperes
  let kva: number;
  const lines: string[] = [`Entered current = ${v} A`, `Phase configuration = ${phases}-phase`];
  if (phases === 'single') {
    const volt = vln || vll;
    kva = (volt * v) / 1000;
    lines.push(
      `Voltage (L-N preferred) = ${volt} V`,
      `Apparent power kVA = V × I ÷ 1,000 = ${volt} × ${v} ÷ 1,000 = ${round(kva)} kVA`
    );
  } else {
    kva = (SQRT3 * vll * v) / 1000;
    lines.push(
      `Line-to-line voltage = ${vll} V`,
      `Apparent power kVA = √3 × V_LL × I ÷ 1,000 = ${SQRT3.toFixed(4)} × ${vll} × ${v} ÷ 1,000 = ${round(kva)} kVA`
    );
  }
  traces.push({
    title: 'Service capacity (entered as A → kVA)',
    lines,
    resultLabel: 'Service capacity',
    resultValue: round(kva),
    resultUnit: 'kVA',
  });
  return { kva: round(kva), kw: round(kva * pf), fromAmps: true, traces };
}

function loadToKva(profile: LoadProfile): number {
  if (profile.demandBasis === 'measured_demand' && profile.measured) {
    // Measured max demand treated as kVA if unit is kVA; if kW convert
    const d = profile.measured.maxDemand;
    if (profile.existingLoadUnit === 'kW') {
      return profile.existingPowerFactor > 0 ? d / profile.existingPowerFactor : d;
    }
    return d;
  }
  if (profile.existingLoadUnit === 'kW') {
    return profile.existingPowerFactor > 0
      ? profile.existingLoad / profile.existingPowerFactor
      : profile.existingLoad;
  }
  return profile.existingLoad;
}

export function calculateProfileCapacity(
  supply: ElectricalSupply,
  serviceKva: number,
  profile: LoadProfile
): ProfileCapacityResult {
  const util = supply.maxUtilizationPct / 100;
  const maxPermitted = serviceKva * util;
  const existingRaw = loadToKva(profile);
  const adjustedExisting = existingRaw * profile.coincidenceFactor;
  const planned =
    profile.additionalNonEvLoadsKva + profile.temporarySeasonalKva;
  // Site design reserve + per-profile reserved future capacity
  const reservedTotal = supply.designReserveKva + profile.reservedFutureKva;
  const availableEvKva = Math.max(
    0,
    maxPermitted - adjustedExisting - planned - reservedTotal
  );
  const availableEvKw = availableEvKva * supply.powerFactor;

  const traces: FormulaTrace[] = [
    {
      title: `Available EV capacity — ${profile.name}`,
      lines: [
        `Service capacity = ${round(serviceKva)} kVA`,
        `× Maximum permitted utilization ${supply.maxUtilizationPct}%`,
        `= ${round(maxPermitted)} kVA maximum design demand`,
        ``,
        `Existing load (${profile.demandBasis === 'measured_demand' ? 'measured' : 'estimated'}) = ${round(existingRaw)} kVA`,
        `× Coincidence factor ${profile.coincidenceFactor}`,
        `= ${round(adjustedExisting)} kVA adjusted existing demand`,
        ``,
        `Planned additional + seasonal = ${round(planned)} kVA`,
        `Required reserve (design ${supply.designReserveKva} + future ${profile.reservedFutureKva}) = ${round(reservedTotal)} kVA`,
        ``,
        `${round(maxPermitted)} − ${round(adjustedExisting)} − ${round(planned)} − ${round(reservedTotal)}`,
        `= ${round(availableEvKva)} kVA available for EV charging`,
        `Available real power ≈ ${round(availableEvKw)} kW at PF ${supply.powerFactor}`,
      ],
      resultLabel: 'Available EV capacity',
      resultValue: round(availableEvKva),
      resultUnit: 'kVA',
    },
  ];

  return {
    profileId: profile.id,
    profileName: profile.name,
    serviceCapacityKva: round(serviceKva),
    maxPermittedDemandKva: round(maxPermitted),
    adjustedExistingKva: round(adjustedExisting),
    plannedAdditionalKva: round(planned),
    reservedKva: round(reservedTotal),
    availableEvKva: round(availableEvKva),
    availableEvKw: round(availableEvKw),
    demandBasis: profile.demandBasis,
    traces,
  };
}

/** Input current for a charger at site voltage. */
export function chargerInputCurrentA(
  product: ChargerProduct,
  supply: ElectricalSupply
): { currentA: number; inputKva: number; inputKw: number; assumed: boolean; note?: string } {
  const pf = product.inputPowerFactor || supply.powerFactor;
  const eff = product.conversionEfficiency || 0.95;
  const inputKw = product.inputKw || product.outputKw / eff;
  const phases =
    product.phase === 'single' || supply.phases === 'single' ? 'single' : 'three';

  let currentA: number;
  let assumed = false;
  let note: string | undefined;

  if (product.maxInputCurrentA != null) {
    currentA = product.maxInputCurrentA;
    note = 'Manufacturer max input current used.';
  } else {
    assumed = true;
    if (phases === 'single') {
      const volt = supply.voltageLineToNeutralV || supply.voltageLineToLineV;
      currentA = inputKw * 1000 / (volt * pf * eff);
      note = `Estimated: I = P ÷ (V × PF × η) using V=${volt}, PF=${pf}, η=${eff}.`;
    } else {
      currentA = inputKw * 1000 / (SQRT3 * supply.voltageLineToLineV * pf * eff);
      note = `Estimated: I = P ÷ (√3 × V_LL × PF × η).`;
    }
  }

  const inputKva =
    phases === 'single'
      ? ((supply.voltageLineToNeutralV || supply.voltageLineToLineV) * currentA) / 1000
      : (SQRT3 * supply.voltageLineToLineV * currentA) / 1000;

  return {
    currentA: round(currentA, 1),
    inputKva: round(Math.max(inputKva, inputKw / pf), 2),
    inputKw: round(inputKw, 2),
    assumed,
    note,
  };
}

function resolveProducts(project: EngineeringProject): ChargerProduct[] {
  const overrides = new Map(project.customProducts.map((p) => [p.id, p]));
  const fromCatalog = CHARGER_PRODUCT_CATALOG.map((p) => overrides.get(p.id) ?? p);
  const extras = project.customProducts.filter(
    (p) => !CHARGER_PRODUCT_CATALOG.some((c) => c.id === p.id)
  );
  return [...fromCatalog, ...extras];
}

function strategyPriority(
  strategy: AllocationStrategy,
  explicit: AllocationStep[],
  products: ChargerProduct[]
): AllocationStep[] {
  if (strategy === 'manual') return explicit;
  if (explicit.length && (strategy === 'prioritize_dc' || strategy === 'fleet_turnaround')) {
    return explicit;
  }

  const byId = (id: string, max: number): AllocationStep => ({ productId: id, maxQty: max });

  switch (strategy) {
    case 'prioritize_dc':
    case 'fleet_turnaround':
      return [
        byId('dc-120', 2),
        byId('dc-60', 4),
        byId('dc-30', 8),
        byId('ac-22-3ph', 20),
        byId('ac-7-1ph', 40),
      ];
    case 'max_ports':
      return [byId('ac-7-1ph', 80), byId('ac-22-3ph', 40), byId('dc-30', 4)];
    case 'balanced_mix':
      return [byId('dc-30', 4), byId('ac-22-3ph', 8), byId('ac-7-1ph', 12)];
    case 'lower_capex':
      return [...products]
        .sort((a, b) => a.unitCostPhp / a.outputKw - b.unitCostPhp / b.outputKw)
        .map((p) => byId(p.id, p.classification === 'AC' ? 40 : 6));
    case 'higher_revenue':
      return [byId('dc-120', 4), byId('dc-60', 6), byId('dc-30', 8), byId('ac-22-3ph', 10)];
    case 'destination':
      return [byId('ac-22-3ph', 20), byId('ac-7-1ph', 20), byId('dc-30', 2)];
    default:
      return explicit.length ? explicit : [byId('dc-30', 4), byId('ac-22-3ph', 10), byId('ac-7-1ph', 20)];
  }
}

function allocateToBudget(
  priority: AllocationStep[],
  budgetKva: number,
  supply: ElectricalSupply,
  products: ChargerProduct[],
  manual?: Array<{ productId: string; qty: number }>
): ChargerAllocationLine[] {
  if (manual && manual.length) {
    return manual
      .map(({ productId, qty }) => {
        const product = products.find((p) => p.id === productId);
        if (!product || qty <= 0) return null;
        const elec = chargerInputCurrentA(product, supply);
        return {
          productId,
          product,
          qty,
          ports: qty * product.connectors,
          inputKwEach: elec.inputKw,
          inputKvaEach: elec.inputKva,
          inputCurrentAEach: elec.currentA,
          totalInputKw: round(elec.inputKw * qty),
          totalInputKva: round(elec.inputKva * qty),
          totalCapex: product.unitCostPhp * qty,
          currentAssumed: elec.assumed,
          assumptionNote: elec.note,
        } satisfies ChargerAllocationLine;
      })
      .filter(Boolean) as ChargerAllocationLine[];
  }

  let remaining = budgetKva;
  const lines: ChargerAllocationLine[] = [];

  for (const step of priority) {
    const product = products.find((p) => p.id === step.productId);
    if (!product) continue;
    const elec = chargerInputCurrentA(product, supply);
    if (elec.inputKva <= 0) continue;
    const maxByBudget = Math.floor(remaining / elec.inputKva);
    const qty = Math.min(step.maxQty, maxByBudget);
    if (qty <= 0) continue;
    lines.push({
      productId: product.id,
      product,
      qty,
      ports: qty * product.connectors,
      inputKwEach: elec.inputKw,
      inputKvaEach: elec.inputKva,
      inputCurrentAEach: elec.currentA,
      totalInputKw: round(elec.inputKw * qty),
      totalInputKva: round(elec.inputKva * qty),
      totalCapex: product.unitCostPhp * qty,
      currentAssumed: elec.assumed,
      assumptionNote: elec.note,
    });
    remaining -= elec.inputKva * qty;
  }
  return lines;
}

function sumKva(lines: ChargerAllocationLine[]): number {
  return round(lines.reduce((s, l) => s + l.totalInputKva, 0));
}

function sumPorts(lines: ChargerAllocationLine[]): number {
  return lines.reduce((s, l) => s + l.ports, 0);
}

function sumChargers(lines: ChargerAllocationLine[]): number {
  return lines.reduce((s, l) => s + l.qty, 0);
}

function sumCapex(lines: ChargerAllocationLine[]): number {
  return lines.reduce((s, l) => s + l.totalCapex, 0);
}

/** Balance single-phase chargers across L1/L2/L3 on a three-phase system. */
export function balancePhases(
  lines: ChargerAllocationLine[],
  supply: ElectricalSupply,
  phaseBudgetA: number
): PhaseAllocation | null {
  if (supply.phases !== 'three') return null;

  let singlePhaseUnits = 0;
  let currentEach = 0;
  let kwEach = 0;
  for (const line of lines) {
    if (line.product.phase === 'single') {
      singlePhaseUnits += line.qty;
      currentEach = line.inputCurrentAEach;
      kwEach = line.inputKwEach;
    }
  }
  if (singlePhaseUnits === 0) {
    return {
      l1Chargers: 0,
      l2Chargers: 0,
      l3Chargers: 0,
      l1CurrentA: 0,
      l2CurrentA: 0,
      l3CurrentA: 0,
      l1Kw: 0,
      l2Kw: 0,
      l3Kw: 0,
      imbalancePct: 0,
      highestPhase: 'L1',
      remainingPerPhaseA: { l1: phaseBudgetA, l2: phaseBudgetA, l3: phaseBudgetA },
    };
  }

  const counts = [0, 0, 0];
  for (let i = 0; i < singlePhaseUnits; i++) {
    counts[i % 3]++;
  }
  const currents = counts.map((c) => round(c * currentEach, 1));
  const kws = counts.map((c) => round(c * kwEach, 2));
  const maxC = Math.max(...currents);
  const minC = Math.min(...currents);
  const avg = (currents[0] + currents[1] + currents[2]) / 3 || 1;
  const imbalancePct = round(((maxC - minC) / avg) * 100, 1);
  const highestIdx = currents.indexOf(maxC);
  const labels: Array<'L1' | 'L2' | 'L3'> = ['L1', 'L2', 'L3'];

  return {
    l1Chargers: counts[0],
    l2Chargers: counts[1],
    l3Chargers: counts[2],
    l1CurrentA: currents[0],
    l2CurrentA: currents[1],
    l3CurrentA: currents[2],
    l1Kw: kws[0],
    l2Kw: kws[1],
    l3Kw: kws[2],
    imbalancePct,
    highestPhase: labels[highestIdx],
    remainingPerPhaseA: {
      l1: round(phaseBudgetA - currents[0], 1),
      l2: round(phaseBudgetA - currents[1], 1),
      l3: round(phaseBudgetA - currents[2], 1),
    },
  };
}

function buildOption(
  id: ConfigOption['id'],
  name: string,
  description: string,
  dayLines: ChargerAllocationLine[],
  nightLines: ChargerAllocationLine[],
  dayAvail: number,
  _nightAvail: number,
  maxPermitted: number,
  existingPeak: number,
  coincidence: number,
  lmEnabled: boolean,
  lmLimit: number,
  supply: ElectricalSupply,
  tradeoffs: string[]
): ConfigOption {
  const dayConnected = sumKva(dayLines);
  const nightConnected = sumKva(nightLines);
  const installedPeak = Math.max(dayConnected, nightConnected);
  const coincident = round(installedPeak * coincidence);
  const controlled = lmEnabled && lmLimit > 0 ? Math.min(coincident, lmLimit) : coincident;
  const totalSite = existingPeak + controlled;
  const spare = round(Math.max(0, maxPermitted - totalSite));
  const utilization = maxPermitted > 0 ? round((totalSite / maxPermitted) * 100, 1) : 0;
  const requiresLM = installedPeak > dayAvail || (lmEnabled && installedPeak > controlled + 0.01);

  const phaseBudgetA =
    supply.phases === 'three'
      ? (maxPermitted * 1000) / (SQRT3 * supply.voltageLineToLineV) / 3
      : 0;

  return {
    id,
    name,
    description,
    dayLines,
    nightLines,
    dayConnectedKva: dayConnected,
    nightConnectedKva: nightConnected,
    coincidentDemandKva: coincident,
    controlledMaxDemandKva: controlled,
    ports: Math.max(sumPorts(dayLines), sumPorts(nightLines)),
    chargerCount: Math.max(sumChargers(dayLines), sumChargers(nightLines)),
    totalCapexChargers: Math.max(sumCapex(dayLines), sumCapex(nightLines)),
    spareCapacityKva: spare,
    utilizationPct: utilization,
    requiresLoadManagement: requiresLM,
    tradeoffs,
    phaseAllocation: balancePhases(
      dayConnected >= nightConnected ? dayLines : nightLines,
      supply,
      phaseBudgetA
    ),
  };
}

function scaleLines(lines: ChargerAllocationLine[], factor: number): ChargerAllocationLine[] {
  return lines
    .map((l) => {
      const qty = Math.max(0, Math.floor(l.qty * factor));
      if (qty <= 0) return null;
      return {
        ...l,
        qty,
        ports: qty * l.product.connectors,
        totalInputKw: round(l.inputKwEach * qty),
        totalInputKva: round(l.inputKvaEach * qty),
        totalCapex: l.product.unitCostPhp * qty,
      };
    })
    .filter(Boolean) as ChargerAllocationLine[];
}

export function generateBoq(
  project: EngineeringProject,
  option: ConfigOption | null,
  serviceKva: number
): BoqLineItem[] {
  if (!option) return [];
  const pricingDate = new Date().toISOString().slice(0, 10);
  const d = project.electricalDesign;
  const lines: BoqLineItem[] = [];

  const add = (
    category: BoqLineItem['category'],
    description: string,
    specification: string,
    quantity: number,
    unit: string,
    unitMaterialCost: number,
    unitLaborCost: number,
    notes = ''
  ) => {
    lines.push({
      id: stableBoqId(category, description),
      category,
      description,
      specification,
      quantity,
      calculatedQuantity: quantity,
      unit,
      unitMaterialCost,
      unitLaborCost,
      supplier: 'TBD',
      pricingDate,
      markup: project.commercial.materialMarkup,
      notes,
      locked: false,
      clientSupplied: false,
      excluded: false,
      isAlternate: false,
      isProvisional: false,
      isOverride: false,
    });
  };

  const primary = option.dayLines.length ? option.dayLines : option.nightLines;
  for (const line of primary) {
    add(
      'ev_chargers',
      `${line.product.manufacturer} ${line.product.model}`,
      `${line.product.classification} ${line.product.outputKw} kW · ${line.product.connectorType}`,
      line.qty,
      'ea',
      line.product.unitCostPhp,
      line.product.installAccessoriesPhp * 0.4,
      line.product.notes ?? ''
    );
    add(
      'ev_chargers',
      `Install accessories — ${line.product.model}`,
      'Pedestal kit / mounting / terminations allowance',
      line.qty,
      'ea',
      line.product.installAccessoriesPhp,
      0,
      ''
    );
  }

  const chargerCount = option.chargerCount || 1;
  add(
    'distribution',
    'Main EV distribution panel',
    `Preliminary ${Math.ceil(serviceKva)} kVA class · ${d.enclosureRating} · ${d.spareBreakerCount} spare ways`,
    1,
    'ea',
    180000 + serviceKva * 120,
    45000,
    'Subject to final panel schedule'
  );
  add(
    'protective',
    'Main protective device',
    `Breaker ≈ ${project.supply.mainBreakerA} A class · margin ${d.breakerDesignMarginPct}%`,
    1,
    'ea',
    65000,
    12000,
    ''
  );
  add(
    'protective',
    'Charger branch breakers',
    'Per charger circuit — preliminary',
    chargerCount,
    'ea',
    8500,
    1500,
    ''
  );
  add(
    'protective',
    'Residual-current protection (RCD / GFCI)',
    'Type B / EV-rated where required',
    chargerCount,
    'ea',
    12000,
    2000,
    'Verify local code'
  );
  add('protective', 'Surge-protection device', 'Type 2 SPD at EV panel', 1, 'ea', 28000, 5000, '');
  add('metering', 'Energy meter', 'Revenue / check meter', 1, 'ea', 35000, 8000, '');
  add('metering', 'Current transformers', 'Matched to main feeder', 3, 'ea', 6500, 1500, '');
  add(
    'conductors',
    'Feeder & branch conductors',
    `${d.conductorMaterial} ${d.conductorInsulation} · method ${d.cableInstallMethod}`,
    Math.max(d.installationDistanceM, 1),
    'm',
    d.conductorMaterial === 'Cu' ? 850 : 420,
    120,
    'Preliminary — voltage drop & ampacity to be verified'
  );
  add('conductors', 'Grounding conductors', d.groundingArrangement, Math.max(d.installationDistanceM, 1), 'm', 180, 40, '');
  add('conduits', 'Cable tray', `${d.cableTrayDistanceM} m allowance`, Math.max(d.cableTrayDistanceM, 1), 'm', 950, 200, '');
  add('conduits', 'Conduit', `${d.conduitDistanceM} m allowance`, Math.max(d.conduitDistanceM, 1), 'm', 320, 90, '');
  add('civil', 'Trenching / civil works', `${d.trenchingDistanceM} m`, Math.max(d.trenchingDistanceM, 1), 'm', 450, 380, '');
  add('civil', 'Charger foundations / pedestals', 'Civil base', chargerCount, 'ea', 18000, 12000, '');
  add('mechanical_protection', 'Bollards', 'Impact protection', chargerCount, 'ea', 6500, 2000, '');
  add('mechanical_protection', 'Wheel stops & signage', 'Safety package', Math.ceil(chargerCount / 2), 'lot', 8000, 3000, '');
  add(
    'communications',
    'Network equipment & LM controller',
    project.loadManagement.enabled
      ? `Load management — ${project.loadManagement.mode}`
      : 'OCPP gateway / networking',
    1,
    'lot',
    project.loadManagement.enabled ? 95000 : 45000,
    25000,
    ''
  );
  add('communications', 'Communications cabling', 'Cat6 / fiber allowance', Math.max(d.installationDistanceM, 1), 'm', 95, 45, '');
  add('installation_labor', 'Installation labor', 'Electrical + mounting', chargerCount, 'charger', 0, 35000, '');
  add('testing', 'Testing and commissioning', 'Functional + safety tests', 1, 'lot', 0, 75000, '');
  add('engineering', 'Engineering and documentation', 'Preliminary design package', 1, 'lot', 0, 120000, '');
  add('software', 'Software and integration', 'CMS / LM setup', 1, 'lot', project.commercial.softwareLicenseFee, 25000, '');
  add('training', 'Operator training', 'On-site handover', 1, 'lot', 0, 25000, '');
  add('documentation', 'As-built & O&M manuals', 'Document set', 1, 'lot', 5000, 15000, '');
  add('freight', 'Freight and logistics', 'Delivery to site', 1, 'lot', project.commercial.shippingCost, 0, '');
  add('permits', 'Permits allowance', 'Provisional', 1, 'lot', 25000, 0, 'Provisional sum');
  lines[lines.length - 1].isProvisional = true;

  // Apply overrides by matching description+category when present
  if (project.boqOverrides.length) {
    return project.boqOverrides;
  }
  return lines;
}

export function calculateQuotation(
  boq: BoqLineItem[],
  commercial: EngineeringProject['commercial']
): QuotationTotals {
  const active = boq.filter((b) => !b.excluded && !b.clientSupplied);
  const sumCat = (...cats: BoqLineItem['category'][]) =>
    active
      .filter((b) => cats.includes(b.category))
      .reduce((s, b) => s + b.quantity * (b.unitMaterialCost + b.unitLaborCost), 0);

  const chargerEquipment = sumCat('ev_chargers');
  const electricalMaterials = sumCat(
    'distribution',
    'protective',
    'conductors',
    'conduits',
    'metering'
  );
  const civilMechanical = sumCat('civil', 'mechanical_protection');
  const installationLabor = sumCat('installation_labor');
  const engineering = sumCat('engineering', 'documentation');
  const softwareIntegration = sumCat('software', 'communications');
  const testingCommissioning = sumCat('testing', 'training');
  const freightLogistics = sumCat('freight', 'permits') + commercial.mobilizationFee;

  const direct =
    chargerEquipment +
    electricalMaterials +
    civilMechanical +
    installationLabor +
    engineering +
    softwareIntegration +
    testingCommissioning +
    freightLogistics;

  const materialsOnly = active.reduce((s, b) => s + b.quantity * b.unitMaterialCost, 0);
  const laborOnly = active.reduce((s, b) => s + b.quantity * b.unitLaborCost, 0);
  const materialMarkupAmt = materialsOnly * commercial.materialMarkup;
  const laborMarkupAmt = laborOnly * commercial.laborMarkup;
  const contractorMarkup = materialMarkupAmt + laborMarkupAmt + direct * commercial.overallMargin;
  const subtotal = direct + contractorMarkup;
  const contingency = subtotal * commercial.contingencyPct;
  const afterContingency = subtotal + contingency;
  const discount = afterContingency * commercial.discountPct;
  const taxable = afterContingency - discount;
  const vat = taxable * commercial.vatPct;
  const grandTotal = taxable + vat;

  return {
    chargerEquipment: round(chargerEquipment),
    electricalMaterials: round(electricalMaterials),
    civilMechanical: round(civilMechanical),
    installationLabor: round(installationLabor),
    engineering: round(engineering),
    softwareIntegration: round(softwareIntegration),
    testingCommissioning: round(testingCommissioning),
    freightLogistics: round(freightLogistics),
    contingency: round(contingency),
    contractorMarkup: round(contractorMarkup),
    discount: round(discount),
    vat: round(vat),
    costBasis: round(direct),
    sellingPrice: round(grandTotal),
    grandTotal: round(grandTotal),
  };
}

function collectWarnings(
  project: EngineeringProject,
  results: Omit<
    EngineeringResults,
    'warnings' | 'boq' | 'quotation' | 'selected' | 'options' | 'payback'
  > & {
    options: ConfigOption[];
    selected: ConfigOption | null;
  }
): TechnicalWarning[] {
  const w: TechnicalWarning[] = [];
  const push = (
    severity: TechnicalWarning['severity'],
    title: string,
    trigger: string,
    why: string,
    reviewValue: string,
    blocksQuotation = false
  ) => {
    w.push({
      id: uid('warn'),
      severity,
      title,
      trigger,
      why,
      reviewValue,
      blocksQuotation,
    });
  };

  const { supply } = project;
  const svc = results.serviceCapacityKva;
  const breakerKva =
    supply.phases === 'three'
      ? (SQRT3 * supply.voltageLineToLineV * supply.mainBreakerA) / 1000
      : ((supply.voltageLineToNeutralV || supply.voltageLineToLineV) * supply.mainBreakerA) / 1000;

  if (Math.abs(breakerKva - svc) / Math.max(svc, 1) > 0.25) {
    push(
      'review',
      'Service capacity vs main breaker inconsistency',
      `Breaker implies ≈ ${round(breakerKva)} kVA vs entered ${round(svc)} kVA`,
      'Nameplate capacity and main breaker should be consistent for protection coordination.',
      'mainBreakerA / serviceCapacityValue'
    );
  }

  const selected = results.selected;
  if (selected) {
    if (selected.utilizationPct > supply.maxUtilizationPct) {
      push(
        'infeasible',
        'Proposed demand exceeds configured site limit',
        `Utilization ${selected.utilizationPct}% > max ${supply.maxUtilizationPct}%`,
        'Total site demand exceeds the maximum permitted utilization policy.',
        'charger qty / load management',
        true
      );
    }
    if (selected.requiresLoadManagement) {
      push(
        'warning',
        'Feasible only with dynamic load management',
        'Installed connected load exceeds unmanaged available EV capacity',
        'Load management does not increase physical supply capacity; it limits simultaneous demand.',
        'loadManagement.enabled'
      );
    }
    if (
      selected.phaseAllocation &&
      selected.phaseAllocation.imbalancePct > project.strategy.phaseImbalanceThresholdPct
    ) {
      push(
        'warning',
        'Excessive phase imbalance',
        `Imbalance ${selected.phaseAllocation.imbalancePct}% > threshold ${project.strategy.phaseImbalanceThresholdPct}%`,
        'Single-phase chargers should be redistributed or load-managed per phase.',
        'phase allocation'
      );
    }
    for (const line of [...selected.dayLines, ...selected.nightLines]) {
      if (line.currentAssumed) {
        push(
          'info',
          `Estimated input current — ${line.product.model}`,
          line.assumptionNote ?? 'Manufacturer current unavailable',
          'Input current was estimated from power, voltage, PF, and efficiency.',
          line.productId
        );
      }
    }
  }

  const day = results.dayCapacity;
  const night = results.nightCapacity;
  if (day && night && night.adjustedExistingKva < day.adjustedExistingKva * 0.3) {
    push(
      'info',
      'Night baseload much lower than day',
      `Day existing ${day.adjustedExistingKva} kVA vs night ${night.adjustedExistingKva} kVA`,
      'Confirm night baseload is measured/estimated correctly — do not assume zero.',
      'night load profile'
    );
  }

  if (project.electricalDesign.maxVoltageDropPct < 5) {
    push(
      'review',
      'Cable size may be voltage-drop controlled',
      `Target voltage drop ${project.electricalDesign.maxVoltageDropPct}% over ${project.electricalDesign.installationDistanceM} m`,
      'Preliminary conductor sizing is not final; verify ampacity, derating, and drop.',
      'electricalDesign'
    );
  }

  push(
    'info',
    'Utility upgrades excluded by default',
    'Quotation scope is behind-the-meter EV infrastructure',
    'Utility service upgrades, transformer replacements, and POC works are excluded unless added to BOQ.',
    'BOQ permits / exclusions'
  );

  push(
    'review',
    'Preliminary design disclaimer',
    'Auto-generated electrical scope',
    'Final conductor sizing, protection coordination, fault-level verification, utility approval, and site-specific engineering remain subject to detailed design.',
    'engineering sign-off'
  );

  return w;
}

export function calculateEngineering(project: EngineeringProject): EngineeringResults {
  const incompleteReasons: string[] = [];
  if (!project.meta.projectName.trim()) incompleteReasons.push('Project name required');
  if (!project.supply.serviceCapacityValue || project.supply.serviceCapacityValue <= 0) {
    incompleteReasons.push('Service capacity required');
  }
  if (!project.supply.voltageLineToLineV && project.supply.phases === 'three') {
    incompleteReasons.push('Line-to-line voltage required');
  }

  const conv = convertServiceToKva(project.supply);
  const profileCapacities = project.loadProfiles.map((p) =>
    calculateProfileCapacity(project.supply, conv.kva, p)
  );
  const dayCapacity = profileCapacities.find((p) => p.profileId === 'day') ?? profileCapacities[0] ?? null;
  const nightCapacity =
    profileCapacities.find((p) => p.profileId === 'night') ?? profileCapacities[1] ?? null;

  const products = resolveProducts(project);
  const dayBudget = dayCapacity?.availableEvKva ?? 0;
  const nightBudget = nightCapacity?.availableEvKva ?? 0;
  const maxPermitted = dayCapacity?.maxPermittedDemandKva ?? conv.kva * (project.supply.maxUtilizationPct / 100);
  const existingPeak = Math.max(
    dayCapacity?.adjustedExistingKva ?? 0,
    nightCapacity?.adjustedExistingKva ?? 0
  );

  const dayPri = strategyPriority(
    project.strategy.dayStrategy,
    project.strategy.dayPriority,
    products
  );
  const nightPri = strategyPriority(
    project.strategy.nightStrategy,
    project.strategy.nightPriority,
    products
  );

  const dayManual =
    project.strategy.dayStrategy === 'manual' ? project.strategy.manualDay : undefined;
  const nightManual =
    project.strategy.nightStrategy === 'manual' ? project.strategy.manualNight : undefined;

  // Recommended
  const recDay = allocateToBudget(dayPri, dayBudget, project.supply, products, dayManual);
  const recNight = allocateToBudget(nightPri, nightBudget, project.supply, products, nightManual);

  // Maximum — relax maxQty
  const maxPri = dayPri.map((s) => ({ ...s, maxQty: s.maxQty * 3 }));
  const maxDay = allocateToBudget(maxPri, dayBudget, project.supply, products);
  const maxNight = allocateToBudget(
    nightPri.map((s) => ({ ...s, maxQty: s.maxQty * 3 })),
    nightBudget,
    project.supply,
    products
  );

  // Expansion — ~60% of recommended counts, infrastructure still sized in BOQ via service
  const expDay = scaleLines(recDay, 0.6);
  const expNight = scaleLines(recNight, 0.6);

  const lmLimit = project.loadManagement.enabled
    ? project.loadManagement.mode === 'static_cap'
      ? project.loadManagement.staticLoadLimitKva || dayBudget
      : project.loadManagement.dynamicSiteLimitKva || dayBudget
    : 0;

  const coincidence = project.strategy.coincidenceFactorEv;

  const options: ConfigOption[] = [
    buildOption(
      'recommended',
      'Option A — Recommended',
      'Best balance of engineering priorities and business strategy.',
      recDay,
      recNight,
      dayBudget,
      nightBudget,
      maxPermitted,
      existingPeak,
      coincidence,
      project.loadManagement.enabled,
      lmLimit,
      project.supply,
      [
        'Balanced charger mix vs site limit',
        'Uses selected allocation strategy',
        'Leaves spare capacity where possible',
      ]
    ),
    buildOption(
      'maximum',
      'Option B — Maximum Capacity',
      'Maximum technically feasible deployment within available EV capacity.',
      maxDay,
      maxNight,
      dayBudget,
      nightBudget,
      maxPermitted,
      existingPeak,
      coincidence,
      true,
      lmLimit || dayBudget,
      project.supply,
      [
        'Highest port / power count',
        'Likely requires load management',
        'Less spare capacity for expansion',
      ]
    ),
    buildOption(
      'expansion',
      'Option C — Expansion-Ready',
      'Lower initial charger count with infrastructure sized for future growth.',
      expDay,
      expNight,
      dayBudget,
      nightBudget,
      maxPermitted,
      existingPeak,
      coincidence,
      project.loadManagement.enabled,
      lmLimit,
      project.supply,
      [
        'Lower initial CAPEX',
        'More remaining capacity',
        'Panel / feeder still scoped for growth',
      ]
    ),
  ];

  const selected =
    options.find((o) => o.id === project.selectedOptionId) ?? options[0] ?? null;

  const partial = {
    serviceCapacityKva: conv.kva,
    serviceCapacityKw: conv.kw,
    serviceCapacityFromAmps: conv.fromAmps,
    conversionTraces: conv.traces,
    profileCapacities,
    dayCapacity,
    nightCapacity,
    options,
    selected,
    loadManagementNote: project.loadManagement.enabled
      ? `Load management (${project.loadManagement.mode}) limits simultaneous EV demand; it does not increase physical supply capacity.`
      : 'No load management — installed connected load must remain within available EV capacity.',
    incomplete: incompleteReasons.length > 0,
    incompleteReasons,
  };

  const warnings = collectWarnings(project, partial);
  const blocks = warnings.some((x) => x.blocksQuotation);
  const boq =
    !partial.incomplete && selected && !blocks
      ? generateBoq(project, selected, conv.kva)
      : project.boqOverrides.length
        ? project.boqOverrides
        : generateBoq(project, selected, conv.kva);

  // Still generate BOQ for draft visibility but quotation zeros if incomplete
  const quotation =
    partial.incomplete
      ? {
          chargerEquipment: 0,
          electricalMaterials: 0,
          civilMechanical: 0,
          installationLabor: 0,
          engineering: 0,
          softwareIntegration: 0,
          testingCommissioning: 0,
          freightLogistics: 0,
          contingency: 0,
          contractorMarkup: 0,
          discount: 0,
          vat: 0,
          costBasis: 0,
          sellingPrice: 0,
          grandTotal: 0,
        }
      : calculateQuotation(boq, project.commercial);

  // Shared site CAPEX for Client Estimator = non-charger BOQ direct cost
  const infrastructureCapex = boq
    .filter((b) => !b.excluded && !b.clientSupplied && b.category !== 'ev_chargers')
    .reduce((s, b) => s + b.quantity * (b.unitMaterialCost + b.unitLaborCost), 0);

  const payback = calculateEngineeringPayback(
    project,
    selected,
    infrastructureCapex
  );

  return {
    ...partial,
    boq,
    quotation,
    payback,
    warnings,
  };
}

export { SQRT3 };
