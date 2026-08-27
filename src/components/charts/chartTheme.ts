import type { CSSProperties } from 'react';
import { formatPHP } from '../../utils/clientEstimator';

/** StrataSizer chart palette — matches product tokens */
export const CHART_COLORS = {
  sea: '#f07c23',
  seaDeep: '#d35400',
  teal: '#3c5a5a',
  warn: '#c4a574',
  warnBright: '#f59e0b',
  danger: '#ef4444',
  success: '#22c55e',
  inkSoft: 'var(--chart-muted, #a8a29e)',
  grid: 'var(--chart-grid, #2a2a2a)',
  panelBg: 'var(--chart-panel, #141414)',
  panelBorder: 'var(--chart-border, #2a2a2a)',
  existing: 'rgba(168, 162, 158, 0.6)',
  reserved: 'rgba(245, 158, 11, 0.7)',
  ev: '#f07c23',
  free: 'rgba(34, 197, 94, 0.4)',
  ac: '#3c5a5a',
  dc: '#f07c23',
} as const;

export const CHART_TOOLTIP_STYLE: CSSProperties = {
  background: CHART_COLORS.panelBg,
  border: `1px solid ${CHART_COLORS.panelBorder}`,
  borderRadius: 6,
  fontSize: 13,
};

export const CHART_AXIS = {
  stroke: CHART_COLORS.inkSoft,
  tick: { fontSize: 13, fill: 'var(--chart-muted, #a8a29e)' },
};

export const CHART_LEGEND_STYLE: CSSProperties = {
  fontSize: 13,
  paddingTop: 8,
};

export function formatPhpKTick(val: number): string {
  return `₱${(val / 1000).toFixed(0)}k`;
}

export function formatPhpTooltip(value: unknown): string {
  return formatPHP(Number(value ?? 0));
}

export function formatKwhTooltip(value: unknown): string {
  const n = Number(value ?? 0);
  return `${n.toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh`;
}
