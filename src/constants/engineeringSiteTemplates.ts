/**
 * Philippine Site Sizing templates (archetypes, not branded site copies).
 *
 * Sources (public):
 * - ADB 58092-001 ESCA (Oct 2024): AMHI EVCS mix — AC 7/22 kW, DC 60/120 kW;
 *   Ayala Malls Manila Bay 3×22 kW AC + 1×120 kW DC; Triangle Gardens T2 7×22 kW AC;
 *   SEDA Hotel BGC 1×22 kW AC, 400 V, 60 Hz, IP54.
 * - ACMobility NCR tariffs (DOE-approved Dec 2024): ₱28.50/kWh AC, ₱35/kWh DC.
 * - Ken Research (2026): mall / CBD / corridor / fleet use-case clustering; Metro Manila ~4 ports/site.
 * - Megaworld (2025): ≥5% of new-condo parking EV-ready.
 * - Shell PH corridor DC typically 60–180 kW.
 * Service sizes: common PH commercial 3φ ratings (225 / 300 / 500 / 750 kVA, 400Y/230 V).
 */

import type {
  EngineeringProject,
  EngineeringStarterId,
  SupplyType,
} from '../types/engineeringSizer';
import type { SiteUseCase } from '../types/clientEstimator';
import { CLIENT_ESTIMATOR_DEFAULTS } from './clientEstimatorPresets';
import { createInitialEngineeringProject } from './engineeringDefaults';

export type EngineeringSiteTemplateId = Exclude<EngineeringStarterId, 'manual'>;

export interface TemplateChargerLine {
  productId: string;
  qty: number;
}

export interface EngineeringSiteTemplate {
  id: EngineeringSiteTemplateId;
  name: string;
  description: string;
  sourceNote: string;
  useCase: SiteUseCase;
  locationHint: string;
  indoorOutdoor: 'indoor' | 'outdoor';
  supplyType: SupplyType;
  serviceCapacityKva: number;
  dayExistingKva: number;
  nightExistingKva: number;
  chargers: TemplateChargerLine[];
  /** Overlay on the matching Business Case use-case sell rate when set. */
  sellingTariffPerKwh?: number;
}

const SQRT3 = Math.sqrt(3);
const LL_V = 400;

function mainBreakerAForKva(kva: number): number {
  const amps = (kva * 1000) / (SQRT3 * LL_V);
  const sizes = [100, 125, 160, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1600];
  return sizes.find((s) => s >= amps) ?? Math.ceil(amps);
}

export const ENGINEERING_SITE_TEMPLATES: EngineeringSiteTemplate[] = [
  {
    id: 'retail_mall',
    name: 'Metro mall',
    description: 'Shoppers dwell and mix AC destination charging with one DC fast bay.',
    sourceNote:
      'Based on published AMHI mall hubs (3× 22 kW AC + 1× 120 kW DC) and DOE-approved public DC tariffs — edit after applying.',
    useCase: 'retail_mall',
    locationHint: 'Metro Manila / major city mall',
    indoorOutdoor: 'outdoor',
    supplyType: 'dedicated_ev_transformer',
    serviceCapacityKva: 750,
    dayExistingKva: 50,
    nightExistingKva: 20,
    chargers: [
      { productId: 'ac-22-3ph', qty: 3 },
      { productId: 'dc-120', qty: 1 },
    ],
    sellingTariffPerKwh: 35,
  },
  {
    id: 'workplace',
    name: 'CBD office',
    description: 'Weekday employee charging on a three-phase office service.',
    sourceNote:
      'Based on published CBD office hubs (multi-port 22 kW AC) and ACMobility AC public tariff — edit after applying.',
    useCase: 'workplace',
    locationHint: 'Makati / BGC / Cebu CBD',
    indoorOutdoor: 'indoor',
    supplyType: 'existing_utility',
    serviceCapacityKva: 500,
    dayExistingKva: 90,
    nightExistingKva: 25,
    chargers: [{ productId: 'ac-22-3ph', qty: 6 }],
    sellingTariffPerKwh: 28.5,
  },
  {
    id: 'hotel_destination',
    name: 'Hotel / destination',
    description: 'Guest overnight and stay charging on a modest three-phase tap.',
    sourceNote:
      'Based on published hotel AC 22 kW, 400 V / 60 Hz / IP54 installations — scaled to a 2-port starting hub.',
    useCase: 'hotel_destination',
    locationHint: 'BGC / destination hotel',
    indoorOutdoor: 'outdoor',
    supplyType: 'existing_utility',
    serviceCapacityKva: 225,
    dayExistingKva: 55,
    nightExistingKva: 30,
    chargers: [{ productId: 'ac-22-3ph', qty: 2 }],
    sellingTariffPerKwh: 28.5,
  },
  {
    id: 'multifamily',
    name: 'Condo / multifamily',
    description: 'Overnight AC charging for residents on assigned basement slots.',
    sourceNote:
      'Based on PH new-condo EV-ready parking practice (overnight 7 kW AC) — edit after applying.',
    useCase: 'multifamily',
    locationHint: 'Metro Manila condominium',
    indoorOutdoor: 'indoor',
    supplyType: 'existing_utility',
    serviceCapacityKva: 225,
    dayExistingKva: 35,
    nightExistingKva: 50,
    chargers: [{ productId: 'ac-7-1ph', qty: 6 }],
  },
  {
    id: 'urban_public',
    name: 'Urban parking hub',
    description: 'Public carpark mix of AC dwell ports and one DC 60 kW unit.',
    sourceNote:
      'Based on Metro Manila port density (~4 ports/site) and AMHI 22 kW AC + 60 kW DC inventory — edit after applying.',
    useCase: 'urban_public',
    locationHint: 'Makati / urban carpark',
    indoorOutdoor: 'outdoor',
    supplyType: 'existing_utility',
    serviceCapacityKva: 300,
    dayExistingKva: 25,
    nightExistingKva: 20,
    chargers: [
      { productId: 'ac-22-3ph', qty: 2 },
      { productId: 'dc-60', qty: 1 },
    ],
    sellingTariffPerKwh: 35,
  },
  {
    id: 'highway_corridor',
    name: 'Highway / fuel hub',
    description: 'Short-dwell DC along an expressway or fuel-station corridor.',
    sourceNote:
      'Based on PH corridor DC rollouts in the 60–180 kW class — edit after applying.',
    useCase: 'highway_corridor',
    locationHint: 'NLEX / SLEX / fuel corridor',
    indoorOutdoor: 'outdoor',
    supplyType: 'dedicated_ev_transformer',
    serviceCapacityKva: 750,
    dayExistingKva: 40,
    nightExistingKva: 15,
    chargers: [
      { productId: 'dc-60', qty: 2 },
      { productId: 'dc-120', qty: 1 },
    ],
    sellingTariffPerKwh: 35,
  },
  {
    id: 'fleet_hub',
    name: 'Fleet depot',
    description: 'Overnight depot turnaround on DC 60 kW posts.',
    sourceNote:
      'Based on PH fleet / depot DC 60 kW SKUs and night-heavy depot load — edit after applying.',
    useCase: 'fleet_hub',
    locationHint: 'Metro Manila / industrial depot',
    indoorOutdoor: 'outdoor',
    supplyType: 'dedicated_ev_transformer',
    serviceCapacityKva: 750,
    dayExistingKva: 70,
    nightExistingKva: 90,
    chargers: [{ productId: 'dc-60', qty: 4 }],
  },
  {
    id: 'lgu_civic',
    name: 'LGU civic',
    description: 'Small public AC footprint at a hall, plaza, or civic lot.',
    sourceNote:
      'Based on smaller PH public AC sites versus mall/CBD hubs — edit after applying.',
    useCase: 'lgu_civic',
    locationHint: 'City hall / civic plaza',
    indoorOutdoor: 'outdoor',
    supplyType: 'existing_utility',
    serviceCapacityKva: 225,
    dayExistingKva: 45,
    nightExistingKva: 15,
    chargers: [
      { productId: 'ac-7-1ph', qty: 4 },
      { productId: 'ac-22-3ph', qty: 1 },
    ],
  },
];

export const ENGINEERING_SITE_TEMPLATE_BY_ID: Record<
  EngineeringSiteTemplateId,
  EngineeringSiteTemplate
> = Object.fromEntries(ENGINEERING_SITE_TEMPLATES.map((t) => [t.id, t])) as Record<
  EngineeringSiteTemplateId,
  EngineeringSiteTemplate
>;

export function getEngineeringSiteTemplate(
  id: EngineeringStarterId | undefined
): EngineeringSiteTemplate | undefined {
  if (!id || id === 'manual') return undefined;
  return ENGINEERING_SITE_TEMPLATE_BY_ID[id];
}

function patchLoad(
  project: EngineeringProject,
  id: 'day' | 'night',
  existingLoad: number
): void {
  const profile = project.loadProfiles.find((p) => p.id === id);
  if (profile) profile.existingLoad = existingLoad;
}

export function applyEngineeringSiteTemplate(
  id: EngineeringStarterId
): EngineeringProject {
  const project = createInitialEngineeringProject();
  project.meta.starterTemplateId = id;

  if (id === 'manual') {
    project.meta.projectName = 'New EV Site — Engineering Study';
    project.meta.notesTechnical = '';
    return project;
  }

  const tpl = ENGINEERING_SITE_TEMPLATE_BY_ID[id];
  const kva = tpl.serviceCapacityKva;
  const breaker = mainBreakerAForKva(kva);
  const finance = structuredClone(CLIENT_ESTIMATOR_DEFAULTS[tpl.useCase].site);
  if (tpl.sellingTariffPerKwh != null) {
    finance.sellingTariffPerKwh = tpl.sellingTariffPerKwh;
  }

  project.meta.projectName = `${tpl.name} — engineering study`;
  project.meta.siteName = tpl.name;
  project.meta.siteLocation = tpl.locationHint;
  project.meta.notesTechnical = tpl.sourceNote;

  project.supply = {
    ...project.supply,
    supplyType: tpl.supplyType,
    phases: 'three',
    frequencyHz: 60,
    voltageLineToLineV: LL_V,
    voltageLineToNeutralV: 230,
    serviceCapacityValue: kva,
    serviceCapacityUnit: 'kVA',
    mainBreakerA: breaker,
    powerFactor: 0.9,
    maxUtilizationPct: 75,
    designReserveKva: 15,
  };

  patchLoad(project, 'day', tpl.dayExistingKva);
  patchLoad(project, 'night', tpl.nightExistingKva);

  project.strategy = {
    ...project.strategy,
    dayStrategy: 'manual',
    nightStrategy: 'manual',
    manualDay: tpl.chargers.map((c) => ({ ...c })),
    manualNight: tpl.chargers.map((c) => ({ ...c })),
  };

  project.electricalDesign = {
    ...project.electricalDesign,
    indoorOutdoor: tpl.indoorOutdoor,
    enclosureRating: tpl.indoorOutdoor === 'outdoor' ? 'IP54' : 'IP44',
  };

  project.financialAssumptions = finance;
  return project;
}
