import React from 'react';
import { formatPHP } from '../../utils/clientEstimator';
import type { EngineeringResults, TechnicalWarning } from '../../types/engineeringSizer';

interface EngSidebarProps {
  step: number;
  results: EngineeringResults;
  onPrimary: () => void;
  onBack?: () => void;
  primaryLabel?: string;
}

function CapacityBar({ results }: { results: EngineeringResults }) {
  const max = results.dayCapacity?.maxPermittedDemandKva || results.serviceCapacityKva || 1;
  const existing = results.dayCapacity?.adjustedExistingKva ?? 0;
  const reserved = results.dayCapacity?.reservedKva ?? 0;
  const ev = results.selected?.controlledMaxDemandKva ?? 0;
  const remaining = Math.max(0, max - existing - reserved - ev);

  const pct = (v: number) => `${Math.max(0, (v / max) * 100)}%`;

  if (!results.dayCapacity) {
    return (
      <div
        className="h-2.5 rounded-full bg-white/5 border border-line"
        title="Complete site supply inputs"
      />
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="h-2.5 rounded-full overflow-hidden flex bg-white/5 border border-line"
        role="img"
        aria-label={`Capacity: existing ${existing}, reserved ${reserved}, EV ${ev}, remaining ${remaining} of ${max} kVA`}
      >
        <div className="bg-ink-soft/60 h-full" style={{ width: pct(existing) }} title="Existing" />
        <div className="bg-warn/70 h-full" style={{ width: pct(reserved) }} title="Reserved" />
        <div className="bg-sea h-full" style={{ width: pct(ev) }} title="EV demand" />
        <div className="bg-success/40 h-full" style={{ width: pct(remaining) }} title="Remaining" />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-ink-soft leading-snug">
        <span>Building {existing.toFixed(0)} kVA</span>
        <span>Reserved {reserved.toFixed(0)} kVA</span>
        <span>EV {ev.toFixed(0)} kVA</span>
        <span>Free {remaining.toFixed(0)} kVA</span>
      </div>
    </div>
  );
}

function Kpi({
  value,
  label,
  accent,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="vs-kpi">
      <p className={`vs-kpi-value ${accent ? 'text-sea' : ''}`}>{value}</p>
      <p className="vs-kpi-label">{label}</p>
    </div>
  );
}

function severityClass(s: TechnicalWarning['severity']): string {
  switch (s) {
    case 'infeasible':
      return 'border-danger/50 bg-danger/10 text-danger';
    case 'warning':
      return 'border-warn/40 bg-warn/10 text-warn';
    case 'review':
      return 'border-sea/40 bg-sea/10 text-sea';
    default:
      return 'border-line bg-white/5 text-ink-soft';
  }
}

export const EngSidebar: React.FC<EngSidebarProps> = ({
  step,
  results,
  onPrimary,
  onBack,
  primaryLabel,
}) => {
  const labels: Record<number, string> = {
    1: 'Next: Building loads',
    2: 'Next: Choose chargers',
    3: 'Next: Equipment list',
    4: 'Next: See quote & payback',
    5: 'See visual summary',
    6: 'Back to site power',
  };

  const worst = results.warnings.find((w) => w.severity === 'infeasible')
    ? 'Needs changes'
    : results.warnings.find((w) => w.severity === 'warning')
      ? 'Check warnings'
      : results.warnings.find((w) => w.severity === 'review')
        ? 'Review notes'
        : 'Looking good';

  return (
    <aside className="vs-sidebar lg:sticky lg:top-28 h-fit no-print vs-kpi-sidebar">
      <div className="space-y-1">
        <h3 className="text-[13px] font-semibold text-ink leading-snug">Live summary</h3>
        <p className="text-[11px] text-ink-soft leading-snug">Updates as you fill things in</p>
      </div>

      <div className="rounded-lg border border-line bg-mist/20 p-4">
        <CapacityBar results={results} />
      </div>

      <div className="vs-kpi-grid">
        <Kpi value={results.serviceCapacityKva.toFixed(0)} label="Power available (kVA)" />
        <Kpi
          value={(results.dayCapacity?.maxPermittedDemandKva ?? 0).toFixed(0)}
          label="Safe to use (kVA)"
        />
        <Kpi
          value={(results.dayCapacity?.availableEvKva ?? 0).toFixed(0)}
          label="Left for EV — day"
          accent
        />
        <Kpi
          value={(results.nightCapacity?.availableEvKva ?? 0).toFixed(0)}
          label="Left for EV — night"
          accent
        />
        <Kpi value={String(results.selected?.chargerCount ?? 0)} label="Chargers" />
        <Kpi value={String(results.selected?.ports ?? 0)} label="Charging ports" />
        <Kpi
          value={
            !results.payback.hasChargers || results.payback.paybackMonths <= 0
              ? 'N/A'
              : results.payback.paybackMonths.toFixed(1)
          }
          label="Months to recover"
          accent
        />
        <Kpi
          value={
            !results.payback.hasChargers || results.payback.paybackYears <= 0
              ? 'N/A'
              : results.payback.paybackYears.toFixed(1)
          }
          label="Years to recover"
        />
        <div className="vs-kpi col-span-2">
          <p className="vs-kpi-value !text-[15px] text-sea">
            {results.incomplete ? '—' : formatPHP(results.quotation.grandTotal)}
          </p>
          <p className="vs-kpi-label">Estimated project quote</p>
        </div>
      </div>

      <div
        className={`rounded-xl border px-3.5 py-2.5 text-[12px] leading-snug ${severityClass(
          results.warnings.find((w) => w.severity === 'infeasible')
            ? 'infeasible'
            : results.warnings.find((w) => w.severity === 'warning')
              ? 'warning'
              : results.warnings.find((w) => w.severity === 'review')
                ? 'review'
                : 'info'
        )}`}
      >
        Status: {worst} · {results.warnings.length} notice
        {results.warnings.length === 1 ? '' : 's'}
      </div>

      <div className="pt-1 flex flex-col gap-2.5 border-t border-line">
        {onBack && (
          <button type="button" onClick={onBack} className="vs-btn-ghost w-full text-sm">
            Back
          </button>
        )}
        <button type="button" onClick={onPrimary} className="vs-btn-primary w-full text-sm">
          {primaryLabel ?? labels[step] ?? 'Continue'}
        </button>
      </div>
    </aside>
  );
};
