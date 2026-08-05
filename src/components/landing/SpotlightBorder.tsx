import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import { useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';

interface SpotlightBorderProps {
  children: ReactNode;
  className?: string;
  radius?: '2xl' | 'xl' | 'lg';
  size?: number;
  intensity?: number;
}

const radiusClass = {
  '2xl': 'rounded-2xl',
  xl: 'rounded-xl',
  lg: 'rounded-lg',
} as const;

export function SpotlightBorder({
  children,
  className,
  radius = '2xl',
  size = 520,
  intensity = 0.5,
}: SpotlightBorderProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  }, []);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--spot-x', '-9999px');
    el.style.setProperty('--spot-y', '-9999px');
  }, []);

  const spotStyle = {
    '--spot-x': '-9999px',
    '--spot-y': '-9999px',
    '--size': `${size}px`,
    '--intensity': String(intensity),
  } as CSSProperties;

  const maskStyle: CSSProperties = {
    WebkitMask:
      'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
    padding: '1px',
    background:
      'radial-gradient(circle var(--size) at var(--spot-x) var(--spot-y), rgba(240,124,35, var(--intensity)), transparent 60%)',
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn('group/spot relative', radiusClass[radius], className)}
      style={spotStyle}
    >
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 border border-white/10',
          radiusClass[radius]
        )}
      />
      <div
        aria-hidden
        className={cn('pointer-events-none absolute inset-0', radiusClass[radius])}
        style={maskStyle}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-[1px] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100',
          radiusClass[radius]
        )}
        style={{
          ...maskStyle,
          padding: '1px',
          background:
            'radial-gradient(circle calc(var(--size) * 0.85) at var(--spot-x) var(--spot-y), rgba(255,143,61, calc(var(--intensity) + 0.25)), transparent 55%)',
        }}
      />
      <div className="relative z-10 pointer-events-auto h-full">{children}</div>
    </div>
  );
}

export default SpotlightBorder;
