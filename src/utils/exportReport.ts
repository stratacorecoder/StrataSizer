import jsPDF from 'jspdf';
import type {
  SiteProfile,
  ChargerSelection,
  FinancialAssumptions,
  CalculationResults,
} from '../types';
import { LOCATION_PRESETS, TARIFF_PRESETS } from '../constants/config';

const ORANGE: [number, number, number] = [240, 124, 35];
const DARK: [number, number, number] = [18, 18, 18];
const MUTED: [number, number, number] = [110, 110, 108];
const INK: [number, number, number] = [28, 28, 28];
const LINE: [number, number, number] = [228, 228, 224];
const PANEL: [number, number, number] = [248, 247, 244];
const TEAL: [number, number, number] = [60, 90, 90];
const AMBER: [number, number, number] = [180, 110, 40];
const ROSE: [number, number, number] = [180, 60, 50];

type RGB = [number, number, number];

/** Helvetica-safe currency — Unicode ₱ renders as garbage (±) in standard PDF fonts. */
function pdfMoney(amount: number, compact = false): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (compact && abs >= 1_000_000) {
    return `${sign}PHP ${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2)}M`;
  }
  if (compact && abs >= 10_000) {
    return `${sign}PHP ${(abs / 1_000).toFixed(0)}K`;
  }
  return `${sign}PHP ${Math.round(abs).toLocaleString('en-US')}`;
}

function pdfRate(amount: number): string {
  return `PHP ${amount.toFixed(2)}/kWh`;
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

export function exportResultsCSV(
  siteProfile: SiteProfile,
  chargers: ChargerSelection,
  financials: FinancialAssumptions,
  results: CalculationResults
): void {
  const lines: string[] = [];
  lines.push('StrataSizer EVCS Financial Export');
  lines.push(`Generated,${new Date().toISOString()}`);
  lines.push(`Site Type,${siteProfile.locationType}`);
  lines.push(`Grid Capacity (kW),${siteProfile.availableGridKw}`);
  lines.push(`Utility Rate Class,${siteProfile.utilityRateClass}`);
  lines.push(`Electricity Cost (PHP/kWh),${financials.electricityCostPerKwh}`);
  lines.push('');
  lines.push('SUMMARY KPIs');
  lines.push(`Financing,${financials.financingType}`);
  lines.push(`Total CAPEX (PHP),${results.totalCapex}`);
  lines.push(`Equity Investment (PHP),${results.equityInvestment}`);
  if (results.isNoCapexModel) {
    lines.push(`Operator Profit Share (%),${results.operatorProfitSharePercent}`);
    lines.push(`Investor Profit Share (%),${results.investorProfitSharePercent}`);
    lines.push(`5-Year Operator Profit (PHP),${results.fiveYearOperatorProfit}`);
    lines.push(`5-Year Investor Profit (PHP),${results.fiveYearInvestorProfit}`);
    lines.push(`Payback (months),N/A (zero equity)`);
    lines.push(`5-Year ROI (%),N/A`);
  } else {
    lines.push(`Payback (months),${results.paybackPeriodMonths ?? '>60'}`);
    lines.push(`5-Year ROI (%),${results.fiveYearRoiPercent}`);
  }
  lines.push(`NPV @ 8% (PHP),${results.npv}`);
  lines.push(`IRR (%),${results.irr ?? 'N/A'}`);
  lines.push('');
  lines.push('CHARGER MIX');
  lines.push(`AC Ports,${chargers.acLevel2Ports},${chargers.acPowerKw} kW`);
  lines.push(`DC Fast Ports,${chargers.dcFastPorts},${chargers.dcPowerKw} kW`);
  lines.push(`DC Ultra Ports,${chargers.dcUltraFastPorts},${chargers.dcUltraPowerKw} kW`);
  lines.push('');
  lines.push('YEARLY SCHEDULE');
  lines.push(
    'Year,Utilization (%),Energy (kWh),Gross Revenue (PHP),Electricity Cost (PHP),OPEX (PHP),Debt Service (PHP),Free Cash Flow (PHP),Cumulative Cash (PHP)'
  );
  results.yearlyBreakdown.forEach((y) => {
    lines.push(
      [y.year, y.utilizationPercent, y.kwhDelivered, y.grossRevenue, y.electricityCost, y.opexTotal, y.debtService, y.freeCashFlow, y.cumulativeCashFlow]
        .map(csvEscape)
        .join(',')
    );
  });
  lines.push('');
  lines.push('MONTHLY SCHEDULE');
  lines.push(
    results.isNoCapexModel
      ? 'Month,Utilization (%),Energy (kWh),Gross Revenue (PHP),Electricity Cost (PHP),OPEX (PHP),Operating Profit (PHP),Operator Share (PHP),Investor Share (PHP),Net Cash Flow (PHP),Cumulative Cash Flow (PHP)'
      : 'Month,Utilization (%),Energy (kWh),Gross Revenue (PHP),Electricity Cost (PHP),OPEX (PHP),Debt Service (PHP),Net Cash Flow (PHP),Cumulative Cash Flow (PHP)'
  );
  results.monthlyBreakdown.forEach((m) => {
    lines.push(
      (results.isNoCapexModel
        ? [
            m.month,
            m.utilizationPercent,
            m.kwhDelivered,
            m.revenue,
            m.electricityCost,
            m.opex,
            m.operatingProfit,
            m.operatorShare,
            m.investorShare,
            m.netCashFlow,
            m.cumulativeCashFlow,
          ]
        : [
            m.month,
            m.utilizationPercent,
            m.kwhDelivered,
            m.revenue,
            m.electricityCost,
            m.opex,
            m.debtService,
            m.netCashFlow,
            m.cumulativeCashFlow,
          ]
      )
        .map(csvEscape)
        .join(',')
    );
  });

  downloadBlob(
    `StrataSizer_Financial_Schedule_${siteProfile.locationType}_5Yr.csv`,
    new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  );
}

function drawHeaderBar(pdf: jsPDF, title: string, subtitle: string) {
  const pageW = pdf.internal.pageSize.getWidth();
  pdf.setFillColor(...DARK);
  pdf.rect(0, 0, pageW, 30, 'F');
  pdf.setFillColor(...ORANGE);
  pdf.rect(0, 30, pageW, 1.5, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(17);
  pdf.text('Strata', 14, 13);
  const strataW = pdf.getTextWidth('Strata');
  pdf.setTextColor(...ORANGE);
  pdf.text('Sizer', 14 + strataW, 13);

  pdf.setTextColor(180, 180, 176);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.text('STRATACORE EV PLATFORM', 14, 21);

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text(title, pageW - 14, 13, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(170, 170, 166);
  pdf.text(subtitle, pageW - 14, 21, { align: 'right' });
}

function drawFooter(pdf: jsPDF, page: number, total: number) {
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  pdf.setDrawColor(...LINE);
  pdf.setLineWidth(0.3);
  pdf.line(14, pageH - 12, pageW - 14, pageH - 12);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(...MUTED);
  pdf.text('Confidential  |  StrataSizer ROI Model  |  Powered by STRATACORE', 14, pageH - 6);
  pdf.text(`${page} / ${total}`, pageW - 14, pageH - 6, { align: 'right' });
}

function sectionTitle(pdf: jsPDF, text: string, y: number): number {
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(...INK);
  pdf.text(text, 14, y);
  pdf.setDrawColor(...ORANGE);
  pdf.setLineWidth(0.9);
  const tw = pdf.getTextWidth(text);
  pdf.line(14, y + 2, 14 + tw, y + 2);
  return y + 9;
}

function kv(pdf: jsPDF, label: string, value: string, x: number, y: number, maxW = 48) {
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...MUTED);
  pdf.text(label.toUpperCase(), x, y);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(...INK);
  pdf.text(value, x, y + 5, { maxWidth: maxW });
}

function chartFrame(
  pdf: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string
): { plotX: number; plotY: number; plotW: number; plotH: number } {
  pdf.setFillColor(...PANEL);
  pdf.setDrawColor(...LINE);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(x, y, w, h, 3, 3, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(...INK);
  pdf.text(title, x + 6, y + 8);
  return { plotX: x + 12, plotY: y + 14, plotW: w - 22, plotH: h - 28 };
}

function drawLineChart(
  pdf: jsPDF,
  values: number[],
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: { color?: RGB; zeroLine?: boolean; sampleEvery?: number }
) {
  if (values.length < 2) return;
  const color = opts?.color ?? ORANGE;
  const step = opts?.sampleEvery ?? Math.max(1, Math.floor(values.length / 60));
  const series = values.filter((_, i) => i % step === 0 || i === values.length - 1);
  const min = Math.min(...series, 0);
  const max = Math.max(...series, 0);
  const range = max - min || 1;

  // grid
  pdf.setDrawColor(235, 235, 230);
  pdf.setLineWidth(0.2);
  for (let g = 0; g <= 4; g++) {
    const gy = y + (h * g) / 4;
    pdf.line(x, gy, x + w, gy);
  }

  if (opts?.zeroLine && min < 0 && max > 0) {
    const zeroY = y + h - ((0 - min) / range) * h;
    pdf.setDrawColor(180, 180, 176);
    pdf.setLineWidth(0.4);
    pdf.line(x, zeroY, x + w, zeroY);
  }

  const pts = series.map((v, i) => {
    const px = x + (i / (series.length - 1)) * w;
    const py = y + h - ((v - min) / range) * h;
    return { px, py, v };
  });

  // soft vertical stems under the curve
  pdf.setDrawColor(255, 220, 180);
  pdf.setLineWidth(0.35);
  for (let i = 0; i < pts.length; i += Math.max(1, Math.floor(pts.length / 40))) {
    const baseY = y + h - ((0 - min) / range) * h;
    pdf.line(pts[i].px, pts[i].py, pts[i].px, Math.min(baseY, y + h));
  }

  pdf.setDrawColor(...color);
  pdf.setLineWidth(1.4);
  for (let i = 0; i < pts.length - 1; i++) {
    pdf.line(pts[i].px, pts[i].py, pts[i + 1].px, pts[i + 1].py);
  }

  // endpoints
  const last = pts[pts.length - 1];
  pdf.setFillColor(...color);
  pdf.circle(last.px, last.py, 1.4, 'F');

  // axis labels
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6.5);
  pdf.setTextColor(...MUTED);
  pdf.text(pdfMoney(min, true), x, y + h + 4);
  pdf.text(pdfMoney(max, true), x, y + 3);
  pdf.text('M1', x, y + h + 8);
  pdf.text(`M${values.length}`, x + w - 8, y + h + 8);
}

function drawGroupedBars(
  pdf: jsPDF,
  groups: { label: string; revenue: number; elec: number; opex: number }[],
  x: number,
  y: number,
  w: number,
  h: number
) {
  const max = Math.max(...groups.flatMap((g) => [g.revenue, g.elec, g.opex]), 1);
  const gap = 6;
  const groupW = (w - gap * (groups.length - 1)) / groups.length;
  const barW = groupW / 3.6;

  pdf.setDrawColor(235, 235, 230);
  pdf.setLineWidth(0.2);
  for (let g = 0; g <= 4; g++) {
    const gy = y + (h * g) / 4;
    pdf.line(x, gy, x + w, gy);
  }

  groups.forEach((g, i) => {
    const gx = x + i * (groupW + gap);
    const bars = [
      { v: g.revenue, c: ORANGE },
      { v: g.elec, c: AMBER },
      { v: g.opex, c: TEAL },
    ];
    bars.forEach((b, bi) => {
      const bh = (b.v / max) * h;
      const bx = gx + bi * (barW + 1.2);
      const by = y + h - bh;
      pdf.setFillColor(...b.c);
      pdf.roundedRect(bx, by, barW, Math.max(bh, 0.5), 0.6, 0.6, 'F');
    });
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(...INK);
    pdf.text(g.label, gx + groupW / 2, y + h + 5, { align: 'center' });
  });

  // legend
  const legend = [
    { t: 'Revenue', c: ORANGE },
    { t: 'Electricity', c: AMBER },
    { t: 'OPEX', c: TEAL },
  ];
  legend.forEach((l, i) => {
    const lx = x + i * 38;
    pdf.setFillColor(...l.c);
    pdf.roundedRect(lx, y - 6, 3.5, 3.5, 0.5, 0.5, 'F');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    pdf.setTextColor(...MUTED);
    pdf.text(l.t, lx + 5, y - 3.2);
  });
}

function drawUtilizationBars(
  pdf: jsPDF,
  stages: { label: string; value: number }[],
  x: number,
  y: number,
  w: number,
  h: number
) {
  const barH = Math.min(10, (h - (stages.length - 1) * 4) / stages.length);
  stages.forEach((s, i) => {
    const by = y + i * (barH + 4);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...MUTED);
    pdf.text(s.label, x, by + barH * 0.75);
    const trackX = x + 42;
    const trackW = w - 58;
    pdf.setFillColor(235, 235, 230);
    pdf.roundedRect(trackX, by, trackW, barH, 2, 2, 'F');
    const fillW = (s.value / 100) * trackW;
    pdf.setFillColor(...ORANGE);
    pdf.roundedRect(trackX, by, Math.max(fillW, 2), barH, 2, 2, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(...INK);
    pdf.text(`${s.value}%`, trackX + trackW + 3, by + barH * 0.75);
  });
}

function drawCapexBars(
  pdf: jsPDF,
  items: { label: string; value: number; color: RGB }[],
  x: number,
  y: number,
  w: number,
  h: number
) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  let cx = x;
  items.forEach((item) => {
    const bw = (item.value / total) * w;
    pdf.setFillColor(...item.color);
    pdf.rect(cx, y, Math.max(bw, 0.5), h, 'F');
    cx += bw;
  });
  pdf.setDrawColor(...LINE);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(x, y, w, h, 2, 2, 'S');

  items.forEach((item, i) => {
    const lx = x + i * (w / items.length);
    pdf.setFillColor(...item.color);
    pdf.circle(lx + 3, y + h + 6, 1.6, 'F');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    pdf.setTextColor(...MUTED);
    const pct = Math.round((item.value / total) * 100);
    pdf.text(`${item.label} ${pct}%`, lx + 7, y + h + 7.5);
  });
}

export function exportResultsPDF(
  siteProfile: SiteProfile,
  chargers: ChargerSelection,
  financials: FinancialAssumptions,
  results: CalculationResults
): void {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageW = pdf.internal.pageSize.getWidth();
  const siteName = LOCATION_PRESETS[siteProfile.locationType]?.name ?? siteProfile.locationType;
  const tariffName = TARIFF_PRESETS[siteProfile.utilityRateClass]?.name ?? siteProfile.utilityRateClass;
  const generated = new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });

  // ═══════════════════════ PAGE 1 — Executive + cash-flow chart ═══════════════════════
  drawHeaderBar(pdf, 'ROI & Sizing Report', generated);
  let y = 42;
  y = sectionTitle(pdf, 'Executive Summary', y);

  const cardW = (pageW - 28 - 9) / 4;
  const kpis = results.isNoCapexModel
    ? [
        { label: 'Total CAPEX', value: pdfMoney(results.totalCapex, true) },
        { label: '5-Yr Operator', value: pdfMoney(results.fiveYearOperatorProfit, true) },
        { label: '5-Yr Investor', value: pdfMoney(results.fiveYearInvestorProfit, true) },
        { label: 'Operator NPV @ 8%', value: pdfMoney(results.npv, true) },
      ]
    : [
        { label: 'Total CAPEX', value: pdfMoney(results.totalCapex, true) },
        {
          label: 'Payback Period',
          value:
            results.paybackPeriodMonths !== null
              ? `${results.paybackPeriodMonths} months`
              : '> 60 months',
        },
        { label: '5-Year ROI', value: `${results.fiveYearRoiPercent.toLocaleString()}%` },
        { label: 'NPV @ 8%', value: pdfMoney(results.npv, true) },
      ];

  kpis.forEach((kpi, i) => {
    const x = 14 + i * (cardW + 3);
    pdf.setFillColor(...PANEL);
    pdf.setDrawColor(...LINE);
    pdf.roundedRect(x, y, cardW, 24, 2.5, 2.5, 'FD');
    pdf.setFillColor(...ORANGE);
    pdf.rect(x, y, 1.4, 24, 'F');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    pdf.setTextColor(...MUTED);
    pdf.text(kpi.label.toUpperCase(), x + 5, y + 8);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(...INK);
    pdf.text(kpi.value, x + 5, y + 17, { maxWidth: cardW - 8 });
  });

  y += 30;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(...MUTED);
  pdf.text(
    results.isNoCapexModel
      ? `No CAPEX profit share   ·   Operator ${results.operatorProfitSharePercent}% / Investor ${results.investorProfitSharePercent}%   ·   Equity PHP 0   ·   ${siteName}`
      : `IRR ${results.irr !== null ? `${results.irr}%` : 'N/A'}   ·   Equity ${pdfMoney(results.equityInvestment, true)}   ·   Loan ${pdfMoney(results.loanAmount, true)}   ·   ${siteName}`,
    14,
    y
  );

  y += 8;
  const chart1 = chartFrame(pdf, 14, y, pageW - 28, 78, 'Cumulative cash flow (60 months)');
  drawLineChart(
    pdf,
    results.monthlyBreakdown.map((m) => m.cumulativeCashFlow),
    chart1.plotX,
    chart1.plotY + 2,
    chart1.plotW,
    chart1.plotH - 8,
    { zeroLine: true, sampleEvery: 1 }
  );

  // break-even callout
  if (results.paybackPeriodMonths !== null) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(...ORANGE);
    pdf.text(`Break-even ~ month ${results.paybackPeriodMonths}`, chart1.plotX + chart1.plotW - 2, chart1.plotY + 4, {
      align: 'right',
    });
  }

  y += 86;
  y = sectionTitle(pdf, 'Site snapshot', y);
  kv(pdf, 'Location', siteName, 14, y, 55);
  kv(pdf, 'Daily traffic', `${siteProfile.dailyTraffic.toLocaleString()} veh`, 72, y);
  kv(pdf, 'Dwell', `${siteProfile.dwellTimeMinutes} min`, 120, y);
  kv(pdf, 'EV share', `${siteProfile.evAdoptionRatePercent}%`, 158, y);
  y += 14;
  kv(pdf, 'Grid', `${siteProfile.availableGridKw} kW`, 14, y);
  kv(pdf, 'Peak load', `${results.totalKwDemand} kW (${results.gridUtilizationPercent}%)`, 72, y, 55);
  kv(pdf, 'Utility', tariffName.replace(' / ', '/'), 130, y, 65);
  y += 14;
  kv(pdf, 'Utility cost', pdfRate(financials.electricityCostPerKwh), 14, y, 50);
  kv(pdf, 'AC retail', pdfRate(financials.driverPriceAcPerKwh), 72, y);
  kv(pdf, 'DC retail', pdfRate(financials.driverPriceDcPerKwh), 120, y);
  kv(pdf, 'Ultra retail', pdfRate(financials.driverPriceDcUltraPerKwh), 168, y);

  if (results.isGridOverloaded) {
    y += 14;
    pdf.setFillColor(255, 236, 232);
    pdf.roundedRect(14, y - 4, pageW - 28, 11, 2, 2, 'F');
    pdf.setTextColor(...ROSE);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text(
      `Grid warning: demand ${results.totalKwDemand} kW exceeds ${siteProfile.availableGridKw} kW capacity.`,
      18,
      y + 3
    );
  }

  // ═══════════════════════ PAGE 2 — Charts ═══════════════════════
  pdf.addPage();
  drawHeaderBar(pdf, 'Financial Visualizations', siteName);
  y = 42;
  y = sectionTitle(pdf, 'Annual revenue vs costs', y);

  const yearlyChart = chartFrame(pdf, 14, y, pageW - 28, 88, 'Years 1–5  ·  Revenue, electricity & OPEX');
  drawGroupedBars(
    pdf,
    results.yearlyBreakdown.map((yr) => ({
      label: `Y${yr.year}`,
      revenue: yr.grossRevenue,
      elec: yr.electricityCost,
      opex: yr.opexTotal,
    })),
    yearlyChart.plotX,
    yearlyChart.plotY + 6,
    yearlyChart.plotW,
    yearlyChart.plotH - 14
  );

  y += 96;
  // CAPEX + utilization side by side
  y = sectionTitle(pdf, 'CAPEX mix & utilization ramp', y);

  const left = chartFrame(pdf, 14, y, (pageW - 28) / 2 - 3, 70, 'CAPEX composition');
  const acSub = chargers.acLevel2Ports * (chargers.acCapexPerPort + chargers.installationCostPerPort);
  const dcSub = chargers.dcFastPorts * (chargers.dcCapexPerPort + chargers.installationCostPerPort);
  const ultraSub =
    chargers.dcUltraFastPorts * (chargers.dcUltraCapexPerPort + chargers.installationCostPerPort);
  drawCapexBars(
    pdf,
    [
      { label: 'AC', value: acSub, color: ORANGE },
      { label: 'DC', value: dcSub, color: AMBER },
      { label: 'Ultra', value: ultraSub, color: TEAL },
    ].filter((i) => i.value > 0),
    left.plotX,
    left.plotY + 18,
    left.plotW,
    14
  );
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.setTextColor(...INK);
  pdf.text(pdfMoney(results.totalCapex, true), left.plotX, left.plotY + 12);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...MUTED);
  pdf.text('Total initial CAPEX', left.plotX, left.plotY + 6);

  const rightX = 14 + (pageW - 28) / 2 + 3;
  const right = chartFrame(pdf, rightX, y, (pageW - 28) / 2 - 3, 70, 'Utilization ramp');
  drawUtilizationBars(
    pdf,
    [
      { label: 'Mo 1–6', value: financials.utilizationRamp.month1to6 },
      { label: 'Mo 7–12', value: financials.utilizationRamp.month7to12 },
      { label: 'Year 2', value: financials.utilizationRamp.year2 },
      { label: 'Year 3', value: financials.utilizationRamp.year3 },
      { label: 'Yr 4–5', value: financials.utilizationRamp.year4to5 },
    ],
    right.plotX,
    right.plotY + 4,
    right.plotW,
    right.plotH - 6
  );

  y += 80;
  y = sectionTitle(pdf, 'Charger mix', y);

  const mixHeader = ['Type', 'Ports', 'Power', 'CAPEX / port', 'Subtotal'];
  const mixData = [
    [
      'AC Level 2',
      String(chargers.acLevel2Ports),
      `${chargers.acPowerKw} kW`,
      pdfMoney(chargers.acCapexPerPort, true),
      pdfMoney(acSub, true),
    ],
    [
      'DC Fast',
      String(chargers.dcFastPorts),
      `${chargers.dcPowerKw} kW`,
      pdfMoney(chargers.dcCapexPerPort, true),
      pdfMoney(dcSub, true),
    ],
    [
      'DC Ultra',
      String(chargers.dcUltraFastPorts),
      `${chargers.dcUltraPowerKw} kW`,
      pdfMoney(chargers.dcUltraCapexPerPort, true),
      pdfMoney(ultraSub, true),
    ],
  ];
  const mixCols = [14, 52, 72, 100, 148];

  pdf.setFillColor(...DARK);
  pdf.roundedRect(14, y - 4, pageW - 28, 8, 1.5, 1.5, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  mixHeader.forEach((h, i) => pdf.text(h, mixCols[i], y + 1.5));
  y += 9;

  mixData.forEach((row, idx) => {
    if (idx % 2 === 0) {
      pdf.setFillColor(...PANEL);
      pdf.rect(14, y - 4, pageW - 28, 8, 'F');
    }
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...INK);
    row.forEach((cell, i) => pdf.text(cell, mixCols[i], y + 1));
    y += 8;
  });

  y += 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(...INK);
  pdf.text(`Hardware ${pdfMoney(results.hardwareCapex, true)}`, 14, y);
  pdf.text(`Install ${pdfMoney(results.installationCapex, true)}`, 80, y);
  pdf.setTextColor(...ORANGE);
  pdf.text(`Total ${pdfMoney(results.totalCapex, true)}`, 145, y);

  // ═══════════════════════ PAGE 3 — Annual table + assumptions ═══════════════════════
  pdf.addPage();
  drawHeaderBar(pdf, '5-Year Schedule & Assumptions', siteName);
  y = 42;
  y = sectionTitle(pdf, 'Annual cash flow summary', y);

  const yearHeaders = ['Year', 'Util', 'Energy', 'Revenue', 'Elec.', 'OPEX', 'Debt', 'FCF', 'Cumulative'];
  const yearColX = [14, 28, 44, 70, 100, 124, 146, 164, 182];

  pdf.setFillColor(...DARK);
  pdf.roundedRect(14, y - 4, pageW - 28, 8, 1.5, 1.5, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  yearHeaders.forEach((h, i) => pdf.text(h, yearColX[i], y + 1.5));
  y += 9;

  results.yearlyBreakdown.forEach((yr, idx) => {
    if (idx % 2 === 0) {
      pdf.setFillColor(...PANEL);
      pdf.rect(14, y - 4, pageW - 28, 9, 'F');
    }
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...INK);
    [
      `Y${yr.year}`,
      `${yr.utilizationPercent}%`,
      yr.kwhDelivered.toLocaleString('en-US'),
      pdfMoney(yr.grossRevenue, true),
      pdfMoney(yr.electricityCost, true),
      pdfMoney(yr.opexTotal, true),
      pdfMoney(yr.debtService, true),
      pdfMoney(yr.freeCashFlow, true),
      pdfMoney(yr.cumulativeCashFlow, true),
    ].forEach((c, i) => pdf.text(c, yearColX[i], y + 1.5));
    y += 9;
  });

  y += 8;
  y = sectionTitle(pdf, 'Financing & OPEX', y);
  const financingLabel =
    financials.financingType === 'no_capex'
      ? 'NO CAPEX'
      : financials.financingType === 'loan'
        ? 'LOAN'
        : 'CASH';
  kv(pdf, 'Financing', financingLabel, 14, y);
  if (results.isNoCapexModel) {
    kv(pdf, 'Operator share', `${results.operatorProfitSharePercent}%`, 70, y);
    kv(pdf, 'Investor share', `${results.investorProfitSharePercent}%`, 126, y);
    kv(pdf, 'Your equity', 'PHP 0', 168, y);
  } else {
    kv(pdf, 'Down payment', `${financials.downPaymentPercent}%`, 70, y);
    kv(pdf, 'Interest', `${financials.loanInterestRateAnnual}%`, 126, y);
    kv(pdf, 'Term', `${financials.loanTermYears} yrs`, 168, y);
  }
  y += 14;
  kv(pdf, 'Maintenance', `${financials.maintenancePercentAnnual}% / yr`, 14, y);
  kv(pdf, 'Insurance', `${financials.insuranceAnnualPercent}% / yr`, 70, y);
  kv(pdf, 'Software / port', `${pdfMoney(financials.networkSoftwareFeeMonthlyPerPort)}/mo`, 126, y, 50);
  kv(pdf, 'Land rent', `${pdfMoney(financials.landRentMonthly)}/mo`, 168, y, 40);

  y += 18;
  const netChart = chartFrame(pdf, 14, y, pageW - 28, 72, 'Monthly net cash flow (sampled)');
  drawLineChart(
    pdf,
    results.monthlyBreakdown.map((m) => m.netCashFlow),
    netChart.plotX,
    netChart.plotY + 2,
    netChart.plotW,
    netChart.plotH - 8,
    { color: TEAL, sampleEvery: 2 }
  );

  // ═══════════════════════ PAGE 4+ — Monthly appendix ═══════════════════════
  pdf.addPage();
  drawHeaderBar(pdf, '60-Month Appendix', 'Detailed cash flow');
  y = 42;
  y = sectionTitle(pdf, 'Monthly schedule', y);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(...MUTED);
  pdf.text('Amounts in Philippine pesos (PHP). Full machine-readable data available via CSV export.', 14, y);
  y += 6;

  const mHeaders = ['Mo', 'Util', 'kWh', 'Revenue', 'Elec', 'OPEX', 'Debt', 'Net', 'Cumulative'];
  const mColX = [14, 26, 40, 64, 94, 118, 140, 158, 178];

  const paintMonthHeader = () => {
    pdf.setFillColor(...DARK);
    pdf.roundedRect(14, y - 4, pageW - 28, 7, 1.2, 1.2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.5);
    mHeaders.forEach((h, i) => pdf.text(h, mColX[i], y + 1));
    y += 7;
  };

  paintMonthHeader();

  results.monthlyBreakdown.forEach((m, idx) => {
    if (y > 272) {
      pdf.addPage();
      drawHeaderBar(pdf, '60-Month Appendix', 'continued');
      y = 42;
      paintMonthHeader();
    }

    if (idx % 2 === 0) {
      pdf.setFillColor(...PANEL);
      pdf.rect(14, y - 3.2, pageW - 28, 5.8, 'F');
    }

    // highlight break-even row
    if (
      results.paybackPeriodMonths !== null &&
      m.month === Math.ceil(results.paybackPeriodMonths)
    ) {
      pdf.setFillColor(255, 236, 214);
      pdf.rect(14, y - 3.2, pageW - 28, 5.8, 'F');
    }

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    pdf.setTextColor(...INK);
    [
      String(m.month),
      `${m.utilizationPercent}%`,
      m.kwhDelivered.toLocaleString('en-US'),
      pdfMoney(m.revenue, true),
      pdfMoney(m.electricityCost, true),
      pdfMoney(m.opex, true),
      pdfMoney(m.debtService, true),
      pdfMoney(m.netCashFlow, true),
      pdfMoney(m.cumulativeCashFlow, true),
    ].forEach((c, i) => pdf.text(c, mColX[i], y + 0.8));
    y += 5.8;
  });

  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    drawFooter(pdf, p, totalPages);
  }

  pdf.save(`StrataSizer_EVCS_ROI_Report_${siteProfile.locationType}.pdf`);
}
