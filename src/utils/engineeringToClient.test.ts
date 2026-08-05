import { describe, expect, it } from 'vitest';
import { createInitialEngineeringProject } from '../constants/engineeringDefaults';
import { calculateEngineering } from './engineeringCalc';
import { calculateClientEstimator } from './clientEstimator';
import { engineeringToClientInputs } from './engineeringToClient';

describe('engineering payback bridge', () => {
  it('runs Business Case payback on the engineering charger mix', () => {
    const project = createInitialEngineeringProject();
    const eng = calculateEngineering(project);
    expect(eng.payback.hasChargers).toBe(true);
    expect(eng.payback.paybackMonths).toBeGreaterThan(0);
    expect(eng.selected).toBeTruthy();

    const infra = eng.boq
      .filter((b) => !b.excluded && !b.clientSupplied && b.category !== 'ev_chargers')
      .reduce((s, b) => s + b.quantity * (b.unitMaterialCost + b.unitLaborCost), 0);

    const clientInputs = engineeringToClientInputs(project, eng.selected!, infra);
    const client = calculateClientEstimator(clientInputs);

    const expected =
      clientInputs.site.mode === 'Standalone'
        ? client.site.standalonePaybackMonths
        : client.site.selectedModePaybackMonths;

    expect(eng.payback.paybackMonths).toBeCloseTo(expected, 5);
    expect(eng.payback.paybackYears).toBeCloseTo(expected / 12, 5);
  });
});
