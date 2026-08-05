import type {
  EngineeringProject,
  LoadProfile,
  AllocationStep,
} from '../types/engineeringSizer';
import { CLIENT_ESTIMATOR_DEFAULTS } from './clientEstimatorPresets';

const now = () => new Date().toISOString();

export const DEFAULT_DAY_PRIORITY: AllocationStep[] = [
  { productId: 'dc-30', maxQty: 4 },
  { productId: 'ac-22-3ph', maxQty: 20 },
  { productId: 'ac-7-1ph', maxQty: 40 },
];

export const DEFAULT_NIGHT_PRIORITY: AllocationStep[] = [
  { productId: 'dc-30', maxQty: 6 },
  { productId: 'ac-7-1ph', maxQty: 40 },
];

function builtinProfile(
  id: string,
  name: string,
  existingLoad: number,
  hours: number
): LoadProfile {
  return {
    id,
    name,
    isBuiltin: true,
    existingLoad,
    existingLoadUnit: 'kVA',
    existingPowerFactor: 0.9,
    operatingHours: hours,
    coincidenceFactor: 1,
    additionalNonEvLoadsKva: 0,
    temporarySeasonalKva: 0,
    reservedFutureKva: 0,
    demandBasis: 'estimated_connected',
  };
}

export function createInitialEngineeringProject(): EngineeringProject {
  const ts = now();
  return {
    meta: {
      projectName: 'New EV Site — Engineering Study',
      clientName: '',
      siteName: '',
      siteLocation: '',
      preparedBy: '',
      reviewedBy: '',
      status: 'draft',
      revision: 1,
      notesTechnical: '',
      notesClient: '',
      createdAt: ts,
      updatedAt: ts,
    },
    supply: {
      supplyType: 'existing_utility',
      phases: 'three',
      frequencyHz: 60,
      voltageLineToLineV: 400,
      voltageLineToNeutralV: 230,
      serviceCapacityValue: 300,
      serviceCapacityUnit: 'kVA',
      mainBreakerA: 400,
      powerFactor: 0.9,
      maxUtilizationPct: 75,
      designReserveKva: 15,
      utilizationPolicyNote:
        'Organization default: do not exceed 75% of nameplate service capacity unless approved.',
    },
    loadProfiles: [
      builtinProfile('day', 'Day operation', 69, 12),
      builtinProfile('night', 'Night operation', 10, 12),
    ],
    strategy: {
      dayStrategy: 'manual',
      nightStrategy: 'manual',
      dayPriority: structuredClone(DEFAULT_DAY_PRIORITY),
      nightPriority: structuredClone(DEFAULT_NIGHT_PRIORITY),
      // Starter: one 30 kW DC — user can change on Chargers step
      manualDay: [{ productId: 'dc-30', qty: 1 }],
      manualNight: [{ productId: 'dc-30', qty: 1 }],
      coincidenceFactorEv: 0.85,
      phaseImbalanceThresholdPct: 15,
    },
    loadManagement: {
      enabled: false,
      mode: 'none',
      staticLoadLimitKva: 0,
      dynamicSiteLimitKva: 0,
      ctMeterSource: 'Main incomer CT',
      responseMarginPct: 5,
      minGuaranteedChargerKw: 7,
      priorityOrder: 'DC first, then AC',
      equalSharing: false,
      failSafeBehavior: 'Reduce all chargers to minimum guaranteed power',
      communicationsProtocol: 'OCPP 1.6J / Modbus',
    },
    electricalDesign: {
      installationDistanceM: 40,
      cableInstallMethod: 'Tray / conduit mixed',
      ambientTempC: 40,
      loadedConductors: 3,
      conductorMaterial: 'Cu',
      conductorInsulation: 'XLPE',
      maxVoltageDropPct: 3,
      shortCircuitKa: 25,
      breakerDesignMarginPct: 25,
      spareBreakerCount: 2,
      panelSpareCapacityPct: 20,
      groundingArrangement: 'TN-S',
      indoorOutdoor: 'outdoor',
      enclosureRating: 'IP54',
      trenchingDistanceM: 25,
      conduitDistanceM: 40,
      cableTrayDistanceM: 30,
      engineeringCodeProfile: 'Organization standard (configurable) — verify local PEC / utility rules',
    },
    commercial: {
      materialMarkup: 0.18,
      laborMarkup: 0.25,
      overallMargin: 0.12,
      discountPct: 0,
      contingencyPct: 0.08,
      vatPct: 0.12,
      mobilizationFee: 25000,
      shippingCost: 35000,
      softwareLicenseFee: 0,
      annualSupportFee: 0,
      maintenanceFee: 0,
      paymentTerms: '40% down / 40% delivery / 20% commissioning',
      quotationValidityDays: 30,
      projectDurationWeeks: 12,
      warrantyPeriodYears: 2,
      deliveryLeadTimeWeeks: 8,
      viewRole: 'admin',
    },
    financialAssumptions: structuredClone(CLIENT_ESTIMATOR_DEFAULTS.retail_mall.site),
    customProducts: [],
    boqOverrides: [],
    selectedOptionId: 'recommended',
  };
}

export const SUPPLY_TYPE_LABELS: Record<string, string> = {
  existing_utility: 'Existing utility service',
  dedicated_ev_transformer: 'Dedicated EV transformer',
  shared_transformer: 'Shared transformer',
  generator_backed: 'Generator-backed supply',
  solar_assisted: 'Solar-assisted supply',
  battery_assisted: 'Battery-assisted supply',
  custom: 'Custom source',
};

export const STRATEGY_LABELS: Record<string, string> = {
  prioritize_dc: 'Prioritize DC charging',
  max_ports: 'Prioritize maximum ports',
  balanced_mix: 'Balanced AC and DC mix',
  lower_capex: 'Prioritize lower CAPEX',
  higher_revenue: 'Prioritize higher charging revenue',
  fleet_turnaround: 'Fleet turnaround',
  destination: 'Destination charging',
  manual: 'Manual configuration',
};

export const BOQ_CATEGORY_LABELS: Record<string, string> = {
  ev_chargers: 'EV chargers',
  distribution: 'Distribution equipment',
  protective: 'Protective devices',
  conductors: 'Conductors',
  conduits: 'Conduits and cable management',
  metering: 'Metering',
  communications: 'Communications',
  civil: 'Civil works',
  mechanical_protection: 'Mechanical protection',
  installation_labor: 'Installation labor',
  testing: 'Testing and commissioning',
  engineering: 'Engineering',
  software: 'Software and integration',
  training: 'Training',
  documentation: 'Documentation',
  freight: 'Freight and logistics',
  permits: 'Permits',
  contingency: 'Contingency',
};
