import React from 'react';

/** Shared dark + orange atmosphere — replaces MotionSites llama background videos. */
export const LandingAtmosphere: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 35%, rgba(240,124,35,0.16), transparent 58%), radial-gradient(ellipse 50% 40% at 12% 80%, rgba(211,84,0,0.1), transparent 55%), radial-gradient(ellipse 45% 35% at 90% 20%, rgba(255,143,61,0.08), transparent 50%), #050505',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.04]" />
      <div
        className="absolute -left-1/4 top-1/3 w-[60%] h-[40%] rounded-full opacity-30 blur-3xl"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(240,124,35,0.2), transparent)' }}
      />
    </div>
  );
};

export default LandingAtmosphere;
