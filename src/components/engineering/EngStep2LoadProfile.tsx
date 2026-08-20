import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check, Plus, Sparkles } from 'lucide-react';
import type {
  EngineeringProject,
  LoadProfile,
  DemandBasis,
  MeasuredDemandSource,
  LoadUnit,
} from '../../types/engineeringSizer';
import type { ProfileCapacityResult } from '../../types/engineeringSizer';

gsap.registerPlugin(useGSAP);

interface Props {
  project: EngineeringProject;
  onChange: (p: EngineeringProject) => void;
  profileCapacities: ProfileCapacityResult[];
}

const CUSTOM_PRESETS = [
  'Weekday',
  'Weekend',
  'Peak season',
  'Off-peak',
  'Generator operation',
  'Emergency mode',
] as const;

type PresetName = (typeof CUSTOM_PRESETS)[number];

const PRESET_DEFAULTS: Record<
  PresetName,
  Pick<LoadProfile, 'operatingHours' | 'existingLoad' | 'coincidenceFactor' | 'temporarySeasonalKva'>
> = {
  Weekday: { operatingHours: 10, existingLoad: 25, coincidenceFactor: 0.95, temporarySeasonalKva: 0 },
  Weekend: { operatingHours: 8, existingLoad: 15, coincidenceFactor: 0.85, temporarySeasonalKva: 0 },
  'Peak season': { operatingHours: 12, existingLoad: 35, coincidenceFactor: 1, temporarySeasonalKva: 10 },
  'Off-peak': { operatingHours: 6, existingLoad: 12, coincidenceFactor: 0.75, temporarySeasonalKva: 0 },
  'Generator operation': {
    operatingHours: 4,
    existingLoad: 40,
    coincidenceFactor: 1,
    temporarySeasonalKva: 0,
  },
  'Emergency mode': {
    operatingHours: 2,
    existingLoad: 20,
    coincidenceFactor: 1,
    temporarySeasonalKva: 0,
  },
};

const PRESET_HINTS: Record<PresetName, string> = {
  Weekday: 'Mon–Fri occupancy pattern',
  Weekend: 'Lower Sat–Sun load',
  'Peak season': 'Higher seasonal demand',
  'Off-peak': 'Quiet hours / light load',
  'Generator operation': 'Backup gen online',
  'Emergency mode': 'Minimal critical loads only',
};

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface LoadProfileCardProps {
  profile: LoadProfile;
  cap: ProfileCapacityResult | undefined;
  highlight: boolean;
  animateIn: boolean;
  onUpdate: (patch: Partial<LoadProfile>) => void;
  onRemove?: () => void;
}

const LoadProfileCard: React.FC<LoadProfileCardProps> = ({
  profile,
  cap,
  highlight,
  animateIn,
  onUpdate,
  onRemove,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const measuredRef = useRef<HTMLDivElement>(null);
  const showMeasured = profile.demandBasis === 'measured_demand';

  useGSAP(
    () => {
      if (!animateIn || prefersReducedMotion() || !sectionRef.current) return;
      gsap.fromTo(
        sectionRef.current,
        { autoAlpha: 0, y: 28, scale: 0.985 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.2)' }
      );
    },
    { dependencies: [animateIn], scope: sectionRef }
  );

  useGSAP(
    () => {
      if (prefersReducedMotion() || !measuredRef.current) return;
      if (showMeasured) {
        gsap.fromTo(
          measuredRef.current,
          { autoAlpha: 0, height: 0 },
          { autoAlpha: 1, height: 'auto', duration: 0.35, ease: 'power2.out' }
        );
      }
    },
    { dependencies: [showMeasured], scope: measuredRef }
  );

  return (
    <section
      ref={sectionRef}
      id={`load-profile-${profile.id}`}
      className={`vs-step-section vs-anim-item space-y-5 scroll-mt-28 transition-colors ${
        highlight ? 'eng-profile-highlight' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          <h3 className="vs-section-title">{profile.name}</h3>
          {!profile.isBuiltin && (
            <p className="text-[11px] text-ink-soft mt-0.5">Custom time profile</p>
          )}
        </div>
        {onRemove && (
          <button
            type="button"
            className="text-xs text-danger hover:underline shrink-0"
            onClick={onRemove}
          >
            Remove
          </button>
        )}
      </div>

      <div className="vs-segment w-full sm:w-auto max-w-md">
        {(
          [
            ['estimated_connected', 'Estimated / nameplate'],
            ['measured_demand', 'From a meter or bill'],
          ] as Array<[DemandBasis, string]>
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            className={`vs-segment-btn !text-xs ${
              profile.demandBasis === v ? 'vs-segment-btn-active' : ''
            }`}
            onClick={() => onUpdate({ demandBasis: v })}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="vs-form-grid">
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Building load right now</span>
          <div className="flex gap-1">
            <input
              type="number"
              className="vs-input font-mono"
              value={profile.existingLoad}
              onChange={(e) => onUpdate({ existingLoad: Number(e.target.value) })}
            />
            <select
              className="vs-select !w-20"
              value={profile.existingLoadUnit}
              onChange={(e) =>
                onUpdate({ existingLoadUnit: e.target.value as LoadUnit })
              }
            >
              <option value="kVA">kVA</option>
              <option value="kW">kW</option>
            </select>
          </div>
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Existing PF</span>
          <input
            type="number"
            step="0.01"
            className="vs-input font-mono"
            value={profile.existingPowerFactor}
            onChange={(e) => onUpdate({ existingPowerFactor: Number(e.target.value) })}
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Operating hours</span>
          <input
            type="number"
            className="vs-input font-mono"
            value={profile.operatingHours}
            onChange={(e) => onUpdate({ operatingHours: Number(e.target.value) })}
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Coincidence factor</span>
          <input
            type="number"
            step="0.01"
            className="vs-input font-mono"
            value={profile.coincidenceFactor}
            onChange={(e) => onUpdate({ coincidenceFactor: Number(e.target.value) })}
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Additional non-EV (kVA)</span>
          <input
            type="number"
            className="vs-input font-mono"
            value={profile.additionalNonEvLoadsKva}
            onChange={(e) =>
              onUpdate({ additionalNonEvLoadsKva: Number(e.target.value) })
            }
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Temporary / seasonal (kVA)</span>
          <input
            type="number"
            className="vs-input font-mono"
            value={profile.temporarySeasonalKva}
            onChange={(e) =>
              onUpdate({ temporarySeasonalKva: Number(e.target.value) })
            }
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Reserved future (kVA)</span>
          <input
            type="number"
            className="vs-input font-mono"
            value={profile.reservedFutureKva}
            onChange={(e) => onUpdate({ reservedFutureKva: Number(e.target.value) })}
          />
        </label>
      </div>

      {showMeasured && (
        <div ref={measuredRef} className="vs-form-grid-3 border-t border-line pt-5 overflow-hidden">
          {(
            [
              ['maxDemand', 'Max measured demand'],
              ['avgDemand', 'Average demand'],
              ['minDemand', 'Minimum demand'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block space-y-1">
              <span className="vs-label !mb-0">{label}</span>
              <input
                type="number"
                className="vs-input font-mono"
                value={profile.measured?.[key] ?? 0}
                onChange={(e) =>
                  onUpdate({
                    measured: {
                      maxDemand: profile.measured?.maxDemand ?? 0,
                      avgDemand: profile.measured?.avgDemand ?? 0,
                      minDemand: profile.measured?.minDemand ?? 0,
                      measurementPeriod: profile.measured?.measurementPeriod ?? '',
                      source: profile.measured?.source ?? 'manual_estimate',
                      [key]: Number(e.target.value),
                    },
                  })
                }
              />
            </label>
          ))}
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Measurement period</span>
            <input
              className="vs-input"
              value={profile.measured?.measurementPeriod ?? ''}
              onChange={(e) =>
                onUpdate({
                  measured: {
                    maxDemand: profile.measured?.maxDemand ?? 0,
                    avgDemand: profile.measured?.avgDemand ?? 0,
                    minDemand: profile.measured?.minDemand ?? 0,
                    source: profile.measured?.source ?? 'manual_estimate',
                    measurementPeriod: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Source of data</span>
            <select
              className="vs-select"
              value={profile.measured?.source ?? 'manual_estimate'}
              onChange={(e) =>
                onUpdate({
                  measured: {
                    maxDemand: profile.measured?.maxDemand ?? 0,
                    avgDemand: profile.measured?.avgDemand ?? 0,
                    minDemand: profile.measured?.minDemand ?? 0,
                    measurementPeriod: profile.measured?.measurementPeriod ?? '',
                    source: e.target.value as MeasuredDemandSource,
                  },
                })
              }
            >
              <option value="utility_bill">Utility bill</option>
              <option value="pq_meter">Power-quality meter</option>
              <option value="manual_estimate">Manual estimate</option>
              <option value="load_schedule">Load schedule</option>
            </select>
          </label>
        </div>
      )}

      {cap && (
        <div className="rounded-xl border border-sea/25 bg-sea/5 p-4 grid grid-cols-2 md:grid-cols-5 gap-4 text-xs">
          <div>
            <p className="text-ink-soft">Power available</p>
            <p className="font-mono font-bold">{cap.serviceCapacityKva} kVA</p>
          </div>
          <div>
            <p className="text-ink-soft">Safe to use</p>
            <p className="font-mono font-bold">{cap.maxPermittedDemandKva} kVA</p>
          </div>
          <div>
            <p className="text-ink-soft">Building uses</p>
            <p className="font-mono font-bold">{cap.adjustedExistingKva} kVA</p>
          </div>
          <div>
            <p className="text-ink-soft">Held in reserve</p>
            <p className="font-mono font-bold">{cap.reservedKva} kVA</p>
          </div>
          <div>
            <p className="text-ink-soft">Left for EV</p>
            <p className="font-mono font-bold text-sea">{cap.availableEvKva} kVA</p>
          </div>
        </div>
      )}

      {cap && (
        <details>
          <summary className="text-xs text-ink-soft cursor-pointer">Calculation details</summary>
          <pre className="mt-2 text-[10px] font-mono text-ink-soft whitespace-pre-wrap">
            {cap.traces[0]?.lines.join('\n')}
          </pre>
        </details>
      )}
    </section>
  );
};

export const EngStep2LoadProfile: React.FC<Props> = ({
  project,
  onChange,
  profileCapacities,
}) => {
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [animateInId, setAnimateInId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    []
  );

  const scrollToProfile = useCallback((id: string) => {
    setHighlightId(id);
    window.setTimeout(() => {
      document.getElementById(`load-profile-${id}`)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 50);
    window.setTimeout(() => setHighlightId(null), 2800);
  }, []);

  const updateProfile = (id: string, patch: Partial<LoadProfile>) => {
    onChange({
      ...project,
      loadProfiles: project.loadProfiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });
  };

  const findProfileByName = (name: string) =>
    project.loadProfiles.find((p) => p.name.toLowerCase() === name.toLowerCase());

  const addCustom = (name: PresetName) => {
    const existing = findProfileByName(name);
    if (existing) {
      showToast(`${name} is already on this site — scrolled to it.`);
      scrollToProfile(existing.id);
      return;
    }

    const id = `custom-${Date.now()}`;
    const defaults = PRESET_DEFAULTS[name];
    onChange({
      ...project,
      loadProfiles: [
        ...project.loadProfiles,
        {
          id,
          name,
          isBuiltin: false,
          existingLoad: defaults.existingLoad,
          existingLoadUnit: 'kVA',
          existingPowerFactor: 0.9,
          operatingHours: defaults.operatingHours,
          coincidenceFactor: defaults.coincidenceFactor,
          additionalNonEvLoadsKva: 0,
          temporarySeasonalKva: defaults.temporarySeasonalKva,
          reservedFutureKva: 0,
          demandBasis: 'estimated_connected',
        },
      ],
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });

    setAnimateInId(id);
    showToast(`${name} profile added with starter values — adjust as needed.`);
    window.setTimeout(() => scrollToProfile(id), 120);
    window.setTimeout(() => setAnimateInId(null), 800);
  };

  const removeProfile = (id: string, name: string) => {
    const el = document.getElementById(`load-profile-${id}`);
    if (el && !prefersReducedMotion()) {
      gsap.to(el, {
        autoAlpha: 0,
        y: -12,
        scale: 0.98,
        duration: 0.28,
        ease: 'power2.in',
        onComplete: () => {
          onChange({
            ...project,
            loadProfiles: project.loadProfiles.filter((p) => p.id !== id || p.isBuiltin),
            meta: { ...project.meta, updatedAt: new Date().toISOString() },
          });
          showToast(`${name} profile removed.`);
        },
      });
      return;
    }

    onChange({
      ...project,
      loadProfiles: project.loadProfiles.filter((p) => p.id !== id || p.isBuiltin),
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });
    showToast(`${name} profile removed.`);
  };

  return (
    <div className="vs-step-body">
      <header className="space-y-2 vs-anim-item">
        <p className="vs-section-kicker">Step 2 of 6 — Building loads</p>
        <h2 className="vs-step-title">What else is already using power?</h2>
        <p className="vs-step-sub">
          Enter how much the building uses during the day and at night. We’ll subtract this from
          your site budget so you know what’s left for EV chargers.
        </p>
      </header>

      <section className="vs-step-section space-y-4 vs-anim-item">
        <div className="space-y-1">
          <h3 className="vs-section-title flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sea" />
            Add another time profile
          </h3>
          <p className="text-[12px] text-ink-soft">
            Tap a preset to add it with sensible defaults. Tap again if it’s already added — we’ll
            scroll you to that card.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CUSTOM_PRESETS.map((name) => {
            const added = Boolean(findProfileByName(name));
            return (
              <button
                key={name}
                type="button"
                title={PRESET_HINTS[name]}
                className={`eng-preset-chip ${
                  added ? 'eng-preset-chip-added' : 'eng-preset-chip-available'
                }`}
                onClick={() => addCustom(name)}
              >
                {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{name}</span>
              </button>
            );
          })}
        </div>

        {toast && (
          <p
            className="text-[12px] text-sea bg-sea/10 border border-sea/25 rounded-lg px-3 py-2 animate-in fade-in duration-300"
            role="status"
          >
            {toast}
          </p>
        )}
      </section>

      {project.loadProfiles.map((profile) => {
        const cap = profileCapacities.find((c) => c.profileId === profile.id);
        return (
          <LoadProfileCard
            key={profile.id}
            profile={profile}
            cap={cap}
            highlight={highlightId === profile.id}
            animateIn={animateInId === profile.id}
            onUpdate={(patch) => updateProfile(profile.id, patch)}
            onRemove={
              profile.isBuiltin
                ? undefined
                : () => removeProfile(profile.id, profile.name)
            }
          />
        );
      })}
    </div>
  );
};
