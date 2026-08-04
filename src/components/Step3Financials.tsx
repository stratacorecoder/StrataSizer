import React from 'react';
import type { ClientEstimatorInputs } from '../types/clientEstimator';
import { ArrowLeft, Calculator } from 'lucide-react';

interface Step3Props {
  inputs: ClientEstimatorInputs;
  onChange: (updated: ClientEstimatorInputs) => void;
  onCalculate: () => void;
  onBack: () => void;
}

function NumField({
  label,
  value,
  onChange,
  hint,
  step = 'any',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
  step?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 self-start w-full">
      <span className="text-xs font-bold text-ink leading-snug min-h-[1.25rem]">{label}</span>
      <span className="text-[10px] text-ink-soft leading-snug min-h-[1.25rem]">
        {hint ?? '\u00A0'}
      </span>
      <input
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="vs-input w-full font-mono shrink-0"
      />
    </label>
  );
}

export const Step3Financials: React.FC<Step3Props> = ({
  inputs,
  onChange,
  onCalculate,
  onBack,
}) => {
  const { site } = inputs;
  const patchSite = (patch: Partial<typeof site>) => {
    onChange({ ...inputs, site: { ...site, ...patch } });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <header className="vs-anim-item">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sea mb-2">Step 3 · Factors</p>
        <h2 className="vs-step-title">Availability, recovery &amp; share</h2>
        <p className="vs-step-sub">
          These multipliers and shares match Excel V3 yellow cells. Timeline length is fixed at 60 months.
        </p>
      </header>

      <section className="vs-panel vs-anim-item space-y-4">
        <h3 className="vs-section-title text-base">Realization factors</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
          <NumField
            label="Availability Factor"
            value={site.availability}
            onChange={(v) => patchSite({ availability: v })}
            step="0.01"
            hint="Uptime fraction (e.g. 0.95)"
          />
          <NumField
            label="Billing Realization Factor"
            value={site.billingRealization}
            onChange={(v) => patchSite({ billingRealization: v })}
            step="0.01"
            hint="Billed vs delivered energy"
          />
          <NumField
            label="Ramp-up Factor"
            value={site.rampUp}
            onChange={(v) => patchSite({ rampUp: v })}
            step="0.01"
            hint="Demand maturity (1 = full)"
          />
        </div>
      </section>

      <section className="vs-panel vs-anim-item space-y-4">
        <h3 className="vs-section-title text-base">Recovery &amp; operator share</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          <NumField
            label="Recovery Multiple (×)"
            value={site.recoveryMultiple}
            onChange={(v) => patchSite({ recoveryMultiple: v })}
            step="0.1"
            hint="Target = CAPEX × multiple"
          />
          <NumField
            label="Phase 1 Operator Share"
            value={site.phase1Share}
            onChange={(v) => patchSite({ phase1Share: v })}
            step="0.01"
            hint="Used until recovery target (Shared)"
          />
          <NumField
            label="Phase 2 Operator Share"
            value={site.phase2Share}
            onChange={(v) => patchSite({ phase2Share: v })}
            step="0.01"
            hint="After recovery target (Shared)"
          />
          <NumField
            label="Months in Timeline (display)"
            value={site.timelineMonthsDisplay}
            onChange={(v) => patchSite({ timelineMonthsDisplay: v })}
            hint="Display only — calc always uses 60"
          />
        </div>
        {site.mode === 'Shared' && (
          <p className="text-xs text-ink-soft leading-relaxed border-t border-line pt-3">
            Shared mode: operator receives Phase 1 share until cumulative operator cash flow reaches the
            recovery target, then Phase 2 share. Headline selected-mode payback uses Phase 1 share only
            (Excel parity); the 60-month timeline is authoritative for recovery.
          </p>
        )}
      </section>

      <div className="flex justify-between vs-anim-item">
        <button type="button" onClick={onBack} className="vs-btn-ghost">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <button type="button" onClick={onCalculate} className="vs-btn-primary">
          <Calculator className="w-4 h-4" />
          <span>Calculate Results</span>
        </button>
      </div>
    </div>
  );
};
