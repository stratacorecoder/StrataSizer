import React, { useState } from 'react';
import type { SiteProfile, ChargerSelection, FinancialAssumptions, CalculationResults } from '../types';
import { calculateResults, formatPHP } from '../utils/calculations';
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
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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

  // CSV Export utility function
  const handleExportCSV = () => {
    const headers = [
      'Month',
      'Utilization (%)',
      'Energy Delivered (kWh)',
      'Gross Revenue (PHP)',
      'Electricity Cost (PHP)',
      'OPEX (PHP)',
      'Debt Service (PHP)',
      'Net Cash Flow (PHP)',
      'Cumulative Cash Flow (PHP)',
    ];

    const rows = results.monthlyBreakdown.map((m) => [
      m.month,
      m.utilizationPercent,
      m.kwhDelivered,
      m.revenue,
      m.electricityCost,
      m.opex,
      m.debtService,
      m.netCashFlow,
      m.cumulativeCashFlow,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `EVCS_Financial_Schedule_${siteProfile.locationType}_5Yr.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF Export utility function
  const handleExportPDF = async () => {
    setIsExportingPdf(true);
    const element = document.getElementById('dashboard-print-area');
    if (!element) {
      setIsExportingPdf(false);
      return;
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 1.5,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`VoltSizer_EVCS_ROI_Report_${siteProfile.locationType}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12" id="dashboard-print-area">
      {/* Top Banner & Quick Actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Results Dashboard
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Site: {siteProfile.locationType.toUpperCase()} | Grid: {siteProfile.availableGridKw} kW
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
            EV Charging Station ROI & Sizing Analysis
          </h2>
          <p className="text-xs text-slate-500">
            Philippine Market Model | Financial Horizon: 5 Years (60 Months)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 no-print w-full md:w-auto justify-end">
          <button
            onClick={() => onEditInputs(1)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl transition-all shadow-2xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Inputs</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl transition-all shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={isExportingPdf}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/20 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isExportingPdf ? 'Generating PDF...' : 'Download PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* Grid Capacity Warning Badge if overloaded */}
      {results.isGridOverloaded && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center space-x-3 text-rose-900">
          <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 animate-bounce" />
          <div className="text-xs">
            <span className="font-bold text-sm block text-rose-700">
              WARNING: Grid Power Capacity Overloaded!
            </span>
            Total charger demand ({results.totalKwDemand} kW) exceeds site electrical grid limit ({siteProfile.availableGridKw} kW). Reduce port counts or request transformer upgrade.
          </div>
        </div>
      )}

      {/* Primary KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total CAPEX */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500 font-medium">
            <span>Total Initial CAPEX</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl lg:text-2xl font-mono font-bold text-slate-900">
            {formatPHP(results.totalCapex)}
          </p>
          <div className="text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-100">
            Equity: {formatPHP(results.equityInvestment)}
          </div>
        </div>

        {/* Payback Period */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500 font-medium">
            <span>Payback Period</span>
            <Clock className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-xl lg:text-2xl font-mono font-bold text-teal-700">
            {results.paybackPeriodMonths !== null ? `${results.paybackPeriodMonths} Mos` : '> 60 Mos'}
          </p>
          <div className="text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-100">
            {results.paybackPeriodMonths !== null
              ? `~${(results.paybackPeriodMonths / 12).toFixed(1)} Years`
              : 'Requires price adjust'}
          </div>
        </div>

        {/* 5-Year ROI % */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500 font-medium">
            <span>5-Year ROI %</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl lg:text-2xl font-mono font-bold text-emerald-700">
            {results.fiveYearRoiPercent}%
          </p>
          <div className="text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-100">
            5-Yr Net: {formatPHP(results.monthlyBreakdown[59]?.cumulativeCashFlow || 0)}
          </div>
        </div>

        {/* 5-Year NPV & IRR */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500 font-medium">
            <span>5-Yr NPV (8% Disc)</span>
            <Zap className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl lg:text-2xl font-mono font-bold text-amber-700">
            {formatPHP(results.npv)}
          </p>
          <div className="text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-100">
            IRR: {results.irr !== null ? `${results.irr}%` : 'N/A'}
          </div>
        </div>
      </div>

      {/* Sizing Recommendation & Grid Demand Summary Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <BatteryCharging className="w-5 h-5 text-emerald-600" /> Charger Sizing & Power Demand Summary
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50/80 border border-slate-200 p-4 rounded-xl space-y-2">
            <span className="text-xs text-slate-600 font-bold">Selected Charger Mix</span>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between font-mono">
                <span>AC Level 2 ({chargers.acPowerKw}kW):</span>
                <span className="font-bold text-emerald-700">{chargers.acLevel2Ports} Ports</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>DC Fast ({chargers.dcPowerKw}kW):</span>
                <span className="font-bold text-teal-700">{chargers.dcFastPorts} Ports</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>DC Ultra ({chargers.dcUltraPowerKw}kW):</span>
                <span className="font-bold text-amber-700">{chargers.dcUltraFastPorts} Ports</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50/80 border border-slate-200 p-4 rounded-xl space-y-2">
            <span className="text-xs text-slate-600 font-bold">Grid Electrical Load</span>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span>Peak Load Demand:</span>
                <span className="font-bold text-slate-900">{results.totalKwDemand} kW</span>
              </div>
              <div className="flex justify-between">
                <span>Available Grid:</span>
                <span className="font-bold text-slate-700">{results.availableGridKw} kW</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1">
                <span>Grid Capacity Utilization:</span>
                <span
                  className={`font-bold ${
                    results.isGridOverloaded ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {results.gridUtilizationPercent}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50/80 border border-slate-200 p-4 rounded-xl space-y-2">
            <span className="text-xs text-slate-600 font-bold">Daily Throughput & Traffic</span>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span>EV Traffic Demand:</span>
                <span>{results.trafficDemandSessionsPerDay} EV sessions/day</span>
              </div>
              <div className="flex justify-between">
                <span>Max Station Capacity:</span>
                <span>{results.expectedDailySessions} sessions/day</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1">
                <span>Max Daily kWh:</span>
                <span className="font-bold text-emerald-700">{results.maxDailyKwhCapacity} kWh/day</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Recharts Charts Section */}
      <ChartsSection results={results} />

      {/* Live 2-Variable Sensitivity Heatmap Section */}
      <SensitivitySection
        siteProfile={siteProfile}
        chargers={chargers}
        financials={financials}
      />

      {/* 5-Year Financial Schedule Table (Expandable) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">5-Year Annual Financial Schedule</h3>
            <p className="text-xs text-slate-500">
              Summarized net operating incomes and free cash flows per year.
            </p>
          </div>

          <button
            onClick={() => setShowMonthlyTable(!showMonthlyTable)}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl transition-all"
          >
            <span>{showMonthlyTable ? 'Hide 60-Month Detail' : 'Show 60-Month Detail'}</span>
            {showMonthlyTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Yearly Summary Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="p-3">Year</th>
                <th className="p-3">Util %</th>
                <th className="p-3">Energy (kWh)</th>
                <th className="p-3">Gross Revenue</th>
                <th className="p-3">Electricity Cost</th>
                <th className="p-3">OPEX</th>
                <th className="p-3">Debt Service</th>
                <th className="p-3">Free Cash Flow</th>
                <th className="p-3 text-right">Cumulative Cash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {results.yearlyBreakdown.map((y) => (
                <tr key={y.year} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-bold text-slate-900">Year {y.year}</td>
                  <td className="p-3 text-teal-700">{y.utilizationPercent}%</td>
                  <td className="p-3 text-slate-600">{y.kwhDelivered.toLocaleString()}</td>
                  <td className="p-3 text-emerald-700 font-bold">{formatPHP(y.grossRevenue)}</td>
                  <td className="p-3 text-amber-700">{formatPHP(y.electricityCost)}</td>
                  <td className="p-3 text-slate-600">{formatPHP(y.opexTotal)}</td>
                  <td className="p-3 text-rose-600">{formatPHP(y.debtService)}</td>
                  <td className="p-3 font-bold text-emerald-700">{formatPHP(y.freeCashFlow)}</td>
                  <td className="p-3 text-right font-bold text-slate-900">
                    {formatPHP(y.cumulativeCashFlow)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 60-Month Detail Table if expanded */}
        {showMonthlyTable && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-bold text-slate-800">60-Month Granular Schedule</h4>
            <div className="overflow-x-auto max-h-96 border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2">Month</th>
                    <th className="p-2">Util %</th>
                    <th className="p-2">kWh</th>
                    <th className="p-2">Revenue</th>
                    <th className="p-2">Elec Cost</th>
                    <th className="p-2">OPEX</th>
                    <th className="p-2">Debt</th>
                    <th className="p-2">Net Cash</th>
                    <th className="p-2 text-right">Cumulative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {results.monthlyBreakdown.map((m) => (
                    <tr key={m.month} className="hover:bg-slate-50">
                      <td className="p-2 text-slate-700">M{m.month}</td>
                      <td className="p-2 text-teal-700">{m.utilizationPercent}%</td>
                      <td className="p-2 text-slate-600">{m.kwhDelivered.toLocaleString()}</td>
                      <td className="p-2 text-emerald-700">{formatPHP(m.revenue)}</td>
                      <td className="p-2 text-amber-700">{formatPHP(m.electricityCost)}</td>
                      <td className="p-2 text-slate-600">{formatPHP(m.opex)}</td>
                      <td className="p-2 text-rose-600">{formatPHP(m.debtService)}</td>
                      <td className="p-2 font-bold text-emerald-700">{formatPHP(m.netCashFlow)}</td>
                      <td className="p-2 text-right font-bold text-slate-900">
                        {formatPHP(m.cumulativeCashFlow)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
