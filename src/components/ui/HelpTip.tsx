import React from 'react';
import { HelpCircle, Lightbulb } from 'lucide-react';

/** Short plain-language tip under a section or field. */
export function HelpTip({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 text-[12px] text-ink-soft leading-relaxed">
      <Lightbulb className="w-3.5 h-3.5 text-sea shrink-0 mt-0.5" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Collapsible “What does this mean?” for denser technical blocks. */
export function PlainExplain({
  title = 'What does this mean?',
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <details className="rounded-lg border border-line bg-white/[0.03] px-3.5 py-2.5 group">
      <summary className="cursor-pointer list-none flex items-center gap-2 text-[12px] font-semibold text-ink">
        <HelpCircle className="w-3.5 h-3.5 text-sea shrink-0" aria-hidden />
        <span className="flex-1">{title}</span>
        <span className="text-[11px] text-ink-soft font-normal group-open:hidden">Show</span>
        <span className="text-[11px] text-ink-soft font-normal hidden group-open:inline">Hide</span>
      </summary>
      <div className="mt-2 text-[12px] text-ink-soft leading-relaxed space-y-1.5 pl-5">
        {children}
      </div>
    </details>
  );
}

/**
 * Label + hint with fixed two-line slots so multi-column fields stay aligned.
 */
export function FieldLabel({
  label,
  hint,
}: {
  label: string;
  hint?: string;
}) {
  return (
    <div className="vs-field-head mb-1.5 flex flex-col justify-end gap-0.5 h-[3.4rem] shrink-0">
      <span className="block text-[12px] font-medium text-ink leading-snug line-clamp-2">
        {label}
      </span>
      <span
        className={`block text-[11px] leading-snug line-clamp-2 min-h-[2.2em] ${
          hint ? 'text-ink-soft' : 'invisible'
        }`}
        aria-hidden={!hint}
      >
        {hint || '\u00A0'}
      </span>
    </div>
  );
}
