/**
 * Shared product catalog seeded from Business Case charger templates
 * (clientEstimatorPresets.ts CAPEX / kW / PF) plus engineering input characteristics.
 */

import type { ChargerProduct, PricingAssumptions } from '../types/productCatalog';

/** Master catalog — do not duplicate in Client Estimator; import from here when extending. */
export const CHARGER_PRODUCT_CATALOG: ChargerProduct[] = [
  {
    id: 'ac-7-1ph',
    manufacturer: 'StrataCore',
    model: 'SC-AC7',
    classification: 'AC',
    outputKw: 7,
    inputKw: 7.4,
    connectors: 1,
    connectorType: 'Type 2',
    phase: 'single',
    voltageMinV: 220,
    voltageMaxV: 240,
    maxInputCurrentA: 32,
    inputPowerFactor: 0.75,
    conversionEfficiency: 0.95,
    standbyW: 15,
    loadManagementCompatible: true,
    ocppCompatible: true,
    unitCostPhp: 80000,
    installAccessoriesPhp: 15000,
    warrantyYears: 2,
    leadTimeWeeks: 4,
    clientEstimatorKey: 'ac7',
    notes: 'Aligned with Client Estimator AC 7 kW template (CAPEX ₱80,000, PF 0.75).',
  },
  {
    id: 'ac-22-3ph',
    manufacturer: 'StrataCore',
    model: 'SC-AC22',
    classification: 'AC',
    outputKw: 22,
    inputKw: 23.2,
    connectors: 1,
    connectorType: 'Type 2',
    phase: 'three',
    voltageMinV: 380,
    voltageMaxV: 415,
    maxInputCurrentA: 32,
    inputPowerFactor: 0.75,
    conversionEfficiency: 0.96,
    standbyW: 25,
    loadManagementCompatible: true,
    ocppCompatible: true,
    unitCostPhp: 180000,
    installAccessoriesPhp: 25000,
    warrantyYears: 2,
    leadTimeWeeks: 5,
    clientEstimatorKey: 'ac22',
    notes: 'Aligned with Client Estimator AC 22 kW template (CAPEX ₱180,000, PF 0.75).',
  },
  {
    id: 'dc-30',
    manufacturer: 'StrataCore',
    model: 'SC-DC30',
    classification: 'DC',
    outputKw: 30,
    inputKw: 33.5,
    connectors: 1,
    connectorType: 'CCS2',
    phase: 'three',
    voltageMinV: 380,
    voltageMaxV: 415,
    maxInputCurrentA: 55,
    inputPowerFactor: 0.9,
    conversionEfficiency: 0.94,
    standbyW: 80,
    loadManagementCompatible: true,
    ocppCompatible: true,
    unitCostPhp: 1200000,
    installAccessoriesPhp: 80000,
    warrantyYears: 3,
    leadTimeWeeks: 8,
    clientEstimatorKey: 'dc30',
    notes: 'Aligned with Retail Mall / Workplace DC 30 kW CAPEX variants (default ₱1,200,000).',
  },
  {
    id: 'dc-60',
    manufacturer: 'StrataCore',
    model: 'SC-DC60',
    classification: 'DC',
    outputKw: 60,
    inputKw: 66,
    connectors: 2,
    connectorType: 'CCS2 Dual',
    phase: 'three',
    voltageMinV: 380,
    voltageMaxV: 415,
    maxInputCurrentA: 110,
    inputPowerFactor: 0.7,
    conversionEfficiency: 0.93,
    standbyW: 120,
    loadManagementCompatible: true,
    ocppCompatible: true,
    unitCostPhp: 1200000,
    installAccessoriesPhp: 120000,
    warrantyYears: 3,
    leadTimeWeeks: 10,
    clientEstimatorKey: 'dc60',
    notes: 'Aligned with Client Estimator DC 60 kW template (CAPEX ₱1,200,000, PF 0.70).',
  },
  {
    id: 'dc-120',
    manufacturer: 'StrataCore',
    model: 'SC-DC120',
    classification: 'DC',
    outputKw: 120,
    inputKw: 132,
    connectors: 2,
    connectorType: 'CCS2 Dual',
    phase: 'three',
    voltageMinV: 380,
    voltageMaxV: 415,
    maxInputCurrentA: 210,
    inputPowerFactor: 0.65,
    conversionEfficiency: 0.93,
    standbyW: 180,
    loadManagementCompatible: true,
    ocppCompatible: true,
    unitCostPhp: 2500000,
    installAccessoriesPhp: 200000,
    warrantyYears: 3,
    leadTimeWeeks: 12,
    clientEstimatorKey: 'dc120',
    notes: 'Aligned with Client Estimator DC 120 kW template (CAPEX ₱2,500,000, PF 0.65).',
  },
];

export const DEFAULT_PRICING_ASSUMPTIONS: PricingAssumptions = {
  laborRatePhpPerHour: 850,
  defaultMaterialMarkup: 0.18,
  defaultLaborMarkup: 0.25,
  defaultContingencyPct: 0.08,
  defaultVatPct: 0.12,
  currency: 'PHP',
  pricingDate: new Date().toISOString().slice(0, 10),
};

export function getProductById(
  id: string,
  customProducts: ChargerProduct[] = []
): ChargerProduct | undefined {
  return [...CHARGER_PRODUCT_CATALOG, ...customProducts].find((p) => p.id === id);
}

export function catalogToClientGroupDefaults(productId: string): {
  type: 'AC' | 'DC';
  ratedKw: number;
  powerFactor: number;
  capexPerUnit: number;
} | null {
  const p = getProductById(productId);
  if (!p) return null;
  return {
    type: p.classification,
    ratedKw: p.outputKw,
    powerFactor: p.inputPowerFactor,
    capexPerUnit: p.unitCostPhp,
  };
}
