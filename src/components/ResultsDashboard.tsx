import React, { useState } from 'react';
import type { SiteProfile, ChargerSelection, FinancialAssumptions, CalculationResults } from '../types';
import { calculateResults, formatPHP } from '../utils/calculations';
import { exportResultsCSV, exportResultsPDF } from '../utils/exportReport';
import { ChartsSection } from './ChartsSection';
import { SensitivitySection } from './SensitivitySection';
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
  AlertTriangle,
  Edit3,
} from 'lucide-react';

interface ResultsDashboardProps {
  siteProfile: SiteProfile;
  chargers: ChargerSelection;
  financials: FinancialAssumptions;
  onEditInputs: (step: number) => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  siteProfile,
  chargers,
  financials,
  onEditInputs,
}) => {
  const results: CalculationResults = calculateResults(siteProfile, chargers, financials);
  const [showMonthlyTable, setShowMonthlyTable] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExportCSV = () => {
    try {
      setExportError(null);
      exportResultsCSV(siteProfile, chargers, financials, results);
    } catch (err) {
      console.error('CSV export failed:', err);
      setExportError('CSV export failed. Please try again.');
    }
  };

  const handleExportPDF = async () => {
    setIsExportingPdf(true);
    setExportError(null);
    try {
      // Allow UI to paint the loading state before heavy PDF work
      await new Promise((resolve) => setTimeout(resolve, 30));
      exportResultsPDF(siteProfile, chargers, financials, results);
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportError('PDF export failed. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12" id="dashboard-print-area">
      <header className="vs-anim-item flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-sea mb-2 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5" /> Results dashboard
          </p>
          <h2 className="vs-step-title">EV Charging Station ROI &amp; Sizing</h2>
          <p className="vs-step-sub">
            Philippine Market Model · 5-year horizon ·{' '}
            <span className="font-mono text-ink-soft">
              {siteProfile.locationType.toUpperCase()} · {siteProfile.availableGridKw} kW grid
            </span>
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
            <span>{isExportingPdf ? 'Generating PDF...' : 'Download PDF Report'}</span>
          </button>
        </div>
      </header>

      {exportError && (
        <div className="vs-panel vs-anim-item border-danger/40 bg-danger/10 text-danger text-xs no-print">
          {exportError}
        </div>
      )}

      {results.isGridOverloaded && (
        <div className="vs-panel vs-anim-item border-danger/40 bg-danger/5 flex items-start gap-3 text-danger">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-sm block mb-0.5">
              WARNING: Grid Power Capacity Overloaded!
            </span>
            Total charger demand ({results.totalKwDemand} kW) exceeds site electrical grid limit (
            {siteProfile.availableGridKw} kW). Reduce port counts or request transformer upgrade.
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 vs-anim-item">
        <div className="vs-kpi space-y-1">
          <div className="flex justify-between items-center text-xs text-ink-soft font-medium">
            <span>Total Initial CAPEX</span>
            <DollarSign className="w-4 h-4 text-sea" />
          </div>
          <p className="text-xl lg:text-2xl font-mono font-bold text-ink">
            {formatPHP(results.totalCapex)}
          </p>
          <div className="text-[11px] text-ink-soft font-mono pt-1 border-t border-line">
            {results.isNoCapexModel
              ? 'Your equity: ₱0 (partner-funded)'
              : `Equity: ${formatPHP(results.equityInvestment)}`}
          </div>
        </div>

        <div className="vs-kpi space-y-1">
          <div className="flex justify-between items-center text-xs text-ink-soft font-medium">
            <span>{results.isNoCapexModel ? '5-Yr Operator Share' : 'Payback Period'}</span>
            <Clock className="w-4 h-4 text-sea" />
          </div>
          {results.isNoCapexModel ? (
            <>
              <p className="text-xl lg:text-2xl font-mono font-bold text-sea">
                {formatPHP(results.fiveYearOperatorProfit)}
              </p>
              <div className="text-[11px] text-ink-soft font-mono pt-1 border-t border-line">
                Your cut · {results.operatorProfitSharePercent}% of profits
              </div>
            </>
          ) : (
            <>
              <p className="text-xl lg:text-2xl font-mono font-bold text-sea">
                {results.paybackPeriodMonths !== null
                  ? `${results.paybackPeriodMonths} Mos`
                  : '> 60 Mos'}
              </p>
              <div className="text-[11px] text-ink-soft font-mono pt-1 border-t border-line">
                {results.paybackPeriodMonths !== null
                  ? `~${(results.paybackPeriodMonths / 12).toFixed(1)} Years`
                  : 'Requires price adjust'}
              </div>
            </>
          )}
        </div>

        <div className="vs-kpi space-y-1">
          <div className="flex justify-between items-center text-xs text-ink-soft font-medium">
            <span>{results.isNoCapexModel ? '5-Yr Investor Share' : '5-Year ROI %'}</span>
            <TrendingUp className="w-4 h-4 text-sea" />
          </div>
          {results.isNoCapexModel ? (
            <>
              <p className="text-xl lg:text-2xl font-mono font-bold text-warn">
                {formatPHP(results.fiveYearInvestorProfit)}
              </p>
              <div className="text-[11px] text-ink-soft font-mono pt-1 border-t border-line">
                Partner cut · {results.investorProfitSharePercent}% of profits
              </div>
            </>
          ) : (
            <>
              <p className="text-xl lg:text-2xl font-mono font-bold text-sea-deep">
                {results.fiveYearRoiPercent}%
              </p>
              <div className="text-[11px] text-ink-soft font-mono pt-1 border-t border-line">
                5-Yr Net: {formatPHP(results.monthlyBreakdown[59]?.cumulativeCashFlow || 0)}
              </div>
            </>
          )}
        </div>

        <div className="vs-kpi space-y-1">
          <div className="flex justify-between items-center text-xs text-ink-soft font-medium">
            <span>{results.isNoCapexModel ? 'Operator NPV (8%)' : '5-Yr NPV (8% Disc)'}</span>
            <Zap className="w-4 h-4 text-warn" />
          </div>
          <p className="text-xl lg:text-2xl font-mono font-bold text-warn">
            {formatPHP(results.npv)}
          </p>
          <div className="text-[11px] text-ink-soft font-mono pt-1 border-t border-line">
            {results.isNoCapexModel
              ? 'IRR N/A · zero equity outlay'
              : `IRR: ${results.irr !== null ? `${results.irr}%` : 'N/A'}`}
          </div>
        </div>
      </div>

      {results.isNoCapexModel && (
        <div className="vs-panel vs-anim-item border-sea/30 bg-sea/5 text-xs space-y-2">
          <p className="font-bold text-sm text-ink">No CAPEX · profit-share model</p>
          <p className="text-ink-soft leading-relaxed">
            Station CAPEX ({formatPHP(results.totalCapex)}) is funded by the capital partner. Monthly operating
            profit is split {results.operatorProfitSharePercent}% operator / {results.investorProfitSharePercent}%
            investor when positive; losses stay with the operator. Charts and free cash flow below show your
            operator share only.
          </p>
        </div>
      )}

      <section className="vs-panel vs-anim-item space-y-4">
        <h3 className="vs-section-title border-b border-line pb-3 flex items-center gap-2">
          <BatteryCharging className="w-5 h-5 text-sea" /> Charger Sizing &amp; Power Demand Summary
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="vs-panel-quiet space-y-2">
            <span className="text-xs text-ink-soft font-bold">Selected Charger Mix</span>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between font-mono">
                <span>AC Level 2 ({chargers.acPowerKw}kW):</span>
                <span className="font-bold text-sea">{chargers.acLevel2Ports} Ports</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>DC Fast ({chargers.dcPowerKw}kW):</span>
                <span className="font-bold text-sea-deep">{chargers.dcFastPorts} Ports</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>DC Ultra ({chargers.dcUltraPowerKw}kW):</span>
                <span className="font-bold text-warn">{chargers.dcUltraFastPorts} Ports</span>
              </div>
            </div>
          </div>

          <div className="vs-panel-quiet space-y-2">
            <span className="text-xs text-ink-soft font-bold">Grid Electrical Load</span>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span>Peak Load Demand:</span>
                <span className="font-bold text-ink">{results.totalKwDemand} kW</span>
              </div>
              <div className="flex justify-between">
                <span>Available Grid:</span>
                <span className="font-bold text-ink-soft">{results.availableGridKw} kW</span>
              </div>
              <div className="flex justify-between border-t border-line pt-1">
                <span>Grid Capacity Utilization:</span>
                <span
                  className={`font-bold ${
                    results.isGridOverloaded ? 'text-danger' : 'text-sea'
                  }`}
                >
                  {results.gridUtilizationPercent}%
                </span>
              </div>
            </div>
          </div>

          <div className="vs-panel-quiet space-y-2">
            <span className="text-xs text-ink-soft font-bold">Daily Throughput &amp; Traffic</span>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span>EV Traffic Demand:</span>
                <span>{results.trafficDemandSessionsPerDay} EV sessions/day</span>
              </div>
              <div className="flex justify-between">
                <span>Max Station Capacity:</span>
                <span>{results.expectedDailySessions} sessions/day</span>
              </div>
              <div className="flex justify-between border-t border-line pt-1">
                <span>Max Daily kWh:</span>
                <span className="font-bold text-sea">{results.maxDailyKwhCapacity} kWh/day</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="vs-anim-item">
        <ChartsSection results={results} />
      </div>

      <div className="vs-anim-item">
        <SensitivitySection
          siteProfile={siteProfile}
          chargers={chargers}
          financials={financials}
        />
      </div>

      <section className="vs-panel vs-anim-item space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-3">
          <div>
            <h3 className="vs-section-title">5-Year Annual Financial Schedule</h3>
            <p className="vs-hint">
              Summarized net operating incomes and free cash flows per year.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowMonthlyTable(!showMonthlyTable)}
            className="vs-btn-soft shrink-0"
          >
            <span>{showMonthlyTable ? 'Hide 60-Month Detail' : 'Show 60-Month Detail'}</span>
            {showMonthlyTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-mist/60 text-ink-soft font-bold border-b border-line">
                <th className="p-3">Year</th>
                <th className="p-3">Util %</th>
                <th className="p-3">Energy (kWh)</th>
                <th className="p-3">Gross Revenue</th>
                <th className="p-3">Electricity Cost</th>
                <th className="p-3">OPEX</th>
                <th className="p-3">Debt Service</th>
                <th className="p-3">
                  {results.isNoCapexModel ? 'Operator Share' : 'Free Cash Flow'}
                </th>
                <th className="p-3 text-right">Cumulative Cash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-mono">
              {results.yearlyBreakdown.map((y) => (
                <tr key={y.year} className="hover:bg-mist/40 transition-colors">
                  <td className="p-3 font-bold text-ink">Year {y.year}</td>
                  <td className="p-3 text-sea">{y.utilizationPercent}%</td>
                  <td className="p-3 text-ink-soft">{y.kwhDelivered.toLocaleString()}</td>
                  <td className="p-3 text-sea font-bold">{formatPHP(y.grossRevenue)}</td>
                  <td className="p-3 text-warn">{formatPHP(y.electricityCost)}</td>
                  <td className="p-3 text-ink-soft">{formatPHP(y.opexTotal)}</td>
                  <td className="p-3 text-danger">{formatPHP(y.debtService)}</td>
                  <td className="p-3 font-bold text-sea-deep">{formatPHP(y.freeCashFlow)}</td>
                  <td className="p-3 text-right font-bold text-ink">
                    {formatPHP(y.cumulativeCashFlow)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showMonthlyTable && (
          <div className="pt-4 border-t border-line space-y-3">
            <h4 className="text-xs font-bold text-ink">60-Month Granular Schedule</h4>
            <div className="overflow-x-auto max-h-96 border border-line rounded-md">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 bg-mist text-ink-soft font-bold border-b border-line">
                  <tr>
                    <th className="p-2">Month</th>
                    <th className="p-2">Util %</th>
                    <th className="p-2">kWh</th>
                    <th className="p-2">Revenue</th>
                    <th className="p-2">Elec Cost</th>
                    <th className="p-2">OPEX</th>
                    <th className="p-2">Debt</th>
                    {results.isNoCapexModel && (
                      <>
                        <th className="p-2">Op. Profit</th>
                        <th className="p-2">Operator</th>
                        <th className="p-2">Investor</th>
                      </>
                    )}
                    <th className="p-2">Net Cash</th>
                    <th className="p-2 text-right">Cumulative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line font-mono text-[11px]">
                  {results.monthlyBreakdown.map((m) => (
                    <tr key={m.month} className="hover:bg-mist/40">
                      <td className="p-2 text-ink-soft">M{m.month}</td>
                      <td className="p-2 text-sea">{m.utilizationPercent}%</td>
                      <td className="p-2 text-ink-soft">{m.kwhDelivered.toLocaleString()}</td>
                      <td className="p-2 text-sea">{formatPHP(m.revenue)}</td>
                      <td className="p-2 text-warn">{formatPHP(m.electricityCost)}</td>
                      <td className="p-2 text-ink-soft">{formatPHP(m.opex)}</td>
                      <td className="p-2 text-danger">{formatPHP(m.debtService)}</td>
                      {results.isNoCapexModel && (
                        <>
                          <td className="p-2 text-ink-soft">{formatPHP(m.operatingProfit)}</td>
                          <td className="p-2 text-sea">{formatPHP(m.operatorShare)}</td>
                          <td className="p-2 text-warn">{formatPHP(m.investorShare)}</td>
                        </>
                      )}
                      <td className="p-2 font-bold text-sea-deep">{formatPHP(m.netCashFlow)}</td>
                      <td className="p-2 text-right font-bold text-ink">
                        {formatPHP(m.cumulativeCashFlow)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
