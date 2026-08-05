import { describe, expect, it } from 'vitest';
import {
  convertServiceToKva,
  calculateProfileCapacity,
  chargerInputCurrentA,
  balancePhases,
  calculateEngineering,
} from './engineeringCalc';
import { createInitialEngineeringProject } from '../constants/engineeringDefaults';
import { CHARGER_PRODUCT_CATALOG } from '../constants/productCatalog';
import type { ElectricalSupply, ChargerAllocationLine } from '../types/engineeringSizer';

const baseSupply = (): ElectricalSupply => ({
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
  utilizationPolicyNote: '',
});

describe('engineeringCalc', () => {
  it('converts three-phase amperes to kVA', () => {
    const supply = { ...baseSupply(), serviceCapacityUnit: 'A' as const, serviceCapacityValue: 433 };
    const { kva } = convertServiceToKva(supply);
    // √3 × 400 × 433 / 1000 ≈ 299.8
    expect(kva).toBeGreaterThan(295);
    expect(kva).toBeLessThan(305);
  });

  it('converts kW to kVA using PF', () => {
    const supply = { ...baseSupply(), serviceCapacityUnit: 'kW' as const, serviceCapacityValue: 270 };
    const { kva } = convertServiceToKva(supply);
    expect(kva).toBe(300);
  });

  it('matches example day available EV capacity', () => {
    const supply = baseSupply();
    const profile = createInitialEngineeringProject().loadProfiles[0];
    // 300 × 75% = 225; 225 − 69 − 0 − 15 = 141
    const result = calculateProfileCapacity(supply, 300, profile);
    expect(result.maxPermittedDemandKva).toBe(225);
    expect(result.adjustedExistingKva).toBe(69);
    expect(result.availableEvKva).toBe(141);
  });

  it('matches example night available EV capacity', () => {
    const supply = baseSupply();
    const profile = createInitialEngineeringProject().loadProfiles[1];
    // 225 − 10 − 0 − 15 = 200
    const result = calculateProfileCapacity(supply, 300, profile);
    expect(result.availableEvKva).toBe(200);
  });

  it('uses manufacturer input current when present', () => {
    const product = CHARGER_PRODUCT_CATALOG.find((p) => p.id === 'ac-7-1ph')!;
    const elec = chargerInputCurrentA(product, baseSupply());
    expect(elec.currentA).toBe(32);
    expect(elec.assumed).toBe(false);
  });

  it('balances single-phase chargers across phases', () => {
    const product = CHARGER_PRODUCT_CATALOG.find((p) => p.id === 'ac-7-1ph')!;
    const lines: ChargerAllocationLine[] = [
      {
        productId: product.id,
        product,
        qty: 6,
        ports: 6,
        inputKwEach: 7.4,
        inputKvaEach: 8,
        inputCurrentAEach: 32,
        totalInputKw: 44.4,
        totalInputKva: 48,
        totalCapex: 480000,
        currentAssumed: false,
      },
    ];
    const bal = balancePhases(lines, baseSupply(), 200)!;
    expect(bal.l1Chargers).toBe(2);
    expect(bal.l2Chargers).toBe(2);
    expect(bal.l3Chargers).toBe(2);
    expect(bal.imbalancePct).toBe(0);
  });

  it('produces options and quotation for default project', () => {
    const project = createInitialEngineeringProject();
    const results = calculateEngineering(project);
    expect(results.incomplete).toBe(false);
    expect(results.options).toHaveLength(3);
    expect(results.selected).toBeTruthy();
    expect(results.boq.length).toBeGreaterThan(5);
    expect(results.quotation.grandTotal).toBeGreaterThan(0);
    expect(results.dayCapacity?.availableEvKva).toBeGreaterThan(0);
  });
});
