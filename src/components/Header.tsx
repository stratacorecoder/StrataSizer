import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { SiteUseCase } from '../types/clientEstimator';
import { USE_CASE_PRESETS } from '../constants/clientEstimatorPresets';

gsap.registerPlugin(useGSAP);

interface HeaderProps {
  currentStep: number;
  onSelectPreset: (useCase: SiteUseCase) => void;
  onReset: () => void;
  onReplayTour?: () => void;
}

const QUICK_PRESETS: SiteUseCase[] = ['retail_mall', 'workplace', 'highway_corridor'];

export const Header: React.FC<HeaderProps> = ({
  currentStep: _currentStep,
  onSelectPreset,
  onReset,
  onReplayTour,
}) => {
  const headerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.vs-brand', {
        autoAlpha: 0,
        x: -16,
        duration: 0.55,
        ease: 'power2.out',
      });
      gsap.from('.vs-header-actions > *', {
        autoAlpha: 0,
        y: -8,
        duration: 0.4,
        stagger: 0.05,
        delay: 0.12,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      });
    },
    { scope: headerRef }
  );

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-line"
      style={{
        background: 'rgba(10, 10, 10, 0.86)',
        backdropFilter: 'blur(16px)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 lg:px-6 py-4 flex items-center justify-between gap-3">
        <div className="vs-brand flex items-center gap-3.5 min-w-0">
          <div
            className="w-11 h-11 rounded-md flex items-center justify-center text-white shrink-0 font-display font-extrabold text-lg"
            style={{
              background: 'linear-gradient(145deg, #ff8f3d, #d35400)',
            }}
            aria-hidden
          >
            S
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight leading-none">
              <span className="text-ink">Strata</span>
              <span className="text-sea">Sizer</span>
            </h1>
            <p className="text-[11px] uppercase tracking-[0.16em] text-sea mt-1.5 font-semibold truncate">
              Stratacore EV Platform · Client Estimator V3
            </p>
          </div>
        </div>

        <div className="vs-header-actions flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 mr-1">
            <span className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">Quick site</span>
            {QUICK_PRESETS.map((id) => {
              const preset = USE_CASE_PRESETS[id];
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className="vs-btn-soft"
                  title={preset.description}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          {onReplayTour && (
            <button
              type="button"
              onClick={onReplayTour}
              className="vs-btn-ghost !px-3 !py-2 text-xs hidden sm:inline-flex"
              title="Replay onboarding tour"
            >
              <Sparkles className="w-3.5 h-3.5 text-sea" />
              <span>Tour</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="vs-btn-ghost !px-3.5 !py-2 text-xs border-sea/35 text-sea hover:bg-sea/10"
            title="Reset all inputs to defaults"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
