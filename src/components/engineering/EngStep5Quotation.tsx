import React from 'react';
import type { EngineeringProject, QuoteViewRole, ProjectStatus } from '../../types/engineeringSizer';
import type { EngineeringResults } from '../../types/engineeringSizer';
import { formatPHP } from '../../utils/clientEstimator';
import {
  exportEngineeringBoqCsv,
  exportEngineeringLoadScheduleCsv,
  exportEngineeringQuotationPdf,
  exportEngineeringTechnicalReportPdf,
} from '../../utils/exportEngineering';

interface Props {
  project: EngineeringProject;
  onChange: (p: EngineeringProject) => void;
  results: EngineeringResults;
}

export const EngStep5Quotation: React.FC<Props> = ({ project, onChange, results }) => {
  const c = project.commercial;
  const q = results.quotation;
  const role = c.viewRole;
  const showCost = role === 'admin' || role === 'estimator';
  const showMarkup = role === 'admin' || role === 'estimator';
  const clientView = role === 'client';

  const patchCommercial = (patch: Partial<typeof c>) =>
    onChange({
      ...project,
      commercial: { ...c, ...patch },
      meta: { ...project.meta, updatedAt: new Date().toISOString() },
    });

  const patchMeta = (patch: Partial<typeof project.meta>) =>
    onChange({
      ...project,
      meta: { ...project.meta, ...patch, updatedAt: new Date().toISOString() },
    });

  const rows: Array<{ label: string; value: number; internal?: boolean }> = [
    { label: 'Charger equipment', value: q.chargerEquipment },
    { label: 'Electrical materials', value: q.electricalMaterials },
    { label: 'Civil & mechanical works', value: q.civilMechanical },
    { label: 'Installation labor', value: q.installationLabor },
    { label: 'Engineering', value: q.engineering },
    { label: 'Software & integration', value: q.softwareIntegration },
    { label: 'Testing & commissioning', value: q.testingCommissioning },
    { label: 'Freight & logistics', value: q.freightLogistics },
    { label: 'Contingency', value: q.contingency, internal: true },
    { label: 'Contractor markup', value: q.contractorMarkup, internal: true },
    { label: 'Discount', value: -q.discount, internal: true },
    { label: 'VAT', value: q.vat },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="vs-section-kicker">Step 5 of 5 — Quote &amp; payback</p>
        <h2 className="vs-step-title">Your preliminary quote</h2>
        <p className="vs-step-sub">
          Here’s your preliminary investment and how long until ROI — using the same payback math as
          the Business Case tool.
        </p>
      </header>

      {results.incomplete && (
        <div className="rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">
          Incomplete inputs — quotation totals are held at zero until required fields are filled:{' '}
          {results.incompleteReasons.join('; ')}
        </div>
      )}

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="vs-kpi space-y-1">
          <p className="text-[11px] text-ink-soft font-medium">Time to recover investment</p>
          <p className="text-lg font-mono font-bold text-sea">
            {!results.payback.hasChargers || results.payback.paybackMonths <= 0
              ? 'N/A'
              : `${results.payback.paybackMonths.toFixed(1)} months`}
          </p>
          <p className="text-[11px] text-ink-soft font-mono border-t border-line pt-1">
            About{' '}
            {!results.payback.hasChargers || results.payback.paybackYears <= 0
              ? 'N/A'
              : `${results.payback.paybackYears.toFixed(1)} years`}{' '}
            · {results.payback.mode === 'Shared' ? 'shared site' : 'you keep profit'}
          </p>
        </div>
        <div className="vs-kpi space-y-1">
          <p className="text-[11px] text-ink-soft font-medium">Monthly operating profit</p>
          <p className="text-lg font-mono font-bold text-ink">
            {formatPHP(results.payback.siteOperatingProfit)}
          </p>
          <p className="text-[11px] text-ink-soft font-mono border-t border-line pt-1">
            Your share: {formatPHP(results.payback.selectedModeOperatorProfit)}
          </p>
        </div>
        <div className="vs-kpi space-y-1">
          <p className="text-[11px] text-ink-soft font-medium">Total investment (model)</p>
          <p className="text-lg font-mono font-bold text-ink">
            {formatPHP(results.payback.totalSiteCapex)}
          </p>
          <p className="text-[11px] text-ink-soft font-mono border-t border-line pt-1">
            Chargers {formatPHP(results.payback.chargerCapex)}
          </p>
        </div>
        <div className="vs-kpi space-y-1">
          <p className="text-[11px] text-ink-soft font-medium">Recovery goal</p>
          <p className="text-lg font-mono font-bold text-warn">
            {results.payback.operatorPaybackToTargetYears <= 0
              ? 'N/A'
              : `${results.payback.operatorPaybackToTargetYears.toFixed(2)} yrs`}
          </p>
          <p className="text-[11px] text-ink-soft font-mono border-t border-line pt-1">
            Target {formatPHP(results.payback.recoveryTarget)}
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="vs-section-title">Prices that drive payback</h3>
        <p className="text-[11px] text-ink-soft">
          Same numbers as the Business Case tool. Change them here if this site’s rates are
          different.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <label className="block space-y-1">
            <span className="vs-label !mb-0">Operating mode</span>
            <select
              className="vs-select"
              value={project.financialAssumptions.mode}
              onChange={(e) =>
                onChange({
                  ...project,
                  financialAssumptions: {
                    ...project.financialAssumptions,
                    mode: e.target.value as 'Standalone' | 'Shared',
                  },
                })
              }
            >
              <option value="Shared">Shared</option>
              <option value="Standalone">Standalone</option>
            </select>
          </label>
          {(
            [
              ['Electricity (₱/kWh)', 'electricityCostPerKwh'],
              ['Selling tariff (₱/kWh)', 'sellingTariffPerKwh'],
              ['Variable OPEX (₱/kWh)', 'variableOpexPerKwh'],
              ['Fixed OPEX / mo (₱)', 'fixedSiteOpex'],
              ['Phase 1 share', 'phase1Share'],
              ['Recovery multiple', 'recoveryMultiple'],
            ] as const
          ).map(([label, key]) => (
            <label key={key} className="block space-y-1">
              <span className="vs-label !mb-0">{label}</span>
              <input
                type="number"
                step="0.01"
                className="vs-input font-mono"
                value={project.financialAssumptions[key]}
                onChange={(e) =>
                  onChange({
                    ...project,
                    financialAssumptions: {
                      ...project.financialAssumptions,
                      [key]: Number(e.target.value),
                    },
                  })
                }
              />
            </label>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block space-y-1">
          <span className="vs-label !mb-0">View role</span>
          <select
            className="vs-select"
            value={c.viewRole}
            onChange={(e) => patchCommercial({ viewRole: e.target.value as QuoteViewRole })}
          >
            <option value="engineer">Engineer</option>
            <option value="estimator">Estimator</option>
            <option value="sales">Sales</option>
            <option value="client">Client view</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Project status</span>
          <select
            className="vs-select"
            value={project.meta.status}
            onChange={(e) => patchMeta({ status: e.target.value as ProjectStatus })}
          >
            <option value="draft">Draft</option>
            <option value="technical_review">For technical review</option>
            <option value="commercial_review">For commercial review</option>
            <option value="approved">Approved</option>
            <option value="issued">Issued</option>
            <option value="superseded">Superseded</option>
          </select>
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Prepared by</span>
          <input
            className="vs-input"
            value={project.meta.preparedBy}
            onChange={(e) => patchMeta({ preparedBy: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Reviewed by</span>
          <input
            className="vs-input"
            value={project.meta.reviewedBy}
            onChange={(e) => patchMeta({ reviewedBy: e.target.value })}
          />
        </label>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(
          [
            ['Material markup (%)', 'materialMarkup'],
            ['Labor markup (%)', 'laborMarkup'],
            ['Overall margin (%)', 'overallMargin'],
            ['Discount (%)', 'discountPct'],
            ['Contingency (%)', 'contingencyPct'],
            ['VAT rate (%)', 'vatPct'],
          ] as const
        ).map(([label, key]) => (
          <label key={key} className="block space-y-1">
            <span className="vs-label !mb-0">{label}</span>
            <input
              type="number"
              step="0.1"
              className="vs-input font-mono"
              value={Number(((c[key] as number) * 100).toFixed(2))}
              onChange={(e) => patchCommercial({ [key]: Number(e.target.value) / 100 })}
            />
          </label>
        ))}
        {(
          [
            ['Mobilization fee', 'mobilizationFee'],
            ['Shipping cost', 'shippingCost'],
            ['Validity (days)', 'quotationValidityDays'],
            ['Warranty (years)', 'warrantyPeriodYears'],
          ] as const
        ).map(([label, key]) => (
          <label key={key} className="block space-y-1">
            <span className="vs-label !mb-0">{label}</span>
            <input
              type="number"
              className="vs-input font-mono"
              value={c[key] as number}
              onChange={(e) => patchCommercial({ [key]: Number(e.target.value) })}
            />
          </label>
        ))}
      </section>

      <section className="vs-panel !p-4 space-y-2">
        <h3 className="vs-section-title">
          Quotation summary — {results.selected?.name ?? 'No option'}
        </h3>
        {rows.map((r) => {
          if (clientView && r.internal) return null;
          if (!showMarkup && r.internal) return null;
          return (
            <div
              key={r.label}
              className="flex justify-between text-sm border-b border-line py-1.5"
            >
              <span className="text-ink-soft">{r.label}</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatPHP(r.value)}
              </span>
            </div>
          );
        })}
        <div className="flex justify-between text-base pt-2">
          <span className="font-semibold">Grand total</span>
          <span className="font-mono font-bold text-sea tabular-nums">
            {formatPHP(q.grandTotal)}
          </span>
        </div>
        {showCost && (
          <p className="text-xs text-ink-soft pt-1">
            Cost basis (internal): {formatPHP(q.costBasis)} · Selling price:{' '}
            {formatPHP(q.sellingPrice)}
          </p>
        )}
        <p className="text-[11px] text-ink-soft pt-2">
          Payment terms: {c.paymentTerms} · Validity {c.quotationValidityDays} days · Lead time{' '}
          {c.deliveryLeadTimeWeeks} weeks
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {results.options.map((opt) => (
          <div
            key={opt.id}
            className={`vs-panel-quiet ${
              project.selectedOptionId === opt.id ? 'ring-1 ring-sea' : ''
            }`}
          >
            <p className="text-sm font-semibold">{opt.name}</p>
            <p className="text-[11px] text-ink-soft mt-1">{opt.description}</p>
            <p className="font-mono text-xs mt-2">
              {opt.chargerCount} chargers · {opt.ports} ports · {opt.dayConnectedKva} kVA
            </p>
            <p className="font-mono text-xs text-sea mt-1">
              Charger CAPEX {formatPHP(opt.totalCapexChargers)}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h3 className="vs-section-title">Exports</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="vs-btn-primary text-xs"
            onClick={() => exportEngineeringQuotationPdf(project, results, true)}
          >
            Client Quotation PDF
          </button>
          <button
            type="button"
            className="vs-btn-ghost text-xs"
            onClick={() => exportEngineeringQuotationPdf(project, results, false)}
          >
            Internal Quotation PDF
          </button>
          <button
            type="button"
            className="vs-btn-ghost text-xs"
            onClick={() => exportEngineeringTechnicalReportPdf(project, results)}
          >
            Technical Calculation Report
          </button>
          <button
            type="button"
            className="vs-btn-soft"
            onClick={() => exportEngineeringBoqCsv(project, results)}
          >
            BOQ CSV
          </button>
          <button
            type="button"
            className="vs-btn-soft"
            onClick={() => exportEngineeringLoadScheduleCsv(project, results)}
          >
            Load Schedule CSV
          </button>
        </div>
        <p className="text-[11px] text-ink-soft leading-relaxed border border-line rounded-xl p-3">
          Preliminary design and budgetary quotation. Final conductor sizing, protection
          coordination, fault-level verification, utility approval, and site-specific engineering
          remain subject to detailed design and site validation.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Technical notes</span>
          <textarea
            className="vs-input min-h-24"
            value={project.meta.notesTechnical}
            onChange={(e) => patchMeta({ notesTechnical: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="vs-label !mb-0">Client-facing notes</span>
          <textarea
            className="vs-input min-h-24"
            value={project.meta.notesClient}
            onChange={(e) => patchMeta({ notesClient: e.target.value })}
          />
        </label>
      </section>
    </div>
  );
};
