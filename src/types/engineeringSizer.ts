/** Engineering Sizer domain types — separate from the Business Case money model. */

import type { ChargerProduct } from './productCatalog';
import type { ClientSiteInputs, ClientEstimatorResults } from './clientEstimator';

export type WorkspaceId = 'client' | 'engineering';

export type SupplyType =
  | 'existing_utility'
  | 'dedicated_ev_transformer'
  | 'shared_transformer'
  | 'generator_backed'
  | 'solar_assisted'
  | 'battery_assisted'
  | 'custom';

export type PhaseConfig = 'single' | 'three';
export type CapacityUnit = 'kVA' | 'kW' | 'A';
export type LoadUnit = 'kW' | 'kVA';

export type DemandBasis = 'estimated_connected' | 'measured_demand';

export type MeasuredDemandSource =
  | 'utility_bill'
  | 'pq_meter'
  | 'manual_estimate'
  | 'load_schedule';

export type AllocationStrategy =
  | 'prioritize_dc'
  | 'max_ports'
  | 'balanced_mix'
  | 'lower_capex'
  | 'higher_revenue'
  | 'fleet_turnaround'
  | 'destination'
  | 'manual';

export type LoadManagementMode =
  | 'none'
  | 'static_cap'
  | 'dynamic_site'
  | 'tou_profile'
  | 'priority'
  | 'equal_share'
  | 'fleet_departure';

export type WarningSeverity = 'info' | 'review' | 'warning' | 'infeasible';

export type ProjectStatus =
  | 'draft'
  | 'technical_review'
  | 'commercial_review'
  | 'approved'
  | 'issued'
  | 'superseded';

export type QuoteViewRole = 'engineer' | 'estimator' | 'sales' | 'client' | 'admin';

export type BoqCategory =
  | 'ev_chargers'
  | 'distribution'
  | 'protective'
  | 'conductors'
  | 'conduits'
  | 'metering'
  | 'communications'
  | 'civil'
  | 'mechanical_protection'
  | 'installation_labor'
  | 'testing'
  | 'engineering'
  | 'software'
  | 'training'
  | 'documentation'
  | 'freight'
  | 'permits'
  | 'contingency';

export type EngineeringStarterId =
  | 'retail_mall'
  | 'workplace'
  | 'hotel_destination'
  | 'urban_public'
  | 'highway_corridor'
  | 'fleet_hub'
  | 'lgu_civic'
  | 'multifamily'
  | 'manual';

export interface ProjectMeta {
  projectName: string;
  clientName: string;
  siteName: string;
  siteLocation: string;
  preparedBy: string;
  reviewedBy: string;
  status: ProjectStatus;
  revision: number;
  notesTechnical: string;
  notesClient: string;
  createdAt: string;
  updatedAt: string;
  /** How this study was started — Philippine template id or blank manual. */
  starterTemplateId?: EngineeringStarterId;
}

export interface ElectricalSupply {
  supplyType: SupplyType;
  phases: PhaseConfig;
  frequencyHz: number;
  voltageLineToLineV: number;
  voltageLineToNeutralV: number;
  serviceCapacityValue: number;
  serviceCapacityUnit: CapacityUnit;
  mainBreakerA: number;
  powerFactor: number;
  maxUtilizationPct: number;
  designReserveKva: number;
  /** Organization default policy hint (editable) */
  utilizationPolicyNote: string;
}

export interface LoadProfile {
  id: string;
  name: string;
  isBuiltin: boolean;
  existingLoad: number;
  existingLoadUnit: LoadUnit;
  existingPowerFactor: number;
  operatingHours: number;
  coincidenceFactor: number;
  additionalNonEvLoadsKva: number;
  temporarySeasonalKva: number;
  reservedFutureKva: number;
  demandBasis: DemandBasis;
  measured?: {
    maxDemand: number;
    avgDemand: number;
    minDemand: number;
    measurementPeriod: string;
    source: MeasuredDemandSource;
  };
}

export interface AllocationStep {
  productId: string;
  maxQty: number;
}

export interface ChargerStrategy {
  dayStrategy: AllocationStrategy;
  nightStrategy: AllocationStrategy;
  dayPriority: AllocationStep[];
  nightPriority: AllocationStep[];
  manualDay: Array<{ productId: string; qty: number }>;
  manualNight: Array<{ productId: string; qty: number }>;
  coincidenceFactorEv: number;
  phaseImbalanceThresholdPct: number;
}

export interface LoadManagementProfile {
  enabled: boolean;
  mode: LoadManagementMode;
  staticLoadLimitKva: number;
  dynamicSiteLimitKva: number;
  ctMeterSource: string;
  responseMarginPct: number;
  minGuaranteedChargerKw: number;
  priorityOrder: string;
  equalSharing: boolean;
  failSafeBehavior: string;
  communicationsProtocol: string;
}

export interface ElectricalDesignInputs {
  installationDistanceM: number;
  cableInstallMethod: string;
  ambientTempC: number;
  loadedConductors: number;
  conductorMaterial: 'Cu' | 'Al';
  conductorInsulation: string;
  maxVoltageDropPct: number;
  shortCircuitKa: number;
  breakerDesignMarginPct: number;
  spareBreakerCount: number;
  panelSpareCapacityPct: number;
  groundingArrangement: string;
  indoorOutdoor: 'indoor' | 'outdoor';
  enclosureRating: string;
  trenchingDistanceM: number;
  conduitDistanceM: number;
  cableTrayDistanceM: number;
  engineeringCodeProfile: string;
}

export interface CommercialInputs {
  materialMarkup: number;
  laborMarkup: number;
  overallMargin: number;
  discountPct: number;
  contingencyPct: number;
  vatPct: number;
  mobilizationFee: number;
  shippingCost: number;
  softwareLicenseFee: number;
  annualSupportFee: number;
  maintenanceFee: number;
  paymentTerms: string;
  quotationValidityDays: number;
  projectDurationWeeks: number;
  warrantyPeriodYears: number;
  deliveryLeadTimeWeeks: number;
  viewRole: QuoteViewRole;
}

export interface BoqLineItem {
  id: string;
  category: BoqCategory;
  description: string;
  specification: string;
  quantity: number;
  /** Original calc qty before override */
  calculatedQuantity: number;
  unit: string;
  unitMaterialCost: number;
  unitLaborCost: number;
  supplier: string;
  pricingDate: string;
  markup: number;
  notes: string;
  locked: boolean;
  clientSupplied: boolean;
  excluded: boolean;
  isAlternate: boolean;
  isProvisional: boolean;
  isOverride: boolean;
}

export interface EngineeringProject {
  meta: ProjectMeta;
  supply: ElectricalSupply;
  loadProfiles: LoadProfile[];
  strategy: ChargerStrategy;
  loadManagement: LoadManagementProfile;
  electricalDesign: ElectricalDesignInputs;
  commercial: CommercialInputs;
  /** Business Case site economics — source of truth for payback / ROI months */
  financialAssumptions: ClientSiteInputs;
  customProducts: ChargerProduct[];
  boqOverrides: BoqLineItem[];
  selectedOptionId: 'recommended' | 'maximum' | 'expansion';
}

export interface FormulaTrace {
  title: string;
  lines: string[];
  resultLabel: string;
  resultValue: number;
  resultUnit: string;
}

export interface ProfileCapacityResult {
  profileId: string;
  profileName: string;
  serviceCapacityKva: number;
  maxPermittedDemandKva: number;
  adjustedExistingKva: number;
  plannedAdditionalKva: number;
  reservedKva: number;
  availableEvKva: number;
  availableEvKw: number;
  demandBasis: DemandBasis;
  traces: FormulaTrace[];
}

export interface ChargerAllocationLine {
  productId: string;
  product: ChargerProduct;
  qty: number;
  ports: number;
  inputKwEach: number;
  inputKvaEach: number;
  inputCurrentAEach: number;
  totalInputKw: number;
  totalInputKva: number;
  totalCapex: number;
  currentAssumed: boolean;
  assumptionNote?: string;
}

export interface PhaseAllocation {
  l1Chargers: number;
  l2Chargers: number;
  l3Chargers: number;
  l1CurrentA: number;
  l2CurrentA: number;
  l3CurrentA: number;
  l1Kw: number;
  l2Kw: number;
  l3Kw: number;
  imbalancePct: number;
  highestPhase: 'L1' | 'L2' | 'L3';
  remainingPerPhaseA: { l1: number; l2: number; l3: number };
}

export interface ConfigOption {
  id: 'recommended' | 'maximum' | 'expansion';
  name: string;
  description: string;
  dayLines: ChargerAllocationLine[];
  nightLines: ChargerAllocationLine[];
  dayConnectedKva: number;
  nightConnectedKva: number;
  coincidentDemandKva: number;
  controlledMaxDemandKva: number;
  ports: number;
  chargerCount: number;
  totalCapexChargers: number;
  spareCapacityKva: number;
  utilizationPct: number;
  requiresLoadManagement: boolean;
  tradeoffs: string[];
  phaseAllocation: PhaseAllocation | null;
}

export interface TechnicalWarning {
  id: string;
  severity: WarningSeverity;
  title: string;
  trigger: string;
  why: string;
  reviewValue: string;
  blocksQuotation: boolean;
}

export interface QuotationTotals {
  chargerEquipment: number;
  electricalMaterials: number;
  civilMechanical: number;
  installationLabor: number;
  engineering: number;
  softwareIntegration: number;
  testingCommissioning: number;
  freightLogistics: number;
  contingency: number;
  contractorMarkup: number;
  discount: number;
  vat: number;
  costBasis: number;
  sellingPrice: number;
  grandTotal: number;
}


/** Payback from the Business Case model applied to the engineering mix */
export interface EngineeringPayback {
  paybackMonths: number;
  paybackYears: number;
  standalonePaybackMonths: number;
  siteOperatingProfit: number;
  selectedModeOperatorProfit: number;
  totalSiteCapex: number;
  chargerCapex: number;
  recoveryTarget: number;
  operatorPaybackToTargetYears: number;
  mode: 'Standalone' | 'Shared';
  hasChargers: boolean;
  /** Full Client Estimator results for summary charts (no re-calculation needed) */
  clientResults: ClientEstimatorResults | null;
}

export interface EngineeringResults {
  serviceCapacityKva: number;
  serviceCapacityKw: number;
  serviceCapacityFromAmps: boolean;
  conversionTraces: FormulaTrace[];
  profileCapacities: ProfileCapacityResult[];
  dayCapacity: ProfileCapacityResult | null;
  nightCapacity: ProfileCapacityResult | null;
  options: ConfigOption[];
  selected: ConfigOption | null;
  boq: BoqLineItem[];
  quotation: QuotationTotals;
  payback: EngineeringPayback;
  warnings: TechnicalWarning[];
  loadManagementNote: string;
  incomplete: boolean;
  incompleteReasons: string[];
}
