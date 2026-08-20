import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';

type Tone = 'default' | 'accent' | 'warn';

const toneClass: Record<Tone, string> = {
  default: 'text-ink',
  accent: 'text-sea',
  warn: 'text-warn',
};

interface KpiStatCardProps {
  label: string;
  value: string;
  footnote?: string;
  tone?: Tone;
  icon?: LucideIcon;
  iconClassName?: string;
  /** Scroll to a section on the page when clicked */
  scrollToId?: string;
  /** Short CTA shown at the bottom of clickable cards */
  actionLabel?: string;
  onClick?: () => void;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
  el.classList.add('vs-scroll-highlight');
  window.setTimeout(() => el.classList.remove('vs-scroll-highlight'), 2400);
}

/** Stable KPI tile — fixed slots + soft crossfade when values change. */
export const KpiStatCard: React.FC<KpiStatCardProps> = ({
  label,
  value,
  footnote,
  tone = 'default',
  icon: Icon,
  iconClassName = 'text-sea',
  scrollToId,
  actionLabel = 'View details',
  onClick,
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const [displayFoot, setDisplayFoot] = useState(footnote ?? '');
  const [fading, setFading] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    const nextFoot = footnote ?? '';
    if (!mountedRef.current) {
      mountedRef.current = true;
      setDisplayValue(value);
      setDisplayFoot(nextFoot);
      return;
    }

    if (value === displayValue && nextFoot === displayFoot) return;

    if (prefersReducedMotion()) {
      setDisplayValue(value);
      setDisplayFoot(nextFoot);
      return;
    }

    setFading(true);
    const timer = window.setTimeout(() => {
      setDisplayValue(value);
      setDisplayFoot(nextFoot);
      setFading(false);
    }, 130);

    return () => window.clearTimeout(timer);
  }, [value, footnote, displayValue, displayFoot]);

  const interactive = Boolean(scrollToId || onClick);

  const handleClick = () => {
    onClick?.();
    if (scrollToId) scrollToSection(scrollToId);
  };

  const body = (
    <>
      <div className="vs-kpi-stat-label">
        {Icon ? (
          <span className="flex justify-between items-start gap-2 w-full">
            <span>{label}</span>
            <Icon className={`w-3.5 h-3.5 shrink-0 ${iconClassName}`} aria-hidden />
          </span>
        ) : (
          label
        )}
      </div>
      <p className={`vs-kpi-stat-value ${toneClass[tone]} ${fading ? 'is-updating' : ''}`}>
        {displayValue}
      </p>
      {footnote !== undefined && (
        <p className={`vs-kpi-stat-foot ${fading ? 'is-updating' : ''}`}>{displayFoot}</p>
      )}
      {interactive && (
        <span className="vs-kpi-stat-action">
          {actionLabel}
          <ChevronRight className="w-3 h-3" aria-hidden />
        </span>
      )}
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        className="vs-kpi vs-kpi-interactive"
        onClick={handleClick}
        aria-label={`${label}: ${displayValue}. ${actionLabel}`}
      >
        {body}
      </button>
    );
  }

  return <div className="vs-kpi">{body}</div>;
};
