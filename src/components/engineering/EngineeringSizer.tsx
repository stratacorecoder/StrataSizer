import React, { useEffect, useMemo, useState } from 'react';
import type { EngineeringProject, EngineeringStarterId } from '../../types/engineeringSizer';
import { createInitialEngineeringProject } from '../../constants/engineeringDefaults';
import { applyEngineeringSiteTemplate } from '../../constants/engineeringSiteTemplates';
import { calculateEngineering } from '../../utils/engineeringCalc';
import { EngSidebar } from './EngSidebar';
import { EngStepChargersPick } from './EngStepChargersPick';
import { EngStep1SiteSupply } from './EngStep1SiteSupply';
import { EngStep2LoadProfile } from './EngStep2LoadProfile';
import { EngStep4ElectricalScope } from './EngStep4ElectricalScope';
import { EngStep5Quotation } from './EngStep5Quotation';
import { EngStep6Summary } from './EngStep6Summary';
import { SiteTemplateModal } from './SiteTemplateModal';
import { StepMotion } from '../StepMotion';

const STORAGE_KEY = 'stratasizer-engineering-project';

function loadProject(): EngineeringProject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as EngineeringProject;
      const fresh = createInitialEngineeringProject();
      // Migrate older saved projects missing financialAssumptions
      if (!parsed.financialAssumptions) {
        parsed.financialAssumptions = fresh.financialAssumptions;
      }
      // Keep manual charger selection for older saves that used auto-fit strategies
      if (!parsed.strategy?.manualDay?.length) {
        parsed.strategy = {
          ...fresh.strategy,
          ...parsed.strategy,
          dayStrategy: 'manual',
          nightStrategy: 'manual',
          manualDay: fresh.strategy.manualDay,
          manualNight: fresh.strategy.manualNight,
        };
      }
      return { ...fresh, ...parsed, financialAssumptions: parsed.financialAssumptions };
    }
  } catch {
    /* ignore */
  }
  return createInitialEngineeringProject();
}

interface Props {
  step: number;
  maxStepReached: number;
  onStepChange: (step: number) => void;
  onResetRequest?: () => void;
  resetToken?: number;
  /** Increments when the user switches Business Case → Site Sizing. */
  starterToken?: number;
}

export const EngineeringSizer: React.FC<Props> = ({
  step,
  onStepChange,
  resetToken = 0,
  starterToken = 0,
}) => {
  const [project, setProject] = useState<EngineeringProject>(loadProject);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [showStarter, setShowStarter] = useState(false);

  const closeStarter = () => {
    setShowStarter(false);
    setProject((current) => {
      if (current.meta.starterTemplateId) return current;
      return {
        ...current,
        meta: { ...current.meta, starterTemplateId: 'manual' },
      };
    });
  };

  const applyStarter = (id: EngineeringStarterId) => {
    const next = applyEngineeringSiteTemplate(id);
    setProject(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    closeStarter();
    onStepChange(1);
  };

  const openStarter = (confirmReplace: boolean) => {
    if (confirmReplace) {
      const ok = window.confirm(
        'Apply a new starting point? Current power, loads, and charger counts will be replaced.'
      );
      if (!ok) return;
    }
    setShowStarter(true);
  };

  useEffect(() => {
    if (resetToken > 0) {
      const fresh = createInitialEngineeringProject();
      setProject(fresh);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        /* ignore */
      }
    }
  }, [resetToken]);

  useEffect(() => {
    if (starterToken > 0) setShowStarter(true);
  }, [starterToken]);

  useEffect(() => {
    setSaveState('saving');
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
        setSaveState('saved');
      } catch {
        setSaveState('saved');
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [project]);

  const results = useMemo(() => calculateEngineering(project), [project]);

  const goNext = () => onStepChange(Math.min(6, step + 1));
  const goBack = () => onStepChange(Math.max(1, step - 1));

  const duplicateProject = () => {
    setProject({
      ...structuredClone(project),
      meta: {
        ...project.meta,
        projectName: `${project.meta.projectName} (copy)`,
        revision: project.meta.revision + 1,
        status: 'draft',
        updatedAt: new Date().toISOString(),
      },
      boqOverrides: [],
    });
  };

  const newRevision = () => {
    setProject({
      ...project,
      meta: {
        ...project.meta,
        revision: project.meta.revision + 1,
        status: project.meta.status === 'issued' ? 'draft' : project.meta.status,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  return (
    <div className="space-y-4">
      {showStarter && (
        <SiteTemplateModal onApply={applyStarter} onDismiss={closeStarter} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Site Sizing
          </p>
          <p className="text-xs text-ink-soft">
            Site power → loads → chargers → quote → summary · Rev {project.meta.revision} ·{' '}
            <span className={saveState === 'saved' ? 'text-success' : 'text-warn'}>
              {saveState === 'saved' ? 'Autosaved' : 'Saving…'}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="vs-btn-ghost text-xs" onClick={duplicateProject}>
            Duplicate
          </button>
          <button type="button" className="vs-btn-ghost text-xs" onClick={newRevision}>
            New revision
          </button>
        </div>
      </div>

      <StepMotion stepKey={`eng-${step}`}>
        <div
          className={
            step === 6
              ? 'min-w-0'
              : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-10 items-start'
          }
        >
          <div className="min-w-0">
            {step === 1 && (
              <EngStep1SiteSupply
                project={project}
                onChange={setProject}
                results={results}
                onChangeStartingPoint={() => openStarter(true)}
              />
            )}
            {step === 2 && (
              <EngStep2LoadProfile
                project={project}
                onChange={setProject}
                profileCapacities={results.profileCapacities}
              />
            )}
            {step === 3 && (
              <EngStepChargersPick project={project} onChange={setProject} />
            )}
            {step === 4 && (
              <EngStep4ElectricalScope
                project={project}
                onChange={setProject}
                results={results}
              />
            )}
            {step === 5 && (
              <EngStep5Quotation
                project={project}
                onChange={setProject}
                results={results}
              />
            )}
            {step === 6 && (
              <EngStep6Summary
                project={project}
                results={results}
                onBackToStart={() => onStepChange(1)}
              />
            )}
          </div>

          {step < 6 && (
            <EngSidebar
              step={step}
              results={results}
              onPrimary={step === 5 ? () => onStepChange(6) : goNext}
              onBack={step > 1 ? goBack : undefined}
            />
          )}
        </div>
      </StepMotion>
    </div>
  );
};
