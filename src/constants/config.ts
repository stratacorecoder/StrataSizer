import type { SiteProfile, ChargerSelection, FinancialAssumptions, LocationType, UtilityRateClass } from '../types';

export interface LocationProfilePreset {
  id: LocationType;
  name: string;
  description: string;
  defaultTraffic: number;
  defaultDwellTime: number; // minutes
  defaultEvAdoption: number; // %
  defaultGridKw: number;
  recommendedMix: {
    acPorts: number;
    dcPorts: number;
    dcUltraPorts: number;
  };
}

export const LOCATION_PRESETS: Record<LocationType, LocationProfilePreset> = {
  mall: {
    id: 'mall',
    name: 'Shopping Mall / Retail Center',
    description: 'High dwell time (~2 hrs) with mixed AC charging while shopping & fast DC option.',
    defaultTraffic: 3500,
    defaultDwellTime: 120,
    defaultEvAdoption: 2.0,
    defaultGridKw: 300,
    recommendedMix: { acPorts: 4, dcPorts: 2, dcUltraPorts: 0 },
  },
  highway: {
    id: 'highway',
    name: 'Highway Service Express',
    description: 'Fast turnarounds (~30 mins). Requires high-power DC Fast & Ultra-Fast chargers.',
    defaultTraffic: 6000,
    defaultDwellTime: 30,
    defaultEvAdoption: 3.0,
    defaultGridKw: 600,
    recommendedMix: { acPorts: 1, dcPorts: 3, dcUltraPorts: 2 },
  },
  condo: {
    id: 'condo',
    name: 'Residential Condominium',
    description: 'Overnight slow/medium AC charging (~6-8 hrs). Low peak grid impact.',
    defaultTraffic: 450,
    defaultDwellTime: 480,
    defaultEvAdoption: 4.0,
    defaultGridKw: 100,
    recommendedMix: { acPorts: 8, dcPorts: 0, dcUltraPorts: 0 },
  },
  office: {
    id: 'office',
    name: 'Commercial Office Tower',
    description: 'Workplace daytime charging (~4-6 hrs). Mainly AC Level 2 ports.',
    defaultTraffic: 900,
    defaultDwellTime: 360,
    defaultEvAdoption: 2.5,
    defaultGridKw: 150,
    recommendedMix: { acPorts: 6, dcPorts: 1, dcUltraPorts: 0 },
  },
  gas_station: {
    id: 'gas_station',
    name: 'Urban Service Station / Gas Hub',
    description: 'Quick top-up charging (~20-30 mins) replacing traditional fuel pumps.',
    defaultTraffic: 4200,
    defaultDwellTime: 25,
    defaultEvAdoption: 3.5,
    defaultGridKw: 500,
    recommendedMix: { acPorts: 2, dcPorts: 2, dcUltraPorts: 2 },
  },
};

export interface TariffClassPreset {
  id: UtilityRateClass;
  name: string;
  description: string;
  ratePerKwh: number; // PHP
}

export const TARIFF_PRESETS: Record<UtilityRateClass, TariffClassPreset> = {
  meralco_commercial: {
    id: 'meralco_commercial',
    name: 'Meralco Commercial (Standard Rate)',
    description: 'Average commercial tariff in Greater Manila Area (~₱11.50/kWh)',
    ratePerKwh: 11.50,
  },
  meralco_industrial: {
    id: 'meralco_industrial',
    name: 'Meralco Industrial / Large Power',
    description: 'High-voltage industrial rate (~₱10.20/kWh)',
    ratePerKwh: 10.20,
  },
  provincial_du: {
    id: 'provincial_du',
    name: 'Provincial Electric Co-op (Average)',
    description: 'Regional distribution utility rate (~₱12.80/kWh)',
    ratePerKwh: 12.80,
  },
  custom: {
    id: 'custom',
    name: 'Custom Utility Tariff Rate',
    description: 'User-specified electricity rate',
    ratePerKwh: 11.50,
  },
};

export const CHARGER_HARDWARE_SPECS = {
  ac: {
    name: 'AC Level 2 Dual-Port',
    powerKw: 11, // kW per port
    defaultCapex: 95000, // PHP
    defaultInstall: 30000, // PHP
    defaultDriverPrice: 20.0, // PHP/kWh
  },
  dc: {
    name: 'DC Fast Charger',
    powerKw: 50, // kW per port
    defaultCapex: 980000, // PHP
    defaultInstall: 150000, // PHP
    defaultDriverPrice: 28.0, // PHP/kWh
  },
  dcUltra: {
    name: 'DC Ultra-Fast Charger',
    powerKw: 120, // kW per port
    defaultCapex: 2400000, // PHP
    defaultInstall: 350000, // PHP
    defaultDriverPrice: 32.0, // PHP/kWh
  },
};

// Default initial state for the wizard
export const INITIAL_SITE_PROFILE: SiteProfile = {
  locationType: 'mall',
  dailyTraffic: LOCATION_PRESETS.mall.defaultTraffic,
  dwellTimeMinutes: LOCATION_PRESETS.mall.defaultDwellTime,
  evAdoptionRatePercent: LOCATION_PRESETS.mall.defaultEvAdoption,
  availableGridKw: LOCATION_PRESETS.mall.defaultGridKw,
  utilityRateClass: 'meralco_commercial',
};

export const INITIAL_CHARGER_SELECTION: ChargerSelection = {
  acLevel2Ports: LOCATION_PRESETS.mall.recommendedMix.acPorts,
  acPowerKw: CHARGER_HARDWARE_SPECS.ac.powerKw,
  acCapexPerPort: CHARGER_HARDWARE_SPECS.ac.defaultCapex,

  dcFastPorts: LOCATION_PRESETS.mall.recommendedMix.dcPorts,
  dcPowerKw: CHARGER_HARDWARE_SPECS.dc.powerKw,
  dcCapexPerPort: CHARGER_HARDWARE_SPECS.dc.defaultCapex,

  dcUltraFastPorts: LOCATION_PRESETS.mall.recommendedMix.dcUltraPorts,
  dcUltraPowerKw: CHARGER_HARDWARE_SPECS.dcUltra.powerKw,
  dcUltraCapexPerPort: CHARGER_HARDWARE_SPECS.dcUltra.defaultCapex,

  installationCostPerPort: 60000, // average installation per port
};

/** Round to 2 decimal places for PHP/kWh rates. */
export function roundPhpPerKwh(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * When the utility (DU) tariff changes, pass the same delta through to
 * driver retail prices so energy margins stay commercially consistent.
 * Without this, a high custom tariff (e.g. ₱28) against default retail
 * (AC ₱20 / DC ₱28) produces negative gross margin and false-negative ROI.
 */
export function applyUtilityCostChange(
  financials: FinancialAssumptions,
  newUtilityCostPerKwh: number
): FinancialAssumptions {
  const nextCost = Math.max(0, roundPhpPerKwh(newUtilityCostPerKwh));
  const delta = nextCost - financials.electricityCostPerKwh;

  if (delta === 0) {
    return { ...financials, electricityCostPerKwh: nextCost };
  }

  return {
    ...financials,
    electricityCostPerKwh: nextCost,
    driverPriceAcPerKwh: roundPhpPerKwh(financials.driverPriceAcPerKwh + delta),
    driverPriceDcPerKwh: roundPhpPerKwh(financials.driverPriceDcPerKwh + delta),
    driverPriceDcUltraPerKwh: roundPhpPerKwh(financials.driverPriceDcUltraPerKwh + delta),
  };
}

export const INITIAL_FINANCIAL_ASSUMPTIONS: FinancialAssumptions = {
  electricityCostPerKwh: TARIFF_PRESETS.meralco_commercial.ratePerKwh,
  driverPriceAcPerKwh: CHARGER_HARDWARE_SPECS.ac.defaultDriverPrice,
  driverPriceDcPerKwh: CHARGER_HARDWARE_SPECS.dc.defaultDriverPrice,
  driverPriceDcUltraPerKwh: CHARGER_HARDWARE_SPECS.dcUltra.defaultDriverPrice,

  maintenancePercentAnnual: 2.5, // 2.5% of hardware CAPEX
  networkSoftwareFeeMonthlyPerPort: 1200, // PHP/month/port
  insuranceAnnualPercent: 1.0, // 1% of hardware CAPEX
  landRentMonthly: 15000, // PHP/month

  financingType: 'cash',
  downPaymentPercent: 30,
  loanInterestRateAnnual: 9.5,
  loanTermYears: 5,
  operatorProfitSharePercent: 40,

  utilizationRamp: {
    month1to6: 18,   // 18% equivalent daily operating load
    month7to12: 28,  // 28%
    year2: 42,       // 42%
    year3: 58,       // 58%
    year4to5: 70,    // 70%
  },
};
