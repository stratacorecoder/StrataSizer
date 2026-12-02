import React from 'react';
import { ArrowRight, ArrowLeft, Check } from 'lucide-react';
import type { ClientEstimatorInputs } from '../types/clientEstimator';
import { calculateClientEstimator, formatPHP } from '../utils/clientEstimator';
import { USE_CASE_PRESETS } from '../constants/clientEstimatorPresets';

interface ScenarioSidebarProps {
  step: number;
  inputs: ClientEstimatorInputs;
  onPrimary: () => void;
  onBack?: () => void;
  primaryLabel?: string;
}

function WaterfallChart({
  tariff,
  elec,
  opex,
  contrib,
}: {
  tariff: number;
  elec: number;
  opex: number;
  contrib: number;
}) {
  const items = [
    {
      label: ['Drivers', 'pay'],
      value: tariff,
      barClass: 'bg-white/25',
      textClass: 'text-ink-soft',
    },
    {
      label: ['Power', 'cost'],
      value: -elec,
      barClass: 'bg-danger/80',
      textClass: 'text-danger',
    },
    {
      label: ['Other', 'fees'],
      value: -opex,
      barClass: 'bg-sea/80',
      textClass: 'text-sea',
    },
    {
      label: ['You', 'keep'],
      value: contrib,
      barClass: contrib >= 0 ? 'bg-success/80' : 'bg-danger/80',
      textClass: contrib >= 0 ? 'text-success' : 'text-danger',
    },
  ];

  const maxPos = Math.max(...items.map((i) => Math.max(0, i.value)), 1);
  const maxNeg = Math.max(...items.map((i) => Math.max(0, -i.value)), 0);
  const totalSpan = maxPos + maxNeg || 1;
  const posZonePct = (maxPos / totalSpan) * 100;
  const negZonePct = (maxNeg / totalSpan) * 100;

  return (
    <div
      className="flex flex-col gap-2 px-1"
      role="img"
      aria-label={`Energy economics: tariff ${tariff.toFixed(2)}, electricity −${elec.toFixed(2)}, variable OPEX −${opex.toFixed(2)}, contribution ${contrib.toFixed(2)} P/kWh`}
    >
      <div className="relative h-44 flex flex-col">
        {/* Positive zone (above 0) */}
        <div
          className="flex items-end justify-between gap-2"
          style={{ height: `${posZonePct}%` }}
        >
          {items.map((item, idx) => {
            const isPos = item.value >= 0;
            const barPct = isPos ? Math.max((item.value / maxPos) * 100, item.value === 0 ? 0 : 6) : 0;
            return (
              <div key={idx} className="flex-1 h-full flex flex-col items-center justify-end gap-1">
                {isPos && (
                  <>
                    <span className={`text-[11px] sm:text-[12px] font-mono tabular-nums ${item.textClass}`}>
                      {item.value.toFixed(2)}
                    </span>
                    <div
                      className={`w-full max-w-12 rounded-t-md transition-all duration-300 ${item.barClass}`}
                      style={{ height: `${Math.min(barPct, 78)}%` }}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Zero baseline */}
        <div className="w-full border-t border-line/80 relative">
          <span className="absolute -left-1 -top-2.5 text-[10px] font-mono text-ink-soft/60 select-none">
            0
          </span>
        </div>

        {/* Negative zone (below 0) */}
        {maxNeg > 0 && (
          <div
            className="flex items-start justify-between gap-2"
            style={{ height: `${negZonePct}%` }}
          >
            {items.map((item, idx) => {
              const isNeg = item.value < 0;
              const barPct = isNeg ? Math.max((Math.abs(item.value) / maxNeg) * 100, 6) : 0;
              return (
                <div key={idx} className="flex-1 h-full flex flex-col items-center justify-start gap-1">
                  {isNeg && (
                    <>
                      <div
                        className={`w-full max-w-12 rounded-b-md transition-all duration-300 ${item.barClass}`}
                        style={{ height: `${Math.min(barPct, 74)}%` }}
                      />
                      <span className={`text-[11px] sm:text-[12px] font-mono tabular-nums ${item.textClass}`}>
                        −{Math.abs(item.value).toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category labels */}
      <div className="flex items-start justify-between gap-2 pt-1">
        {items.map((item, idx) => (
          <span
            key={idx}
            className="flex-1 text-[11px] text-ink-soft text-center leading-tight"
          >
            {item.label[0]}
            <br />
            {item.label[1]}
          </span>
        ))}
      </div>
    </div>
  );
}

function SnapMetric({ value, label }: { value: string; label: string }) {
  return (
    <div className="vs-kpi">
      <p className="vs-kpi-value truncate">{value}</p>
      <p className="vs-kpi-label">{label}</p>
    </div>
  );
}

export const ScenarioSidebar: React.FC<ScenarioSidebarProps> = ({
  step,
  inputs,
  onPrimary,
  onBack,
  primaryLabel,
}) => {
  const { site, groups } = inputs;
  const contrib =
    site.sellingTariffPerKwh - site.electricityCostPerKwh - site.variableOpexPerKwh;
  const results = step >= 2 ? calculateClientEstimator(inputs) : null;
  const totalChargers = groups.reduce((s, g) => s + (g.qty || 0), 0);
  const chargerCapex = groups.reduce((s, g) => s + (g.qty || 0) * (g.capexPerUnit || 0), 0);
  const preset = USE_CASE_PRESETS[inputs.useCase];

  const defaultLabels: Record<number, string> = {
    1: 'Next: Choose chargers',
    2: 'Next: Fine-tune forecast',
    3: 'See summary',
    4: 'Edit my site',
  };

  const label = primaryLabel ?? defaultLabels[step] ?? 'Continue';

  return (
    <aside className="vs-sidebar lg:sticky lg:top-28 h-fit no-print">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-ink leading-snug">
          {step === 4 ? 'Next steps' : 'At a glance'}
        </h3>
        <p className="text-[13px] text-ink-soft leading-snug">
          {preset.name} ·{' '}
          {site.mode === 'Shared' ? 'Shared with host' : 'You keep all profit'}
        </p>
      </div>

      {step === 1 && (
        <>
          <div className="vs-kpi-grid">
            <SnapMetric
              value={site.electricityCostPerKwh.toFixed(1)}
              label="You pay (₱/kWh)"
            />
            <SnapMetric
              value={site.sellingTariffPerKwh.toFixed(0)}
              label="Drivers pay (₱/kWh)"
            />
            <SnapMetric
              value={contrib.toFixed(1)}
              label="Your margin (₱/kWh)"
            />
            <SnapMetric
              value={formatPHP(site.fixedSiteOpex)}
              label="Fixed costs / month"
            />
          </div>

          <div className="rounded-lg border border-line bg-mist/30 p-4 space-y-3">
            <h4 className="text-sm font-semibold text-ink">Where your margin goes</h4>
            <WaterfallChart
              tariff={site.sellingTariffPerKwh}
              elec={site.electricityCostPerKwh}
              opex={site.variableOpexPerKwh}
              contrib={contrib}
            />
            <p className="text-[13px] text-ink-soft leading-snug">
              Price drivers pay, minus power cost and fees = money left per kWh.
            </p>
          </div>
        </>
      )}

      {step === 2 && (
        <div className="vs-kpi-grid">
          <SnapMetric value={String(totalChargers)} label="Chargers planned" />
          <SnapMetric
            value={String(groups.filter((g) => g.qty > 0).length)}
            label="Charger types in use"
          />
          <SnapMetric value={formatPHP(chargerCapex)} label="Charger hardware cost" />
          <SnapMetric value={formatPHP(site.sharedSiteCapex)} label="Site setup cost" />
        </div>
      )}

      {step === 3 && (
        <div className="vs-kpi-grid">
          <SnapMetric
            value={`${(site.availability * 100).toFixed(0)}%`}
            label="Uptime assumed"
          />
          <SnapMetric
            value={`${(site.billingRealization * 100).toFixed(0)}%`}
            label="Billing capture"
          />
          <SnapMetric
            value={`${(site.rampUp * 100).toFixed(0)}%`}
            label="Demand ramp-up"
          />
          <SnapMetric
            value={`${site.recoveryMultiple.toFixed(1)}×`}
            label="Recovery goal"
          />
        </div>
      )}

      {step === 4 && (
        <div className="rounded-lg border border-line bg-mist/30 p-4 space-y-3 text-[12px] text-ink-soft leading-relaxed">
          <p>
            Your headline numbers are in the chart area. Use <strong className="text-ink">Show numbers</strong>{' '}
            below the charts for tables, or export when you need a file.
          </p>
          <p>
            Recovery to target:{' '}
            <span className="font-mono text-ink">
              {results
                ? results.timelineSummary.operatorPaybackToTargetYears === 0
                  ? 'Not reached in 60 mo'
                  : `${results.timelineSummary.operatorPaybackToTargetYears.toFixed(2)} yrs`
                : '—'}
            </span>
          </p>
        </div>
      )}

      <div className="pt-1 flex flex-col gap-2.5 border-t border-line">
        {onBack && step > 1 && step < 4 && (
          <button type="button" onClick={onBack} className="vs-btn-ghost w-full text-sm">
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        )}
        <button type="button" onClick={onPrimary} className="vs-btn-primary w-full text-sm">
          {step === 4 ? (
            <>
              <span>{label}</span>
            </>
          ) : step === 3 ? (
            <>
              <Check className="w-4 h-4" />
              <span>{label}</span>
            </>
          ) : (
            <>
              <span>{label}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
