import React from 'react';
import type { EngineeringProject } from '../../types/engineeringSizer';
import type { ChargerProduct } from '../../types/productCatalog';
import { CHARGER_PRODUCT_CATALOG } from '../../constants/productCatalog';
import { formatPHP } from '../../utils/clientEstimator';
import { FieldLabel, HelpTip, PlainExplain } from '../ui/HelpTip';

interface Props {
  project: EngineeringProject;
  onChange: (p: EngineeringProject) => void;
}

/** One editable row per catalog product — same feel as Business Case “Choose your chargers”. */
export const EngStepChargersPick: React.FC<Props> = ({ project, onChange }) => {
  const products = [...CHARGER_PRODUCT_CATALOG, ...project.customProducts];

  const qtyFor = (productId: string) =>
    project.strategy.manualDay.find((m) => m.productId === productId)?.qty ?? 0;

  const setQty = (productId: string, qty: number) => {
    const safe = Math.max(0, Math.floor(qty));
    const others = project.strategy.manualDay.filter((m) => m.productId !== productId);
    const manualDay = safe > 0 ? [...others, { productId, qty: safe }] : others;
    onChange({
      ...project,
      strategy: {
        ...project.strategy,
        dayStrategy: 'manual',
        nightStrategy: 'manual',
        manualDay,
        manualNight: manualDay,
      },
      selectedOptionId: 'recommended',
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });
  };

  const patchProduct = (productId: string, patch: Partial<ChargerProduct>) => {
    const inCatalog = CHARGER_PRODUCT_CATALOG.some((p) => p.id === productId);
    if (inCatalog) {
      const base = CHARGER_PRODUCT_CATALOG.find((p) => p.id === productId)!;
      const existingCustom = project.customProducts.find((p) => p.id === productId);
      const next: ChargerProduct = {
        ...(existingCustom ?? base),
        ...patch,
        id: productId,
        isCustom: true,
        notes: existingCustom?.notes ?? `${base.notes ?? ''} (project override)`,
      };
      const customProducts = existingCustom
        ? project.customProducts.map((p) => (p.id === productId ? next : p))
        : [...project.customProducts, next];
      onChange({
        ...project,
        customProducts,
        meta: { ...project.meta, updatedAt: new Date().toISOString() },
      });
      return;
    }
    onChange({
      ...project,
      customProducts: project.customProducts.map((p) =>
        p.id === productId ? { ...p, ...patch } : p
      ),
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });
  };

  const resolve = (id: string) =>
    project.customProducts.find((p) => p.id === id) ??
    CHARGER_PRODUCT_CATALOG.find((p) => p.id === id)!;

  const addCustom = () => {
    const custom: ChargerProduct = {
      id: `custom-${Date.now()}`,
      manufacturer: 'Custom',
      model: 'My charger',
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
      notes: 'Temporary model for this project only.',
    };
    onChange({
      ...project,
      customProducts: [...project.customProducts, custom],
      strategy: {
        ...project.strategy,
        dayStrategy: 'manual',
        nightStrategy: 'manual',
        manualDay: [...project.strategy.manualDay, { productId: custom.id, qty: 1 }],
        manualNight: [...project.strategy.manualNight, { productId: custom.id, qty: 1 }],
      },
    });
  };

  const totalChargers = products.reduce((s, p) => s + qtyFor(p.id), 0);
  const totalCost = products.reduce((s, p) => s + qtyFor(p.id) * resolve(p.id).unitCostPhp, 0);

  const fieldsFor = (p: ChargerProduct, qty: number) => [
    {
      key: 'qty',
      label: 'How many chargers?',
      hint: 'Use 0 to turn this group off.',
      node: (
        <input
          type="number"
          min={0}
          step={1}
          className="vs-input font-mono tabular-nums"
          value={qty}
          onChange={(e) => setQty(p.id, Number(e.target.value))}
        />
      ),
    },
    {
      key: 'kw',
      label: 'Power per charger (kW)',
      hint: 'Higher kW = faster charging.',
      node: (
        <input
          type="number"
          step="0.1"
          className="vs-input font-mono tabular-nums"
          value={p.outputKw}
          onChange={(e) => {
            const outputKw = Number(e.target.value);
            patchProduct(p.id, {
              outputKw,
              inputKw: Number((outputKw / (p.conversionEfficiency || 0.95)).toFixed(1)),
            });
          }}
        />
      ),
    },
    {
      key: 'pf',
      label: 'Effective power factor',
      hint: 'Usually 0.7–0.95. Leave default if unsure.',
      node: (
        <input
          type="number"
          step="0.01"
          className="vs-input font-mono tabular-nums"
          value={p.inputPowerFactor}
          onChange={(e) => patchProduct(p.id, { inputPowerFactor: Number(e.target.value) })}
        />
      ),
    },
    {
      key: 'cost',
      label: 'Hardware cost each (₱)',
      hint: 'Purchase price of one charger.',
      node: (
        <input
          type="number"
          step="1000"
          className="vs-input font-mono tabular-nums"
          value={p.unitCostPhp}
          onChange={(e) => patchProduct(p.id, { unitCostPhp: Number(e.target.value) })}
        />
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <header className="space-y-3">
        <p className="vs-section-kicker text-ink-soft">Step 3 of 5 — Chargers</p>
        <h2 className="vs-step-title">Choose your chargers</h2>
        <p className="vs-step-sub !mt-0">
          Pick models that fit the leftover power from the previous steps. The live summary shows
          whether you’re still within budget.
        </p>
        <HelpTip>
          <strong className="text-ink">AC</strong> = everyday / overnight charging.{' '}
          <strong className="text-ink">DC</strong> = faster top-ups (higher cost). Set quantity to 0
          to skip a model.
        </HelpTip>
      </header>

      <PlainExplain title="Quick guide to these fields">
        <p>
          Focus on <strong className="text-ink">how many</strong> and{' '}
          <strong className="text-ink">power (kW)</strong>. Watch the sidebar for remaining capacity
          and early payback estimates — you’ll refine the full quote at the end.
        </p>
      </PlainExplain>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white/[0.03] px-4 py-3">
        <p className="text-[12px] text-ink-soft leading-snug">
          Selected:{' '}
          <span className="text-ink font-semibold tabular-nums">{totalChargers} chargers</span>
          {totalChargers > 0 && (
            <>
              <span className="mx-1.5 text-ink-soft/50">·</span>
              Hardware ~{' '}
              <span className="text-ink font-semibold tabular-nums">{formatPHP(totalCost)}</span>
            </>
          )}
        </p>
        <button type="button" className="vs-btn-soft shrink-0" onClick={addCustom}>
          + Add custom charger
        </button>
      </div>

      <div className="space-y-4">
        {products.map((raw, index) => {
          const p = resolve(raw.id);
          const qty = qtyFor(p.id);
          return (
            <section key={p.id} className="vs-panel !p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
                <div className="min-w-0 space-y-1">
                  <h3 className="vs-section-title">
                    Group {index + 1}
                    <span className="text-ink-soft font-medium"> — {p.model}</span>
                  </h3>
                  <p className="text-[12px] text-ink-soft leading-snug">
                    {qty > 0
                      ? `${qty} × ${p.outputKw} kW ${p.classification}`
                      : 'Not used — set quantity above 0 to include'}
                    {p.isCustom ? ' · custom' : ''}
                  </p>
                </div>
                <div className="vs-segment shrink-0" role="group" aria-label={`${p.model} type`}>
                  {(['AC', 'DC'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() =>
                        patchProduct(p.id, {
                          classification: t,
                          phase: t === 'AC' && p.outputKw <= 11 ? 'single' : 'three',
                        })
                      }
                      className={`vs-segment-btn ${
                        p.classification === t ? 'vs-segment-btn-active' : ''
                      }`}
                      aria-pressed={p.classification === t}
                    >
                      {t === 'AC' ? 'AC (slower)' : 'DC (faster)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-4 gap-y-5 items-start">
                {fieldsFor(p, qty).map((f) => (
                  <label key={f.key} className="vs-field-stack">
                    <FieldLabel label={f.label} hint={f.hint} />
                    {f.node}
                  </label>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
