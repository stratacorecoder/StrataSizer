import React from 'react';
import type { EngineeringProject, LoadProfile, DemandBasis, MeasuredDemandSource, LoadUnit } from '../../types/engineeringSizer';
import type { ProfileCapacityResult } from '../../types/engineeringSizer';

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
];

export const EngStep2LoadProfile: React.FC<Props> = ({
  project,
  onChange,
  profileCapacities,
}) => {
  const updateProfile = (id: string, patch: Partial<LoadProfile>) => {
    onChange({
      ...project,
      loadProfiles: project.loadProfiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });
  };

  const addCustom = (name: string) => {
    const id = `custom-${Date.now()}`;
    onChange({
      ...project,
      loadProfiles: [
        ...project.loadProfiles,
        {
          id,
          name,
          isBuiltin: false,
          existingLoad: 20,
          existingLoadUnit: 'kVA',
          existingPowerFactor: 0.9,
          operatingHours: 8,
          coincidenceFactor: 1,
          additionalNonEvLoadsKva: 0,
          temporarySeasonalKva: 0,
          reservedFutureKva: 0,
          demandBasis: 'estimated_connected',
        },
      ],
    });
  };

  const removeProfile = (id: string) => {
    onChange({
      ...project,
      loadProfiles: project.loadProfiles.filter((p) => p.id !== id || p.isBuiltin),
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="vs-section-kicker">Step 2 of 5 — Building loads</p>
        <h2 className="vs-step-title">What else is already using power?</h2>
        <p className="vs-step-sub">
          Enter how much the building uses during the day and at night. We’ll subtract this from
          your site budget so you know what’s left for EV chargers.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-ink-soft self-center">Add another time profile:</span>
        {CUSTOM_PRESETS.map((n) => (
          <button key={n} type="button" className="vs-btn-soft" onClick={() => addCustom(n)}>
            {n}
          </button>
        ))}
      </div>

      {project.loadProfiles.map((profile) => {
        const cap = profileCapacities.find((c) => c.profileId === profile.id);
        return (
          <section key={profile.id} className="vs-panel !p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="vs-section-title">{profile.name}</h3>
              {!profile.isBuiltin && (
                <button
                  type="button"
                  className="text-xs text-danger"
                  onClick={() => removeProfile(profile.id)}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="vs-segment w-fit">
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
                  onClick={() => updateProfile(profile.id, { demandBasis: v })}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <label className="block space-y-1">
                <span className="vs-label !mb-0">Building load right now</span>
                <div className="flex gap-1">
                  <input
                    type="number"
                    className="vs-input font-mono"
                    value={profile.existingLoad}
                    onChange={(e) =>
                      updateProfile(profile.id, { existingLoad: Number(e.target.value) })
                    }
                  />
                  <select
                    className="vs-select !w-20"
                    value={profile.existingLoadUnit}
                    onChange={(e) =>
                      updateProfile(profile.id, {
                        existingLoadUnit: e.target.value as LoadUnit,
                      })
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
                  onChange={(e) =>
                    updateProfile(profile.id, { existingPowerFactor: Number(e.target.value) })
                  }
                />
              </label>
              <label className="block space-y-1">
                <span className="vs-label !mb-0">Operating hours</span>
                <input
                  type="number"
                  className="vs-input font-mono"
                  value={profile.operatingHours}
                  onChange={(e) =>
                    updateProfile(profile.id, { operatingHours: Number(e.target.value) })
                  }
                />
              </label>
              <label className="block space-y-1">
                <span className="vs-label !mb-0">Coincidence factor</span>
                <input
                  type="number"
                  step="0.01"
                  className="vs-input font-mono"
                  value={profile.coincidenceFactor}
                  onChange={(e) =>
                    updateProfile(profile.id, { coincidenceFactor: Number(e.target.value) })
                  }
                />
              </label>
              <label className="block space-y-1">
                <span className="vs-label !mb-0">Additional non-EV (kVA)</span>
                <input
                  type="number"
                  className="vs-input font-mono"
                  value={profile.additionalNonEvLoadsKva}
                  onChange={(e) =>
                    updateProfile(profile.id, {
                      additionalNonEvLoadsKva: Number(e.target.value),
                    })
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
                    updateProfile(profile.id, {
                      temporarySeasonalKva: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label className="block space-y-1">
                <span className="vs-label !mb-0">Reserved future (kVA)</span>
                <input
                  type="number"
                  className="vs-input font-mono"
                  value={profile.reservedFutureKva}
                  onChange={(e) =>
                    updateProfile(profile.id, { reservedFutureKva: Number(e.target.value) })
                  }
                />
              </label>
            </div>

            {profile.demandBasis === 'measured_demand' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 border-t border-line pt-3">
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
                        updateProfile(profile.id, {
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
                      updateProfile(profile.id, {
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
                      updateProfile(profile.id, {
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
              <div className="rounded-xl border border-line bg-white/[0.03] p-3 grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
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
      })}
    </div>
  );
};
