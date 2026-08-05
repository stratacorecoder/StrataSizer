/** Shared charger product catalog — single source of truth for Client Estimator CAPEX and Engineering Sizer. */

export type ChargerClassification = 'AC' | 'DC';
export type PhaseRequirement = 'single' | 'three' | 'either';

export interface ChargerProduct {
  id: string;
  manufacturer: string;
  model: string;
  classification: ChargerClassification;
  /** Rated DC output (DC) or AC output (AC), kW */
  outputKw: number;
  /** Maximum AC input power, kW (may exceed DC output / efficiency) */
  inputKw: number;
  connectors: number;
  connectorType: string;
  phase: PhaseRequirement;
  voltageMinV: number;
  voltageMaxV: number;
  /** Manufacturer max input current at nominal voltage; null = estimate */
  maxInputCurrentA: number | null;
  inputPowerFactor: number;
  conversionEfficiency: number;
  standbyW: number;
  loadManagementCompatible: boolean;
  ocppCompatible: boolean;
  /** Hardware unit cost (PHP) — shared with Client Estimator CAPEX defaults */
  unitCostPhp: number;
  /** Typical install accessories allowance (PHP) */
  installAccessoriesPhp: number;
  warrantyYears: number;
  leadTimeWeeks: number;
  /** Maps to Client Estimator group templates where applicable */
  clientEstimatorKey?: 'ac7' | 'ac22' | 'dc30' | 'dc60' | 'dc120';
  notes?: string;
  isCustom?: boolean;
}

export interface PricingAssumptions {
  laborRatePhpPerHour: number;
  defaultMaterialMarkup: number;
  defaultLaborMarkup: number;
  defaultContingencyPct: number;
  defaultVatPct: number;
  currency: 'PHP';
  pricingDate: string;
}
