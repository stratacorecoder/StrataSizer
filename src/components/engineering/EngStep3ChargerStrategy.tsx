import React, { useState } from 'react';
import type { EngineeringProject, AllocationStrategy, LoadManagementMode } from '../../types/engineeringSizer';
import type { EngineeringResults } from '../../types/engineeringSizer';
import type { ChargerProduct } from '../../types/productCatalog';
import { CHARGER_PRODUCT_CATALOG } from '../../constants/productCatalog';
import { STRATEGY_LABELS } from '../../constants/engineeringDefaults';
import { formatPHP } from '../../utils/clientEstimator';

interface Props {
  project: EngineeringProject;
  onChange: (p: EngineeringProject) => void;
  results: EngineeringResults;
}

export const EngStep3ChargerStrategy: React.FC<Props> = ({ project, onChange, results }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const products = [...CHARGER_PRODUCT_CATALOG, ...project.customProducts];

  const patchStrategy = (patch: Partial<typeof project.strategy>) =>
    onChange({
      ...project,
      strategy: { ...project.strategy, ...patch },
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });

  const patchLm = (patch: Partial<typeof project.loadManagement>) =>
    onChange({
      ...project,
      loadManagement: { ...project.loadManagement, ...patch },
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });

  const addCustomProduct = () => {
    const custom: ChargerProduct = {
      id: `custom-${Date.now()}`,
      manufacturer: 'Custom',
      model: 'Temporary model',
      classification: 'AC',
      outputKw: 11,
      inputKw: 11.5,
      connectors: 1,
      connectorType: 'Type 2',
      phase: 'single',
      voltageMinV: 220,
      voltageMaxV: 240,
      maxInputCurrentA: null,
      inputPowerFactor: 0.95,
      conversionEfficiency: 0.95,
      standbyW: 20,
      loadManagementCompatible: true,
      ocppCompatible: true,
      unitCostPhp: 100000,
      installAccessoriesPhp: 20000,
      warrantyYears: 2,
      leadTimeWeeks: 6,
      isCustom: true,
      notes: 'Temporary custom model — not written to master catalog.',
    };
    onChange({ ...project, customProducts: [...project.customProducts, custom] });
  };

  const selectOption = (id: EngineeringProject['selectedOptionId']) =>
    onChange({ ...project, selectedOptionId: id });

  return (
    <div className="space-y-6">
      <header>
        <p className="vs-section-kicker">Step 3 of 5 — Chargers</p>
        <h2 className="vs-step-title">What chargers fit in the leftover power?</h2>
        <p className="vs-step-sub">
          We suggest a mix from the leftover capacity. Pick Recommended, Maximum, or Expansion-ready
          — then tweak if you want.
        </p>
      </header>

      <section className="space-y-3">
        <h3 className="vs-section-title">Allocation strategy</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Day strategy</span>
            <select
              className="vs-select"
              value={project.strategy.dayStrategy}
              onChange={(e) =>
                patchStrategy({ dayStrategy: e.target.value as AllocationStrategy })
              }
            >
              {Object.entries(STRATEGY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Night strategy</span>
            <select
              className="vs-select"
              value={project.strategy.nightStrategy}
              onChange={(e) =>
                patchStrategy({ nightStrategy: e.target.value as AllocationStrategy })
              }
            >
              {Object.entries(STRATEGY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">EV coincidence factor</span>
            <input
              type="number"
              step="0.01"
              className="vs-input font-mono"
              value={project.strategy.coincidenceFactorEv}
              onChange={(e) =>
                patchStrategy({ coincidenceFactorEv: Number(e.target.value) })
              }
            />
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Phase imbalance threshold (%)</span>
            <input
              type="number"
              className="vs-input font-mono"
              value={project.strategy.phaseImbalanceThresholdPct}
              onChange={(e) =>
                patchStrategy({ phaseImbalanceThresholdPct: Number(e.target.value) })
              }
            />
          </label>
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="vs-section-title">Product catalog (shared)</h3>
          <button type="button" className="vs-btn-soft" onClick={addCustomProduct}>
            + Temporary custom model
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-xs text-left">
            <thead className="bg-mist/60 text-ink-soft">
              <tr>
                <th className="p-2">Model</th>
                <th className="p-2">Type</th>
                <th className="p-2">Out kW</th>
                <th className="p-2">In kW</th>
                <th className="p-2">I max</th>
                <th className="p-2">PF</th>
                <th className="p-2">η</th>
                <th className="p-2 text-right">Unit cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-mono">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.03]">
                  <td className="p-2 font-sans font-semibold text-ink">
                    {p.manufacturer} {p.model}
                    {p.isCustom && <span className="text-warn ml-1">custom</span>}
                  </td>
                  <td className="p-2">{p.classification}</td>
                  <td className="p-2">{p.outputKw}</td>
                  <td className="p-2">{p.inputKw}</td>
                  <td className="p-2">{p.maxInputCurrentA ?? 'est.'}</td>
                  <td className="p-2">{p.inputPowerFactor}</td>
                  <td className="p-2">{p.conversionEfficiency}</td>
                  <td className="p-2 text-right">{formatPHP(p.unitCostPhp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="vs-section-title">Configuration options</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {results.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => selectOption(opt.id)}
              className={`vs-choice text-left ${
                project.selectedOptionId === opt.id ? 'vs-choice-active' : ''
              }`}
            >
              <p className="text-sm font-semibold">{opt.name}</p>
              <p className="text-[11px] text-ink-soft mt-1">{opt.description}</p>
              <div className="mt-3 space-y-1 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span>Chargers</span>
                  <span>{opt.chargerCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ports</span>
                  <span>{opt.ports}</span>
                </div>
                <div className="flex justify-between">
                  <span>Connected</span>
                  <span>{opt.dayConnectedKva} kVA</span>
                </div>
                <div className="flex justify-between">
                  <span>CAPEX</span>
                  <span>{formatPHP(opt.totalCapexChargers)}</span>
                </div>
              </div>
              <ul className="mt-2 space-y-0.5 text-[10px] text-ink-soft">
                {opt.tradeoffs.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
              {opt.requiresLoadManagement && (
                <p className="mt-2 text-[10px] text-warn">Requires load management</p>
              )}
            </button>
          ))}
        </div>
      </section>

      {results.selected && (
        <section className="vs-panel !p-4 space-y-3">
          <h3 className="vs-section-title">Selected mix — day / night</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {(
              [
                ['Day', results.selected.dayLines],
                ['Night', results.selected.nightLines],
              ] as const
            ).map(([label, lines]) => (
              <div key={label}>
                <p className="font-semibold mb-2">{label}</p>
                {lines.length === 0 && <p className="text-ink-soft">No chargers allocated</p>}
                {lines.map((l) => (
                  <div key={l.productId} className="flex justify-between border-b border-line py-1.5 font-mono">
                    <span>
                      {l.qty}× {l.product.model}
                    </span>
                    <span>{l.totalInputKva} kVA</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {results.selected.phaseAllocation && (
            <div className="border-t border-line pt-3">
              <p className="text-xs font-semibold mb-2">Phase balance (1φ on 3φ)</p>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="vs-kpi">
                  L1: {results.selected.phaseAllocation.l1Chargers} ·{' '}
                  {results.selected.phaseAllocation.l1CurrentA} A
                </div>
                <div className="vs-kpi">
                  L2: {results.selected.phaseAllocation.l2Chargers} ·{' '}
                  {results.selected.phaseAllocation.l2CurrentA} A
                </div>
                <div className="vs-kpi">
                  L3: {results.selected.phaseAllocation.l3Chargers} ·{' '}
                  {results.selected.phaseAllocation.l3CurrentA} A
                </div>
              </div>
              <p className="text-[11px] text-ink-soft mt-2">
                Imbalance {results.selected.phaseAllocation.imbalancePct}% · highest{' '}
                {results.selected.phaseAllocation.highestPhase}
              </p>
            </div>
          )}
        </section>
      )}

      <section className="vs-panel !p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="vs-section-title">Dynamic load management</h3>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={project.loadManagement.enabled}
              onChange={(e) =>
                patchLm({
                  enabled: e.target.checked,
                  mode: e.target.checked ? 'dynamic_site' : 'none',
                })
              }
            />
            Enabled
          </label>
        </div>
        <p className="text-[11px] text-ink-soft">{results.loadManagementNote}</p>
        {project.loadManagement.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="vs-label !mb-0">Mode</span>
              <select
                className="vs-select"
                value={project.loadManagement.mode}
                onChange={(e) => patchLm({ mode: e.target.value as LoadManagementMode })}
              >
                <option value="static_cap">Static charger cap</option>
                <option value="dynamic_site">Dynamic site load management</option>
                <option value="tou_profile">Time-of-use profile</option>
                <option value="priority">Priority-based allocation</option>
                <option value="equal_share">Equal power sharing</option>
                <option value="fleet_departure">Fleet departure priority</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="vs-label !mb-0">Dynamic site limit (kVA)</span>
              <input
                type="number"
                className="vs-input font-mono"
                value={project.loadManagement.dynamicSiteLimitKva}
                onChange={(e) =>
                  patchLm({ dynamicSiteLimitKva: Number(e.target.value) })
                }
              />
            </label>
            <label className="block space-y-1">
              <span className="vs-label !mb-0">Static load limit (kVA)</span>
              <input
                type="number"
                className="vs-input font-mono"
                value={project.loadManagement.staticLoadLimitKva}
                onChange={(e) =>
                  patchLm({ staticLoadLimitKva: Number(e.target.value) })
                }
              />
            </label>
            <label className="block space-y-1">
              <span className="vs-label !mb-0">Min guaranteed charger power (kW)</span>
              <input
                type="number"
                className="vs-input font-mono"
                value={project.loadManagement.minGuaranteedChargerKw}
                onChange={(e) =>
                  patchLm({ minGuaranteedChargerKw: Number(e.target.value) })
                }
              />
            </label>
          </div>
        )}
      </section>

      <button
        type="button"
        className="text-xs text-sea"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? 'Hide' : 'Show'} advanced priority sequence
      </button>
      {showAdvanced && (
        <div className="vs-panel-quiet text-xs space-y-2">
          <p className="text-ink-soft">
            Day priority sequence (product → max qty). Used for prioritize-DC and related
            strategies.
          </p>
          {project.strategy.dayPriority.map((step, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="text-ink-soft w-4">{i + 1}.</span>
              <select
                className="vs-select"
                value={step.productId}
                onChange={(e) => {
                  const dayPriority = [...project.strategy.dayPriority];
                  dayPriority[i] = { ...step, productId: e.target.value };
                  patchStrategy({ dayPriority });
                }}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.model}
                  </option>
                ))}
              </select>
              <input
                type="number"
                className="vs-input font-mono !w-24"
                value={step.maxQty}
                onChange={(e) => {
                  const dayPriority = [...project.strategy.dayPriority];
                  dayPriority[i] = { ...step, maxQty: Number(e.target.value) };
                  patchStrategy({ dayPriority });
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
