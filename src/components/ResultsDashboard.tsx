import React, { useState } from 'react';
import type { ClientEstimatorInputs, ClientEstimatorResults } from '../types/clientEstimator';
import { calculateClientEstimator, formatPHP } from '../utils/clientEstimator';
import { USE_CASE_PRESETS } from '../constants/clientEstimatorPresets';
import { exportClientEstimatorCSV, exportClientEstimatorPDF } from '../utils/exportReport';
import { ClientSummaryCharts } from './charts/ClientSummaryCharts';
import { KpiStatCard } from './KpiStatCard';
import {
  TrendingUp,
  DollarSign,
  Clock,
  Zap,
  BatteryCharging,
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  Edit3,
  BarChart3,
} from 'lucide-react';

interface ResultsDashboardProps {
  inputs: ClientEstimatorInputs;
  onEditInputs: (step: number) => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ inputs, onEditInputs }) => {
  const results: ClientEstimatorResults = calculateClientEstimator(inputs);
  const [showNumbers, setShowNumbers] = useState(false);
  const [showMonthlyTable, setShowMonthlyTable] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const useCaseMeta = USE_CASE_PRESETS[inputs.useCase];

  const handleExportCSV = () => {
    try {
      setExportError(null);
      exportClientEstimatorCSV(inputs, results);
    } catch (err) {
      console.error('CSV export failed:', err);
      setExportError('CSV export failed. Please try again.');
    }
  };

  const handleExportPDF = async () => {
    setIsExportingPdf(true);
    setExportError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 30));
      exportClientEstimatorPDF(inputs, results);
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportError('PDF export failed. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const paybackMonths =
    inputs.site.mode === 'Standalone'
      ? results.site.standalonePaybackMonths
      : results.site.selectedModePaybackMonths;
  const paybackYears =
    inputs.site.mode === 'Standalone'
      ? results.site.standalonePaybackYears
      : results.site.selectedModePaybackYears;

  return (
    <div className="vs-step-body pb-4" id="dashboard-print-area">
      <header className="vs-anim-item flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
        <div>
          <p className="vs-section-kicker text-ink-soft flex items-center gap-2">
            <BarChart3 className="w-3 h-3" /> Step 4 of 4 — Summary
          </p>
          <h2 className="vs-step-title">Your business case at a glance</h2>
          <p className="vs-step-sub">
            {useCaseMeta.name}
            {inputs.site.mode === 'Shared' ? ' · Shared with host' : ' · You keep all profit'} ·
            visual summary
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print w-full md:w-auto justify-end">
          <button type="button" onClick={() => onEditInputs(1)} className="vs-btn-ghost text-xs px-3.5 py-2">
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Inputs</span>
          </button>
          <button type="button" onClick={handleExportCSV} className="vs-btn-soft">
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            disabled={isExportingPdf}
            className="vs-btn-primary text-xs px-4 py-2 disabled:opacity-60 disabled:cursor-wait"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isExportingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </header>

      {exportError && (
        <div className="vs-panel vs-anim-item border-danger/40 bg-danger/10 text-danger text-xs no-print">
          {exportError}
        </div>
      )}

      <section className="vs-step-section vs-anim-item">
        <div className="vs-kpi-row">
          <KpiStatCard
            label="Total investment"
            value={formatPHP(results.site.totalSiteCapex)}
            footnote={`Chargers ${formatPHP(results.totals.chargerCapex)} + site setup ${formatPHP(inputs.site.sharedSiteCapex)}`}
            icon={DollarSign}
            scrollToId="summary-capex"
            actionLabel="View CAPEX chart"
          />
          <KpiStatCard
            label="Time to recover investment"
            value={paybackMonths === 0 ? 'N/A' : `${paybackMonths.toFixed(1)} months`}
            footnote={`About ${paybackYears === 0 ? 'N/A' : `${paybackYears.toFixed(1)} years`}`}
            tone="accent"
            icon={Clock}
            scrollToId="summary-payback"
            actionLabel="View payback chart"
          />
          <KpiStatCard
            label="Monthly operating profit"
            value={formatPHP(results.site.siteOperatingProfit)}
            footnote={`Your share: ${formatPHP(results.site.selectedModeOperatorProfit)}`}
            tone="accent"
            icon={TrendingUp}
            scrollToId="summary-monthly-pnl"
            actionLabel="View P&L chart"
          />
          <KpiStatCard
            label="Recovery goal"
            value={formatPHP(results.site.recoveryTarget)}
            footnote={
              inputs.site.mode === 'Shared'
                ? `Phase switch mo: ${results.timelineSummary.phaseSwitchMonth || 'none'}`
                : `Standalone to target: ${results.site.standaloneRecoveryMonths.toFixed(1)} mo`
            }
            tone="warn"
            icon={Zap}
            iconClassName="text-warn"
            scrollToId="summary-payback"
            actionLabel="View cash flow"
          />
        </div>
      </section>

      <div className="vs-anim-item">
        <ClientSummaryCharts inputs={inputs} results={results} />
      </div>

      <section className="vs-panel vs-anim-item space-y-4 no-print">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-3">
          <div>
            <h3 className="vs-section-title flex items-center gap-2">
              <BatteryCharging className="w-4 h-4 text-sea" /> Detailed numbers
            </h3>
            <p className="vs-hint">Tables for site summary, charger groups, and 60-month timeline.</p>
          </div>
          <button type="button" onClick={() => setShowNumbers(!showNumbers)} className="vs-btn-soft shrink-0">
            <span>{showNumbers ? 'Hide numbers' : 'Show numbers'}</span>
            {showNumbers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showNumbers && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="vs-panel-quiet space-y-2">
                <span className="text-xs text-ink-soft font-bold">Charger counts</span>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span>Total</span>
                    <span className="font-bold text-sea">{results.site.totalChargers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>AC</span>
                    <span>{results.site.acChargers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>DC</span>
                    <span>{results.site.dcChargers}</span>
                  </div>
                </div>
              </div>
              <div className="vs-panel-quiet space-y-2">
                <span className="text-xs text-ink-soft font-bold">Energy</span>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span>Daily kWh (adj.)</span>
                    <span>{results.site.siteDailyKwhAdjusted.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly kWh</span>
                    <span className="font-bold text-sea">
                      {results.site.siteMonthlyKwh.toLocaleString(undefined, {
                        maximumFractionDigits: 1,
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="vs-panel-quiet space-y-2">
                <span className="text-xs text-ink-soft font-bold">Monthly P&amp;L</span>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span>Revenue</span>
                    <span className="text-sea">{formatPHP(results.site.totalMonthlyRevenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cost</span>
                    <span className="text-warn">{formatPHP(results.site.totalMonthlyCost)}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-1">
                    <span>Profit</span>
                    <span className="font-bold text-sea-deep">
                      {formatPHP(results.site.siteOperatingProfit)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-mist/60 text-ink-soft font-bold border-b border-line">
                    <th className="p-3">Group</th>
                    <th className="p-3">Monthly kWh</th>
                    <th className="p-3">Revenue / Mo</th>
                    <th className="p-3">Elec Cost</th>
                    <th className="p-3">Var OPEX</th>
                    <th className="p-3">Gross Contrib</th>
                    <th className="p-3 text-right">Group CAPEX</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line font-mono">
                  {results.groups.map((g) => (
                    <tr key={g.name} className="hover:bg-mist/40">
                      <td className="p-3 font-bold text-ink">{g.name}</td>
                      <td className="p-3">{g.monthlyKwh.toFixed(1)}</td>
                      <td className="p-3 text-sea">{formatPHP(g.revenuePerMo)}</td>
                      <td className="p-3 text-warn">{formatPHP(g.elecCostPerMo)}</td>
                      <td className="p-3">{formatPHP(g.varOpexPerMo)}</td>
                      <td className="p-3 text-sea-deep font-bold">{formatPHP(g.grossContribPerMo)}</td>
                      <td className="p-3 text-right">{formatPHP(g.groupCapex)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h4 className="text-sm font-semibold text-ink">60-Month Timeline</h4>
                <p className="vs-hint">
                  Operator CF to target:{' '}
                  {results.timelineSummary.operatorPaybackToTargetYears === 0
                    ? 'N/A / not reached'
                    : `${results.timelineSummary.operatorPaybackToTargetYears.toFixed(2)} yrs`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMonthlyTable(!showMonthlyTable)}
                className="vs-btn-soft shrink-0 text-xs"
              >
                <span>{showMonthlyTable ? 'Hide month detail' : 'Show month detail'}</span>
                {showMonthlyTable ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {showMonthlyTable && (
              <div className="overflow-x-auto max-h-96 border border-line rounded-md">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="sticky top-0 bg-mist text-ink-soft font-bold border-b border-line">
                    <tr>
                      <th className="p-2">Month</th>
                      <th className="p-2">Phase</th>
                      <th className="p-2">Share</th>
                      <th className="p-2">Site Profit</th>
                      <th className="p-2">Operator CF</th>
                      <th className="p-2">Cumulative</th>
                      <th className="p-2 text-right">Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line font-mono text-[11px]">
                    {results.timeline.map((m) => (
                      <tr key={m.month} className="hover:bg-mist/40">
                        <td className="p-2 text-ink-soft">M{m.month}</td>
                        <td className="p-2 text-sea">{m.phaseLabel}</td>
                        <td className="p-2">{(m.operatorShareFraction * 100).toFixed(0)}%</td>
                        <td className="p-2">{formatPHP(m.siteOperatingProfit)}</td>
                        <td className="p-2 text-sea">{formatPHP(m.operatorCashFlow)}</td>
                        <td className="p-2 font-bold">{formatPHP(m.cumulativeOperatorCf)}</td>
                        <td className="p-2 text-right">{(m.recoveryProgress * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
