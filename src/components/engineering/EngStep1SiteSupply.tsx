import React from 'react';
import type {
  EngineeringProject,
  SupplyType,
  PhaseConfig,
  CapacityUnit,
  EngineeringResults,
} from '../../types/engineeringSizer';
import { SUPPLY_TYPE_LABELS } from '../../constants/engineeringDefaults';
import { getEngineeringSiteTemplate } from '../../constants/engineeringSiteTemplates';
import { HelpTip, PlainExplain, FieldLabel } from '../ui/HelpTip';

interface Props {
  project: EngineeringProject;
  onChange: (p: EngineeringProject) => void;
  results: EngineeringResults;
  onChangeStartingPoint?: () => void;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="vs-label !mb-0">{label}</span>
      {hint ? <span className="block text-[11px] text-ink-soft leading-snug -mt-0.5 mb-1">{hint}</span> : null}
      {children}
    </label>
  );
}

export const EngStep1SiteSupply: React.FC<Props> = ({
  project,
  onChange,
  results,
  onChangeStartingPoint,
}) => {
  const { meta, supply } = project;
  const patchMeta = (patch: Partial<typeof meta>) =>
    onChange({ ...project, meta: { ...meta, ...patch, updatedAt: new Date().toISOString() } });
  const patchSupply = (patch: Partial<typeof supply>) =>
    onChange({
      ...project,
      supply: { ...supply, ...patch },
      meta: { ...meta, updatedAt: new Date().toISOString() },
    });

  const nameplate = results.serviceCapacityKva;
  const safeToUse = results.dayCapacity?.maxPermittedDemandKva ?? nameplate * (supply.maxUtilizationPct / 100);
  const reserved = supply.designReserveKva;
  const leftoverHint = Math.max(0, safeToUse - reserved);

  return (
    <div className="vs-step-body">
      <header className="space-y-2">
        <p className="vs-section-kicker">Step 1 of 6 — Power supply</p>
        <h2 className="vs-step-title">How much power does the site have?</h2>
        <p className="vs-step-sub">
          Enter the one number from the transformer or utility nameplate. We’ll handle the rest.
        </p>
        {onChangeStartingPoint ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[12px]">
            <span className="text-ink-soft">
              Starting from:{' '}
              <span className="font-semibold text-ink">
                {getEngineeringSiteTemplate(project.meta.starterTemplateId)?.name ??
                  (project.meta.starterTemplateId === 'manual' ? 'Blank site' : 'Custom')}
              </span>
            </span>
            <button
              type="button"
              className="vs-btn-ghost !px-3 !py-2 text-xs min-h-11"
              onClick={onChangeStartingPoint}
            >
              Change starting point
            </button>
          </div>
        ) : null}
      </header>

      {/* —— Primary: the only thing that must be filled —— */}
      <section className="vs-step-section space-y-5">
        <div className="space-y-1">
          <h3 className="vs-section-title">Site capacity</h3>
          <p className="text-[12px] text-ink-soft leading-relaxed">
            Look at the main breaker / transformer plate, or ask the site electrician.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-end">
          <label className="vs-field-stack">
            <FieldLabel
              label="Service size"
              hint="Pick the unit you know — kVA, kW, or Amps."
            />
            <div className="flex gap-2">
              <input
                type="number"
                className="vs-input font-mono tabular-nums flex-1 !text-base !font-semibold"
                value={supply.serviceCapacityValue}
                onChange={(e) => patchSupply({ serviceCapacityValue: Number(e.target.value) })}
                aria-label="Service size value"
              />
              <select
                className="vs-select !w-[5.5rem]"
                value={supply.serviceCapacityUnit}
                onChange={(e) =>
                  patchSupply({ serviceCapacityUnit: e.target.value as CapacityUnit })
                }
                aria-label="Service size unit"
              >
                <option value="kVA">kVA</option>
                <option value="kW">kW</option>
                <option value="A">Amps</option>
              </select>
            </div>
          </label>

          <label className="vs-field-stack sm:min-w-[9.5rem]">
            <FieldLabel label="Phases" hint="Single or three-phase" />
            <div
              className="vs-segment vs-segment-field"
              role="group"
              aria-label="Phase configuration"
            >
              {(['single', 'three'] as PhaseConfig[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`vs-segment-btn ${supply.phases === p ? 'vs-segment-btn-active' : ''}`}
                  onClick={() => patchSupply({ phases: p })}
                >
                  {p === 'single' ? '1φ' : '3φ'}
                </button>
              ))}
            </div>
          </label>
        </div>

        {/* Instant feedback — answers “so what?” */}
        <div className="rounded-xl border border-sea/30 bg-sea/5 px-4 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Nameplate
            </p>
            <p className="font-mono text-[15px] font-bold text-ink tabular-nums mt-0.5">
              {nameplate.toFixed(0)} <span className="text-[12px] font-medium text-ink-soft">kVA</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Safe to use ({supply.maxUtilizationPct}%)
            </p>
            <p className="font-mono text-[15px] font-bold text-sea tabular-nums mt-0.5">
              {safeToUse.toFixed(0)} <span className="text-[12px] font-medium text-ink-soft">kVA</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
              After reserve
            </p>
            <p className="font-mono text-[15px] font-bold text-ink tabular-nums mt-0.5">
              {leftoverHint.toFixed(0)} <span className="text-[12px] font-medium text-ink-soft">kVA</span>
            </p>
          </div>
        </div>

        <HelpTip>
          We cap planning at <strong className="text-ink">{supply.maxUtilizationPct}%</strong> of
          nameplate and hold <strong className="text-ink">{reserved} kVA</strong> in reserve. Change
          those under Advanced if your policy differs.
        </HelpTip>
      </section>

      {/* —— Project naming: secondary —— */}
      <section className="vs-step-section space-y-4">
        <h3 className="vs-section-title">Project name</h3>
        <div className="vs-form-grid-2">
          <Field label="Project name">
            <input
              className="vs-input"
              value={meta.projectName}
              onChange={(e) => patchMeta({ projectName: e.target.value })}
              placeholder="e.g. Ayala Mall EV Hub"
            />
          </Field>
          <Field label="Client (optional)">
            <input
              className="vs-input"
              value={meta.clientName}
              onChange={(e) => patchMeta({ clientName: e.target.value })}
              placeholder="Who is this for?"
            />
          </Field>
        </div>
      </section>

      {/* —— Everything else: progressive disclosure —— */}
      <details className="rounded-xl border border-line bg-white/[0.02] group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <p className="text-[13px] font-semibold text-ink">Advanced supply settings</p>
            <p className="text-[11px] text-ink-soft mt-0.5">
              Voltage, breaker, power factor, utilization policy — defaults are fine for most sites
            </p>
          </div>
          <span className="text-[11px] text-ink-soft shrink-0 group-open:hidden">Show</span>
          <span className="text-[11px] text-ink-soft shrink-0 hidden group-open:inline">Hide</span>
        </summary>

        <div className="px-4 pb-4 space-y-4 border-t border-line pt-4">
          <PlainExplain title="When do I need these?">
            <p>
              Change them if the site isn’t standard 400 V / 3φ / 60 Hz, or if your company uses a
              different utilization limit than {supply.maxUtilizationPct}%.
            </p>
          </PlainExplain>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            <Field label="How is power supplied?">
              <select
                className="vs-select"
                value={supply.supplyType}
                onChange={(e) => patchSupply({ supplyType: e.target.value as SupplyType })}
              >
                {Object.entries(SUPPLY_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Frequency (Hz)">
              <input
                type="number"
                className="vs-input font-mono tabular-nums"
                value={supply.frequencyHz}
                onChange={(e) => patchSupply({ frequencyHz: Number(e.target.value) })}
              />
            </Field>
            <Field label="Main breaker (A)">
              <input
                type="number"
                className="vs-input font-mono tabular-nums"
                value={supply.mainBreakerA}
                onChange={(e) => patchSupply({ mainBreakerA: Number(e.target.value) })}
              />
            </Field>
            <Field label="Voltage L–L (V)" hint="Between lines">
              <input
                type="number"
                className="vs-input font-mono tabular-nums"
                value={supply.voltageLineToLineV}
                onChange={(e) => patchSupply({ voltageLineToLineV: Number(e.target.value) })}
              />
            </Field>
            <Field label="Voltage L–N (V)" hint="Line to neutral">
              <input
                type="number"
                className="vs-input font-mono tabular-nums"
                value={supply.voltageLineToNeutralV}
                onChange={(e) => patchSupply({ voltageLineToNeutralV: Number(e.target.value) })}
              />
            </Field>
            <Field label="Power factor" hint="Usually ~0.9">
              <input
                type="number"
                step="0.01"
                className="vs-input font-mono tabular-nums"
                value={supply.powerFactor}
                onChange={(e) => patchSupply({ powerFactor: Number(e.target.value) })}
              />
            </Field>
            <Field label="Max % we may use" hint="Safety headroom on nameplate">
              <input
                type="number"
                className="vs-input font-mono tabular-nums"
                value={supply.maxUtilizationPct}
                onChange={(e) => patchSupply({ maxUtilizationPct: Number(e.target.value) })}
              />
            </Field>
            <Field label="Keep in reserve (kVA)" hint="Held back for other loads / growth">
              <input
                type="number"
                className="vs-input font-mono tabular-nums"
                value={supply.designReserveKva}
                onChange={(e) => patchSupply({ designReserveKva: Number(e.target.value) })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Site name (optional)">
              <input
                className="vs-input"
                value={meta.siteName}
                onChange={(e) => patchMeta({ siteName: e.target.value })}
              />
            </Field>
            <Field label="Location / city (optional)">
              <input
                className="vs-input"
                value={meta.siteLocation}
                onChange={(e) => patchMeta({ siteLocation: e.target.value })}
              />
            </Field>
          </div>

          <p className="vs-hint">{supply.utilizationPolicyNote}</p>
        </div>
      </details>

      <details className="rounded-xl border border-line bg-white/[0.02] group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3">
          <p className="text-[13px] font-semibold text-ink">Show the math (optional)</p>
          <span className="text-[11px] text-ink-soft shrink-0 group-open:hidden">Show</span>
          <span className="text-[11px] text-ink-soft shrink-0 hidden group-open:inline">Hide</span>
        </summary>
        <div className="px-4 pb-4 space-y-3 font-mono text-[11px] text-ink-soft whitespace-pre-wrap border-t border-line pt-3">
          {results.conversionTraces.map((t) => (
            <div key={t.title}>
              <p className="text-ink font-sans text-[12px] font-semibold mb-1">{t.title}</p>
              {t.lines.map((l, i) => (
                <div key={i}>{l || '\u00A0'}</div>
              ))}
              <p className="text-sea mt-1">
                → {t.resultLabel}: {t.resultValue} {t.resultUnit}
              </p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
};
