import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface ChartPanelProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  headerRight?: React.ReactNode;
  height?: number;
  children: React.ReactNode;
  className?: string;
}

export const ChartPanel: React.FC<ChartPanelProps> = ({
  title,
  subtitle,
  icon: Icon,
  headerRight,
  height = 260,
  children,
  className = '',
}) => (
  <div className={`vs-panel space-y-4 ${className}`}>
    <div className="flex flex-col sm:flex-row justify-between sm:items-start border-b border-line pb-4 gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {Icon && (
            <div className="p-2 rounded-md bg-mist text-sea border border-line shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="vs-section-title text-base">{title}</h3>
            {subtitle && <p className="text-xs text-ink-soft mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </div>
      {headerRight && <div className="shrink-0 text-xs font-mono">{headerRight}</div>}
    </div>
    <div className="w-full" style={{ height }}>
      {children}
    </div>
  </div>
);

interface ChartEmptyProps {
  message: string;
}

export const ChartEmpty: React.FC<ChartEmptyProps> = ({ message }) => (
  <div className="flex items-center justify-center h-full rounded-md border border-dashed border-line bg-mist/20 text-xs text-ink-soft px-4 text-center">
    {message}
  </div>
);
