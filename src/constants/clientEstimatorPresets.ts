import type {
  SiteUseCase,
  ClientEstimatorInputs,
  ClientSiteInputs,
  ChargerGroupInput,
} from '../types/clientEstimator';

export interface UseCasePresetMeta {
  id: SiteUseCase;
  name: string;
  description: string;
  excelSheet: string;
}

export const USE_CASE_PRESETS: Record<SiteUseCase, UseCasePresetMeta> = {
  retail_mall: {
    id: 'retail_mall',
    name: 'Retail Mall',
    description: 'Shopping / retail host site with shared recovery economics.',
    excelSheet: 'Retail_Mall',
  },
  workplace: {
    id: 'workplace',
    name: 'Workplace',
    description: 'Office / workplace daytime charging (standalone default).',
    excelSheet: 'Workplace',
  },
  hotel_destination: {
    id: 'hotel_destination',
    name: 'Hotel Destination',
    description: 'Hotel and destination dwell charging.',
    excelSheet: 'Hotel_Destination',
  },
  urban_public: {
    id: 'urban_public',
    name: 'Urban Public',
    description: 'Public urban charging locations.',
    excelSheet: 'Urban_Public',
  },
  highway_corridor: {
    id: 'highway_corridor',
    name: 'Highway Corridor',
    description: 'Corridor / highway service charging.',
    excelSheet: 'Highway_Corridor',
  },
  fleet_hub: {
    id: 'fleet_hub',
    name: 'Fleet Hub',
    description: 'Fleet depot / hub charging.',
    excelSheet: 'Fleet_Hub',
  },
  lgu_civic: {
    id: 'lgu_civic',
    name: 'LGU Civic',
    description: 'Local government / civic sites.',
    excelSheet: 'LGU_Civic',
  },
  multifamily: {
    id: 'multifamily',
    name: 'Multifamily',
    description: 'Residential multifamily / condo charging.',
    excelSheet: 'Multifamily',
  },
};

const emptyAc7 = (overrides: Partial<ChargerGroupInput> = {}): ChargerGroupInput => ({
  name: 'Group 1',
  qty: 0,
  type: 'AC',
  ratedKw: 7,
  powerFactor: 0.75,
  avgSessionHrs: 1.5,
  idleGapHrs: 0.25,
  blockingHrs: 0.1,
  activeDemandHrsDay: 8,
  capexPerUnit: 80000,
  ...overrides,
});

const emptyAc22 = (overrides: Partial<ChargerGroupInput> = {}): ChargerGroupInput => ({
  name: 'Group 2',
  qty: 0,
  type: 'AC',
  ratedKw: 22,
  powerFactor: 0.75,
  avgSessionHrs: 1.25,
  idleGapHrs: 0.2,
  blockingHrs: 0.1,
  activeDemandHrsDay: 8,
  capexPerUnit: 180000,
  ...overrides,
});

const emptyDc60 = (overrides: Partial<ChargerGroupInput> = {}): ChargerGroupInput => ({
  name: 'Group 3',
  qty: 0,
  type: 'DC',
  ratedKw: 60,
  powerFactor: 0.7,
  avgSessionHrs: 0.6,
  idleGapHrs: 0.15,
  blockingHrs: 0.1,
  activeDemandHrsDay: 10,
  capexPerUnit: 1200000,
  ...overrides,
});

const emptyDc120 = (overrides: Partial<ChargerGroupInput> = {}): ChargerGroupInput => ({
  name: 'Group 4',
  qty: 0,
  type: 'DC',
  ratedKw: 120,
  powerFactor: 0.65,
  avgSessionHrs: 0.45,
  idleGapHrs: 0.15,
  blockingHrs: 0.1,
  activeDemandHrsDay: 10,
  capexPerUnit: 2500000,
  ...overrides,
});

/** Template clone defaults (Hotel → Multifamily sheets). */
const templateSite = (): ClientSiteInputs => ({
  mode: 'Standalone',
  daysPerMonth: 30,
  electricityCostPerKwh: 16.8,
  sellingTariffPerKwh: 22,
  variableOpexPerKwh: 0.5,
  fixedSiteOpex: 5000,
  sharedSiteCapex: 100000,
  idleFeeRevenue: 0,
  otherRevenue: 0,
  availability: 0.95,
  billingRealization: 0.98,
  rampUp: 1,
  recoveryMultiple: 2,
  phase1Share: 0.75,
  phase2Share: 0.2,
  timelineMonthsDisplay: 60,
});

const templateGroups = (): ClientEstimatorInputs['groups'] => [
  emptyAc7({ qty: 1 }),
  emptyAc22(),
  emptyDc60(),
  emptyDc120(),
];

function buildPreset(
  useCase: SiteUseCase,
  site: ClientSiteInputs,
  groups: ClientEstimatorInputs['groups']
): ClientEstimatorInputs {
  return { useCase, site, groups };
}

export const CLIENT_ESTIMATOR_DEFAULTS: Record<SiteUseCase, ClientEstimatorInputs> = {
  retail_mall: buildPreset(
    'retail_mall',
    {
      mode: 'Shared',
      daysPerMonth: 30,
      electricityCostPerKwh: 16.8,
      sellingTariffPerKwh: 35,
      variableOpexPerKwh: 10,
      fixedSiteOpex: 5000,
      sharedSiteCapex: 25000,
      idleFeeRevenue: 0,
      otherRevenue: 0,
      availability: 0.95,
      billingRealization: 0.98,
      rampUp: 1,
      recoveryMultiple: 2,
      phase1Share: 0.7,
      phase2Share: 0.5,
      timelineMonthsDisplay: 60,
    },
    [
      emptyAc7({ qty: 0 }),
      emptyAc22(),
      {
        name: 'Group 3',
        qty: 1,
        type: 'DC',
        ratedKw: 30,
        powerFactor: 0.9,
        avgSessionHrs: 0.6,
        idleGapHrs: 0.15,
        blockingHrs: 0.1,
        activeDemandHrsDay: 4,
        capexPerUnit: 1200000,
      },
      {
        name: 'Group 4',
        qty: 0,
        type: 'DC',
        ratedKw: 30,
        powerFactor: 0.65,
        avgSessionHrs: 0.45,
        idleGapHrs: 0.15,
        blockingHrs: 0.1,
        activeDemandHrsDay: 10,
        capexPerUnit: 2500000,
      },
    ]
  ),
  workplace: buildPreset(
    'workplace',
    {
      mode: 'Standalone',
      daysPerMonth: 30,
      electricityCostPerKwh: 15,
      sellingTariffPerKwh: 35,
      variableOpexPerKwh: 0.5,
      fixedSiteOpex: 5000,
      sharedSiteCapex: 10000,
      idleFeeRevenue: 0,
      otherRevenue: 0,
      availability: 0.95,
      billingRealization: 0.98,
      rampUp: 1,
      recoveryMultiple: 2,
      phase1Share: 0.75,
      phase2Share: 0.2,
      timelineMonthsDisplay: 60,
    },
    [
      emptyAc7({ qty: 0 }),
      emptyAc22(),
      {
        name: 'Group 3',
        qty: 1,
        type: 'DC',
        ratedKw: 30,
        powerFactor: 0.7,
        avgSessionHrs: 0.6,
        idleGapHrs: 0.15,
        blockingHrs: 0.1,
        activeDemandHrsDay: 5,
        capexPerUnit: 300000,
      },
      emptyDc120(),
    ]
  ),
  hotel_destination: buildPreset('hotel_destination', templateSite(), templateGroups()),
  urban_public: buildPreset('urban_public', templateSite(), templateGroups()),
  highway_corridor: buildPreset('highway_corridor', templateSite(), templateGroups()),
  fleet_hub: buildPreset('fleet_hub', templateSite(), templateGroups()),
  lgu_civic: buildPreset('lgu_civic', templateSite(), templateGroups()),
  multifamily: buildPreset('multifamily', templateSite(), templateGroups()),
};

export const INITIAL_CLIENT_ESTIMATOR: ClientEstimatorInputs = structuredClone(
  CLIENT_ESTIMATOR_DEFAULTS.retail_mall
);

export function cloneUseCasePreset(useCase: SiteUseCase): ClientEstimatorInputs {
  return structuredClone(CLIENT_ESTIMATOR_DEFAULTS[useCase]);
}
