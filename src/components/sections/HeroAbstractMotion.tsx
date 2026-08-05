import React, { useEffect, useRef } from 'react';

/**
 * Option 2 fallback: abstract strata / charge-pulse layers driven by mouse X.
 * Enable via `HERO_VISUAL_MODE = 'abstract'` in landingMedia.ts.
 */
export const HeroAbstractMotion: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const prevXRef = useRef<number | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (prevXRef.current === null) {
        prevXRef.current = e.clientX;
        return;
      }
      const deltaX = e.clientX - prevXRef.current;
      prevXRef.current = e.clientX;
      offsetRef.current = Math.max(-48, Math.min(48, offsetRef.current + deltaX * 0.08));
      const x = offsetRef.current;
      root.style.setProperty('--hx', `${x}px`);
      root.style.setProperty('--hy', `${-x * 0.35}px`);
      root.style.setProperty('--glow', `${50 + Math.abs(x) * 0.6}%`);
    };

    const handleMouseLeave = () => {
      prevXRef.current = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      style={
        {
          '--hx': '0px',
          '--hy': '0px',
          '--glow': '50%',
          background:
            'radial-gradient(ellipse 70% 55% at var(--glow) 42%, rgba(240,124,35,0.28), transparent 62%), #050505',
        } as React.CSSProperties
      }
    >
      <div
        className="absolute inset-[-10%] opacity-70"
        style={{
          transform: 'translate3d(var(--hx), var(--hy), 0)',
          background:
            'repeating-linear-gradient(105deg, transparent 0 28px, rgba(240,124,35,0.07) 28px 29px)',
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 w-[min(72vw,520px)] h-[min(72vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          transform:
            'translate(calc(-50% + var(--hx)), calc(-50% + var(--hy)))',
          background:
            'radial-gradient(circle, rgba(255,143,61,0.35) 0%, rgba(240,124,35,0.12) 38%, transparent 68%)',
          boxShadow: '0 0 120px rgba(240,124,35,0.25)',
        }}
      />
      <div
        className="absolute left-1/2 top-[58%] w-[min(58vw,380px)] h-24 -translate-x-1/2 rounded-full opacity-40 blur-2xl"
        style={{
          transform: 'translate(calc(-50% + calc(var(--hx) * -0.5)), 0)',
          background: 'linear-gradient(90deg, transparent, #f07c23, transparent)',
        }}
      />
    </div>
  );
};

export default HeroAbstractMotion;
