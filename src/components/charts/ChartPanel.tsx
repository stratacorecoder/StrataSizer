import React from 'react';

interface ChartPanelProps {
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  height?: number;
  children: React.ReactNode;
  className?: string;
}

export const ChartPanel: React.FC<ChartPanelProps> = ({
  title,
  subtitle,
  headerRight,
  height = 260,
  children,
  className = '',
}) => (
  <div className={`vs-panel space-y-4 ${className}`}>
    <div className="flex flex-col sm:flex-row justify-between sm:items-start border-b border-line pb-4 gap-3">
      <div className="min-w-0">
        <h3 className="vs-section-title text-lg sm:text-xl">{title}</h3>
        {subtitle && (
          <p className="text-[14px] sm:text-[15px] text-ink-soft mt-1.5 leading-snug max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {headerRight && <div className="shrink-0 text-sm font-mono">{headerRight}</div>}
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
  <div className="flex items-center justify-center h-full rounded-md border border-dashed border-line bg-mist/20 text-sm text-ink-soft px-4 text-center">
    {message}
  </div>
);
