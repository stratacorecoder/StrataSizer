import { jsPDF } from 'jspdf';
import type { EngineeringProject, EngineeringResults, QuoteViewRole } from '../types/engineeringSizer';
import { BOQ_CATEGORY_LABELS } from '../constants/engineeringDefaults';
import { formatPHP } from './clientEstimator';

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const DISCLAIMER =
  'Preliminary design and budgetary quotation. Final conductor sizing, protection coordination, fault-level verification, utility approval, and site-specific engineering remain subject to detailed design and site validation.';

export function exportEngineeringBoqCsv(
  project: EngineeringProject,
  results: EngineeringResults
): void {
  const lines = [
    'Category,Description,Specification,Qty,Unit,Unit Material,Unit Labor,Total Material,Total Labor,Calculated Qty,Override,Excluded,Notes',
  ];
  for (const b of results.boq) {
    lines.push(
      [
        BOQ_CATEGORY_LABELS[b.category] ?? b.category,
        `"${b.description.replace(/"/g, '""')}"`,
        `"${b.specification.replace(/"/g, '""')}"`,
        b.quantity,
        b.unit,
        b.unitMaterialCost,
        b.unitLaborCost,
        b.quantity * b.unitMaterialCost,
        b.quantity * b.unitLaborCost,
        b.calculatedQuantity,
        b.isOverride ? 'Y' : 'N',
        b.excluded ? 'Y' : 'N',
        `"${b.notes.replace(/"/g, '""')}"`,
      ].join(',')
    );
  }
  downloadText(
    `stratasizer-eng-boq-r${project.meta.revision}.csv`,
    lines.join('\n'),
    'text/csv;charset=utf-8'
  );
}

export function exportEngineeringLoadScheduleCsv(
  project: EngineeringProject,
  results: EngineeringResults
): void {
  const lines = [
    'Profile,Service kVA,Max Permitted kVA,Existing kVA,Reserved kVA,Available EV kVA,Available EV kW,Demand Basis',
  ];
  for (const p of results.profileCapacities) {
    lines.push(
      [
        p.profileName,
        p.serviceCapacityKva,
        p.maxPermittedDemandKva,
        p.adjustedExistingKva,
        p.reservedKva,
        p.availableEvKva,
        p.availableEvKw,
        p.demandBasis,
      ].join(',')
    );
  }
  downloadText(
    `stratasizer-eng-load-schedule-r${project.meta.revision}.csv`,
    lines.join('\n'),
    'text/csv;charset=utf-8'
  );
}

function canSeeCost(role: QuoteViewRole): boolean {
  return role === 'admin' || role === 'estimator';
}

export function exportEngineeringQuotationPdf(
  project: EngineeringProject,
  results: EngineeringResults,
  clientFacing: boolean
): void {
  const doc = new jsPDF();
  const role = clientFacing ? 'client' : project.commercial.viewRole;
  let y = 16;

  doc.setFillColor(240, 124, 35);
  doc.rect(0, 0, 210, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(clientFacing ? 'StrataSizer — Client Quotation' : 'StrataSizer — Technical Quotation', 14, 12);

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  y = 28;
  const meta = [
    `Project: ${project.meta.projectName}`,
    `Client: ${project.meta.clientName || '—'}`,
    `Site: ${project.meta.siteName || '—'} · ${project.meta.siteLocation || '—'}`,
    `Revision: ${project.meta.revision} · Status: ${project.meta.status}`,
    `Option: ${results.selected?.name ?? '—'}`,
  ];
  for (const line of meta) {
    doc.text(line, 14, y);
    y += 6;
  }

  y += 4;
  doc.setFontSize(11);
  doc.text('Quotation summary', 14, y);
  y += 7;
  doc.setFontSize(9);

  const q = results.quotation;
  const rows: Array<[string, number, boolean]> = [
    ['Charger equipment', q.chargerEquipment, false],
    ['Electrical materials', q.electricalMaterials, false],
    ['Civil / mechanical', q.civilMechanical, false],
    ['Installation labor', q.installationLabor, false],
    ['Engineering', q.engineering, false],
    ['Software / integration', q.softwareIntegration, false],
    ['Testing & commissioning', q.testingCommissioning, false],
    ['Freight / logistics', q.freightLogistics, false],
    ['Contingency', q.contingency, true],
    ['Contractor markup', q.contractorMarkup, true],
    ['Discount', -q.discount, true],
    ['VAT', q.vat, false],
    ['Grand total', q.grandTotal, false],
  ];

  for (const [label, value, internal] of rows) {
    if (clientFacing && internal) continue;
    if (!canSeeCost(role) && internal) continue;
    if (clientFacing && label === 'Contractor markup') continue;
    doc.text(label, 14, y);
    doc.text(formatPHP(Math.abs(value)), 150, y, { align: 'right' });
    y += 5;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  }

  if (!clientFacing && canSeeCost(role)) {
    y += 4;
    doc.text(`Cost basis: ${formatPHP(q.costBasis)}`, 14, y);
    y += 5;
  }

  y += 8;
  doc.setFontSize(8);
  const split = doc.splitTextToSize(DISCLAIMER, 180);
  doc.text(split, 14, y);

  doc.save(
    `stratasizer-eng-${clientFacing ? 'client-quote' : 'tech-quote'}-r${project.meta.revision}.pdf`
  );
}

export function exportEngineeringTechnicalReportPdf(
  project: EngineeringProject,
  results: EngineeringResults
): void {
  const doc = new jsPDF();
  let y = 16;

  doc.setFillColor(240, 124, 35);
  doc.rect(0, 0, 210, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text('StrataSizer — Technical Calculation Report', 14, 12);

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(9);
  y = 28;

  const write = (text: string, size = 9) => {
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, 180);
    for (const line of lines) {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, 14, y);
      y += 5;
    }
  };

  write(`Project: ${project.meta.projectName} · Rev ${project.meta.revision}`, 11);
  write(
    `Supply: ${project.supply.phases}-phase · ${project.supply.voltageLineToLineV} V LL · ${results.serviceCapacityKva} kVA · util ${project.supply.maxUtilizationPct}%`
  );
  y += 2;

  for (const p of results.profileCapacities) {
    write(`— ${p.profileName}: available EV ${p.availableEvKva} kVA (existing ${p.adjustedExistingKva} kVA)`, 10);
    for (const t of p.traces) {
      for (const line of t.lines) write(line, 8);
    }
    y += 2;
  }

  if (results.selected) {
    write(`Selected: ${results.selected.name}`, 10);
    write(
      `Chargers ${results.selected.chargerCount} · Ports ${results.selected.ports} · Connected ${results.selected.dayConnectedKva} kVA · Controlled ${results.selected.controlledMaxDemandKva} kVA · Util ${results.selected.utilizationPct}%`
    );
    for (const line of results.selected.dayLines) {
      write(
        `  ${line.qty}× ${line.product.model} (${line.product.outputKw} kW) · ${line.totalInputKva} kVA · ₱${line.totalCapex.toLocaleString()}`
      );
    }
  }

  y += 2;
  write('Technical warnings', 10);
  for (const w of results.warnings) {
    write(`[${w.severity}] ${w.title}: ${w.trigger}`);
  }

  y += 4;
  write(DISCLAIMER, 8);
  doc.save(`stratasizer-eng-tech-report-r${project.meta.revision}.pdf`);
}
