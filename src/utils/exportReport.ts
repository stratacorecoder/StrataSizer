import jsPDF from 'jspdf';
import type { ClientEstimatorInputs, ClientEstimatorResults } from '../types/clientEstimator';
import { USE_CASE_PRESETS } from '../constants/clientEstimatorPresets';

const ORANGE: [number, number, number] = [240, 124, 35];
const DARK: [number, number, number] = [18, 18, 18];
const MUTED: [number, number, number] = [110, 110, 108];
const INK: [number, number, number] = [28, 28, 28];
const LINE: [number, number, number] = [228, 228, 224];

function pdfMoney(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}PHP ${Math.round(Math.abs(amount)).toLocaleString('en-US')}`;
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function csvEscape(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function exportClientEstimatorCSV(
  inputs: ClientEstimatorInputs,
  results: ClientEstimatorResults
): void {
  const lines: string[] = [];
  const meta = USE_CASE_PRESETS[inputs.useCase];
  lines.push('StrataSizer Client Estimator V3 Export');
  lines.push(`Generated,${new Date().toISOString()}`);
  lines.push(`Use Case,${meta.name}`);
  lines.push(`Operating Mode,${inputs.site.mode}`);
  lines.push('');
  lines.push('SITE INPUTS');
  Object.entries(inputs.site).forEach(([k, v]) => lines.push(`${k},${v}`));
  lines.push('');
  lines.push('SUMMARY');
  lines.push(`Total Site CAPEX (PHP),${results.site.totalSiteCapex}`);
  lines.push(`Site Operating Profit / Mo (PHP),${results.site.siteOperatingProfit}`);
  lines.push(`Selected-Mode Operator Profit / Mo (PHP),${results.site.selectedModeOperatorProfit}`);
  lines.push(`Standalone Payback (months),${results.site.standalonePaybackMonths}`);
  lines.push(`Standalone Payback (years),${results.site.standalonePaybackYears}`);
  lines.push(`Selected-Mode Payback (months),${results.site.selectedModePaybackMonths}`);
  lines.push(`Selected-Mode Payback (years),${results.site.selectedModePaybackYears}`);
  lines.push(`Recovery Target (PHP),${results.site.recoveryTarget}`);
  lines.push(`Phase Switch Month,${results.timelineSummary.phaseSwitchMonth}`);
  lines.push(
    `Operator Payback to Target (years),${results.timelineSummary.operatorPaybackToTargetYears}`
  );
  lines.push(
    `Month 60 Cumulative Operator CF (PHP),${results.timelineSummary.month60CumulativeOperatorCf}`
  );
  lines.push(`Monthly kWh,${results.site.siteMonthlyKwh}`);
  lines.push('');
  lines.push('CHARGER GROUPS');
  lines.push('Name,Qty,Type,RatedKw,MonthlyKwh,Revenue,ElecCost,VarOpex,GrossContrib,Capex');
  inputs.groups.forEach((g, i) => {
    const r = results.groups[i];
    lines.push(
      [
        g.name,
        g.qty,
        g.type,
        g.ratedKw,
        r.monthlyKwh,
        r.revenuePerMo,
        r.elecCostPerMo,
        r.varOpexPerMo,
        r.grossContribPerMo,
        r.groupCapex,
      ]
        .map(csvEscape)
        .join(',')
    );
  });
  lines.push('');
  lines.push('TIMELINE');
  lines.push('Month,Phase,Share,SiteProfit,OperatorCF,Cumulative,Progress');
  results.timeline.forEach((m) => {
    lines.push(
      [
        m.month,
        m.phaseLabel,
        m.operatorShareFraction,
        m.siteOperatingProfit,
        m.operatorCashFlow,
        m.cumulativeOperatorCf,
        m.recoveryProgress,
      ]
        .map(csvEscape)
        .join(',')
    );
  });

  downloadBlob(
    `stratasizer-client-estimator-${inputs.useCase}.csv`,
    new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  );
}

export function exportClientEstimatorPDF(
  inputs: ClientEstimatorInputs,
  results: ClientEstimatorResults
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const meta = USE_CASE_PRESETS[inputs.useCase];
  let y = 48;

  doc.setFillColor(...ORANGE);
  doc.rect(0, 0, 595, 36, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('StrataSizer · Client Estimator V3', 40, 24);

  y = 64;
  doc.setTextColor(...INK);
  doc.setFontSize(16);
  doc.text(`${meta.name} · ${inputs.site.mode}`, 40, y);
  y += 18;
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(`Generated ${new Date().toLocaleString()} · Excel-faithful money model`, 40, y);
  y += 28;

  const rows: Array<[string, string]> = [
    ['Total Site CAPEX', pdfMoney(results.site.totalSiteCapex)],
    ['Site Op. Profit / Mo', pdfMoney(results.site.siteOperatingProfit)],
    ['Selected-Mode Operator Profit / Mo', pdfMoney(results.site.selectedModeOperatorProfit)],
    ['Selected-Mode Payback (months)', results.site.selectedModePaybackMonths.toFixed(2)],
    ['Selected-Mode Payback (years)', results.site.selectedModePaybackYears.toFixed(2)],
    ['Recovery Target', pdfMoney(results.site.recoveryTarget)],
    ['Phase Switch Month', String(results.timelineSummary.phaseSwitchMonth)],
    [
      'Operator Payback to Target (years)',
      results.timelineSummary.operatorPaybackToTargetYears.toFixed(2),
    ],
    ['Month 60 Cumulative Operator CF', pdfMoney(results.timelineSummary.month60CumulativeOperatorCf)],
    ['Monthly kWh', results.site.siteMonthlyKwh.toFixed(1)],
  ];

  doc.setDrawColor(...LINE);
  rows.forEach(([label, value]) => {
    doc.setTextColor(...MUTED);
    doc.text(label, 40, y);
    doc.setTextColor(...DARK);
    doc.text(value, 555, y, { align: 'right' });
    y += 16;
    doc.setDrawColor(...LINE);
    doc.line(40, y - 10, 555, y - 10);
  });

  y += 16;
  doc.setTextColor(...MUTED);
  doc.setFontSize(9);
  const note =
    'Payback (years) = payback months / 12 (not ROI %). Shared headline payback uses Phase 1 share only; timeline is authoritative for recovery.';
  const split = doc.splitTextToSize(note, 515);
  doc.text(split, 40, y);

  doc.save(`stratasizer-client-estimator-${inputs.useCase}.pdf`);
}
