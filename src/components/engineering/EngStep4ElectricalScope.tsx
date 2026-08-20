import React, { useState } from 'react';
import type { EngineeringProject, BoqLineItem } from '../../types/engineeringSizer';
import type { EngineeringResults } from '../../types/engineeringSizer';
import { BOQ_CATEGORY_LABELS } from '../../constants/engineeringDefaults';
import { formatPHP } from '../../utils/clientEstimator';

interface Props {
  project: EngineeringProject;
  onChange: (p: EngineeringProject) => void;
  results: EngineeringResults;
}

export const EngStep4ElectricalScope: React.FC<Props> = ({
  project,
  onChange,
  results,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const d = project.electricalDesign;

  const patchDesign = (patch: Partial<typeof d>) =>
    onChange({
      ...project,
      electricalDesign: { ...d, ...patch },
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });

  const setBoq = (boq: BoqLineItem[]) =>
    onChange({
      ...project,
      boqOverrides: boq,
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });

  const workingBoq = project.boqOverrides.length ? project.boqOverrides : results.boq;

  const updateLine = (id: string, patch: Partial<BoqLineItem>) => {
    const next = workingBoq.map((b) => {
      if (b.id !== id) return b;
      const updated = { ...b, ...patch };
      if (patch.quantity !== undefined && patch.quantity !== b.calculatedQuantity) {
        updated.isOverride = true;
      }
      return updated;
    });
    setBoq(next);
  };

  const removeLine = (id: string) => setBoq(workingBoq.filter((b) => b.id !== id));

  const addCustomLine = () => {
    setBoq([
      ...workingBoq,
      {
        id: `boq-custom-${Date.now()}`,
        category: 'civil',
        description: 'Custom line item',
        specification: '',
        quantity: 1,
        calculatedQuantity: 1,
        unit: 'ea',
        unitMaterialCost: 0,
        unitLaborCost: 0,
        supplier: 'TBD',
        pricingDate: new Date().toISOString().slice(0, 10),
        markup: project.commercial.materialMarkup,
        notes: '',
        locked: false,
        clientSupplied: false,
        excluded: false,
        isAlternate: false,
        isProvisional: true,
        isOverride: false,
      },
    ]);
  };

  return (
    <div className="vs-step-body">
      <header className="space-y-2">
        <p className="vs-section-kicker">Step 4 of 6 — Equipment &amp; works</p>
        <h2 className="vs-step-title">What’s included in the project?</h2>
        <p className="vs-step-sub">
          This is a starter shopping list (panels, cables, civil works, labor). Adjust quantities or
          prices — engineers will still verify cable sizes on site.
        </p>
      </header>

      <section className="vs-step-section space-y-5">
        <h3 className="vs-section-title">Design parameters</h3>
        <div className="vs-form-grid">
        {(
          [
            ['Installation distance (m)', 'installationDistanceM'],
            ['Ambient temp (°C)', 'ambientTempC'],
            ['Max voltage drop (%)', 'maxVoltageDropPct'],
            ['Short-circuit (kA)', 'shortCircuitKa'],
            ['Trenching (m)', 'trenchingDistanceM'],
            ['Conduit (m)', 'conduitDistanceM'],
            ['Cable tray (m)', 'cableTrayDistanceM'],
            ['Spare breakers', 'spareBreakerCount'],
          ] as const
        ).map(([label, key]) => (
          <label key={key} className="block space-y-1">
            <span className="vs-label !mb-0">{label}</span>
            <input
              type="number"
              className="vs-input font-mono"
              value={d[key] as number}
              onChange={(e) => patchDesign({ [key]: Number(e.target.value) })}
            />
          </label>
        ))}
        </div>

        <button
          type="button"
          className="text-xs text-sea font-semibold"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? 'Hide' : 'Show'} advanced design settings
        </button>
        {showAdvanced && (
          <div className="vs-form-grid-2 vs-panel-quiet !p-4">
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Cable installation method</span>
            <input
              className="vs-input"
              value={d.cableInstallMethod}
              onChange={(e) => patchDesign({ cableInstallMethod: e.target.value })}
            />
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Conductor material</span>
            <select
              className="vs-select"
              value={d.conductorMaterial}
              onChange={(e) =>
                patchDesign({ conductorMaterial: e.target.value as 'Cu' | 'Al' })
              }
            >
              <option value="Cu">Copper</option>
              <option value="Al">Aluminium</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Indoor / outdoor</span>
            <select
              className="vs-select"
              value={d.indoorOutdoor}
              onChange={(e) =>
                patchDesign({ indoorOutdoor: e.target.value as 'indoor' | 'outdoor' })
              }
            >
              <option value="indoor">Indoor</option>
              <option value="outdoor">Outdoor</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Enclosure rating</span>
            <input
              className="vs-input"
              value={d.enclosureRating}
              onChange={(e) => patchDesign({ enclosureRating: e.target.value })}
            />
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="vs-label !mb-0">Engineering code profile</span>
            <input
              className="vs-input"
              value={d.engineeringCodeProfile}
              onChange={(e) => patchDesign({ engineeringCodeProfile: e.target.value })}
            />
          </label>
        </div>
        )}
      </section>

      <section className="vs-step-section space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="vs-section-title">Bill of quantities</h3>
          <div className="flex gap-2">
            <button type="button" className="vs-btn-soft" onClick={addCustomLine}>
              + Custom item
            </button>
            {project.boqOverrides.length > 0 && (
              <button
                type="button"
                className="vs-btn-ghost text-xs"
                onClick={() =>
                  onChange({ ...project, boqOverrides: [] })
                }
              >
                Reset to calculated
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto rounded-lg border border-line max-h-[28rem]">
          <table className="w-full text-[11px] text-left">
            <thead className="sticky top-0 bg-mist text-ink-soft z-10">
              <tr>
                <th className="p-3">Category</th>
                <th className="p-3">Item</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Calc</th>
                <th className="p-3">Mat.</th>
                <th className="p-3">Labor</th>
                <th className="p-3">Flags</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {workingBoq.map((b) => (
                <tr key={b.id} className={b.excluded ? 'opacity-40' : ''}>
                  <td className="p-3 text-ink-soft whitespace-nowrap">
                    {BOQ_CATEGORY_LABELS[b.category]}
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-ink">{b.description}</div>
                    <div className="text-ink-soft">{b.specification}</div>
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      className="vs-input font-mono !py-1 !px-2 !w-16"
                      value={b.quantity}
                      disabled={b.locked}
                      onChange={(e) =>
                        updateLine(b.id, { quantity: Number(e.target.value) })
                      }
                    />
                    <span className="text-ink-soft ml-1">{b.unit}</span>
                  </td>
                  <td className="p-2 font-mono text-ink-soft">{b.calculatedQuantity}</td>
                  <td className="p-2 font-mono">
                    <input
                      type="number"
                      className="vs-input font-mono !py-1 !px-2 !w-24"
                      value={b.unitMaterialCost}
                      disabled={b.locked}
                      onChange={(e) =>
                        updateLine(b.id, { unitMaterialCost: Number(e.target.value) })
                      }
                    />
                  </td>
                  <td className="p-2 font-mono">
                    <input
                      type="number"
                      className="vs-input font-mono !py-1 !px-2 !w-20"
                      value={b.unitLaborCost}
                      disabled={b.locked}
                      onChange={(e) =>
                        updateLine(b.id, { unitLaborCost: Number(e.target.value) })
                      }
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex flex-col gap-0.5">
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={b.excluded}
                          onChange={(e) => updateLine(b.id, { excluded: e.target.checked })}
                        />
                        excl
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={b.clientSupplied}
                          onChange={(e) =>
                            updateLine(b.id, { clientSupplied: e.target.checked })
                          }
                        />
                        client
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={b.locked}
                          onChange={(e) => updateLine(b.id, { locked: e.target.checked })}
                        />
                        lock
                      </label>
                      {b.isOverride && <span className="text-warn">override</span>}
                    </div>
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      className="text-danger text-[10px]"
                      onClick={() => removeLine(b.id)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-ink-soft">
          Line totals (active):{' '}
          {formatPHP(
            workingBoq
              .filter((b) => !b.excluded && !b.clientSupplied)
              .reduce(
                (s, b) => s + b.quantity * (b.unitMaterialCost + b.unitLaborCost),
                0
              )
          )}
        </p>
      </section>

      <section className="vs-step-section space-y-3">
        <h3 className="vs-section-title">Technical warnings</h3>
        <div className="space-y-2">
          {results.warnings.map((w) => (
            <div
              key={w.id}
              className={`rounded-lg border px-3 py-2 text-xs ${
                w.severity === 'infeasible'
                  ? 'border-danger/40 bg-danger/10'
                  : w.severity === 'warning'
                    ? 'border-warn/40 bg-warn/10'
                    : w.severity === 'review'
                      ? 'border-sea/40 bg-sea/10'
                      : 'border-line bg-white/5'
              }`}
            >
              <p className="font-semibold">
                [{w.severity}] {w.title}
              </p>
              <p className="text-ink-soft mt-0.5">{w.trigger}</p>
              <p className="mt-1">{w.why}</p>
              <p className="text-ink-soft mt-1">Review: {w.reviewValue}</p>
              {w.blocksQuotation && (
                <p className="text-danger mt-1 font-semibold">Blocks quotation issuance</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
