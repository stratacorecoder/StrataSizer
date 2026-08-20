import { describe, expect, it } from 'vitest';
import { calculateEngineering } from './engineeringCalc';
import { createInitialEngineeringProject } from '../constants/engineeringDefaults';
import {
  ENGINEERING_SITE_TEMPLATES,
  applyEngineeringSiteTemplate,
} from '../constants/engineeringSiteTemplates';

describe('engineeringSiteTemplates', () => {
  it('manual matches the current blank starter supply and chargers', () => {
    const fresh = createInitialEngineeringProject();
    const manual = applyEngineeringSiteTemplate('manual');
    expect(manual.supply).toEqual(fresh.supply);
    expect(manual.strategy.manualDay).toEqual(fresh.strategy.manualDay);
    expect(manual.loadProfiles.map((p) => p.existingLoad)).toEqual(
      fresh.loadProfiles.map((p) => p.existingLoad)
    );
    expect(manual.meta.starterTemplateId).toBe('manual');
  });

  it.each(ENGINEERING_SITE_TEMPLATES)(
    '$id hydrates a complete feasible recommended option',
    (tpl) => {
      const project = applyEngineeringSiteTemplate(tpl.id);
      const results = calculateEngineering(project);

      expect(results.incomplete).toBe(false);
      expect(project.meta.starterTemplateId).toBe(tpl.id);
      expect(project.supply.serviceCapacityValue).toBe(tpl.serviceCapacityKva);
      expect(project.strategy.manualDay).toEqual(tpl.chargers);

      const selected = results.selected;
      expect(selected).toBeTruthy();
      expect(selected!.utilizationPct).toBeLessThanOrEqual(project.supply.maxUtilizationPct);

      const infeasible = results.warnings.filter((w) => w.severity === 'infeasible');
      expect(infeasible).toHaveLength(0);

      const coincident = selected!.coincidentDemandKva;
      const dayAvail = results.dayCapacity?.availableEvKva ?? 0;
      expect(dayAvail).toBeGreaterThanOrEqual(coincident);
    }
  );
});
