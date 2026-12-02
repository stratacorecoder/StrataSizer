import React from 'react';
import { NumericInput } from './ui/NumericInput';
import type { ClientEstimatorInputs } from '../types/clientEstimator';
import { FieldLabel, HelpTip, PlainExplain } from './ui/HelpTip';

interface Step3Props {
  inputs: ClientEstimatorInputs;
  onChange: (updated: ClientEstimatorInputs) => void;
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
    <label className="vs-field-stack">
      <FieldLabel label={label} hint={hint} />
      <NumericInput
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={onChange}
        className="vs-input w-full font-mono tabular-nums"
      />
    </label>
  );
}

export const Step3Financials: React.FC<Step3Props> = ({ inputs, onChange }) => {
  const { site } = inputs;
  const patchSite = (patch: Partial<typeof site>) => {
    onChange({ ...inputs, site: { ...site, ...patch } });
  };

  return (
    <div className="vs-step-body">
      <header className="vs-anim-item space-y-3">
        <p className="vs-section-kicker text-ink-soft">Step 3 of 4 — Adjustments</p>
        <h2 className="vs-step-title">Fine-tune how realistic the forecast is</h2>
        <p className="vs-step-sub">
          These settings reduce “perfect world” numbers to something closer to real life. Defaults
          are already sensible for most sites.
        </p>
        <HelpTip>If you’re unsure, leave the defaults and continue — you can always come back.</HelpTip>
      </header>

      <PlainExplain title="What are we adjusting?">
        <p>
          Chargers aren’t used 100% of the time, and not every kilowatt-hour billed is delivered
          perfectly. These factors gently lower the forecast so payback isn’t overly optimistic.
        </p>
      </PlainExplain>

      <section className="vs-step-section vs-anim-item space-y-5">
        <h3 className="vs-section-title">How busy &amp; reliable is the site?</h3>
        <div className="vs-form-grid-3">
          <NumField
            label="Uptime (0–1)"
            value={site.availability}
            onChange={(v) => patchSite({ availability: v })}
            step="0.01"
            hint="0.95 means chargers work 95% of the time."
          />
          <NumField
            label="Billing capture (0–1)"
            value={site.billingRealization}
            onChange={(v) => patchSite({ billingRealization: v })}
            step="0.01"
            hint="How much of delivered energy you successfully bill."
          />
          <NumField
            label="Ramp-up (0–1)"
            value={site.rampUp}
            onChange={(v) => patchSite({ rampUp: v })}
            step="0.01"
            hint="1 = full demand. Use lower (e.g. 0.7) while the site is new."
          />
        </div>
      </section>

      <section className="vs-step-section vs-anim-item space-y-5">
        <div className="space-y-2">
          <h3 className="vs-section-title">Investment recovery (shared sites)</h3>
          <HelpTip>
            On shared sites, you may take a larger share of profit until your investment is recovered,
            then a smaller ongoing share.
          </HelpTip>
        </div>
        <div className="vs-form-grid-2">
          <NumField
            label="Recovery goal (× investment)"
            value={site.recoveryMultiple}
            onChange={(v) => patchSite({ recoveryMultiple: v })}
            step="0.1"
            hint="2 means aim to recover 2× what you invested."
          />
          <NumField
            label="Your share until recovered (0–1)"
            value={site.phase1Share}
            onChange={(v) => patchSite({ phase1Share: v })}
            step="0.01"
            hint="e.g. 0.7 = you keep 70% of profit at first."
          />
          <NumField
            label="Your share after recovered (0–1)"
            value={site.phase2Share}
            onChange={(v) => patchSite({ phase2Share: v })}
            step="0.01"
            hint="Ongoing split once the recovery goal is hit."
          />
          <NumField
            label="Timeline display (months)"
            value={site.timelineMonthsDisplay}
            onChange={(v) => patchSite({ timelineMonthsDisplay: v })}
            hint="For display only — calculations always use 60 months."
          />
        </div>
        {site.mode === 'Shared' && (
          <p className="text-xs text-ink-soft leading-relaxed border-t border-line pt-3">
            You’re in <strong className="text-ink">Shared</strong> mode: results show when you hit
            your recovery goal and switch to the long-term share. “You keep all profit” mode ignores
            this split.
          </p>
        )}
        {site.mode === 'Standalone' && (
          <p className="text-xs text-ink-soft leading-relaxed border-t border-line pt-3">
            You’re keeping all profit — recovery shares above mainly matter if you switch to Shared
            later.
          </p>
        )}
      </section>
    </div>
  );
};
