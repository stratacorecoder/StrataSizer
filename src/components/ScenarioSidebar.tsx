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
  const max = Math.max(tariff, 1);
  const toH = (v: number) => `${Math.max((Math.abs(v) / max) * 100, 4)}%`;

  return (
    <div
      className="flex items-end justify-between gap-2 h-36 px-1"
      role="img"
      aria-label={`Energy economics: tariff ${tariff.toFixed(2)}, electricity −${elec.toFixed(2)}, variable OPEX −${opex.toFixed(2)}, contribution ${contrib.toFixed(2)} P/kWh`}
    >
      <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
        <span className="text-[12px] font-mono text-ink-soft">{tariff.toFixed(2)}</span>
        <div
          className="w-full max-w-12 rounded-t-md bg-white/25"
          style={{ height: toH(tariff) }}
        />
        <span className="text-[11px] text-ink-soft text-center leading-tight">Drivers<br />pay</span>
      </div>
      <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
        <span className="text-[12px] font-mono text-danger">−{elec.toFixed(2)}</span>
        <div
          className="w-full max-w-12 rounded-t-md bg-danger/80"
          style={{ height: toH(elec) }}
        />
        <span className="text-[11px] text-ink-soft text-center leading-tight">Power<br />cost</span>
      </div>
      <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
        <span className="text-[12px] font-mono text-sea">−{opex.toFixed(2)}</span>
        <div
          className="w-full max-w-12 rounded-t-md bg-sea/80"
          style={{ height: toH(opex) }}
        />
        <span className="text-[11px] text-ink-soft text-center leading-tight">Other<br />fees</span>
      </div>
      <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
        <span className="text-[12px] font-mono text-success">{contrib.toFixed(2)}</span>
        <div
          className="w-full max-w-12 rounded-t-md bg-success/80"
          style={{ height: toH(contrib) }}
        />
        <span className="text-[11px] text-ink-soft text-center leading-tight">You<br />keep</span>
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
