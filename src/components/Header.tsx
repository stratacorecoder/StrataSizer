import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  LogOut,
  RefreshCw,
  Sparkles,
  MapPin,
  BatteryCharging,
  SlidersHorizontal,
  BarChart3,
  Zap,
  Activity,
  Cable,
  FileText,
  PieChart,
} from 'lucide-react';
import { FloatingStepNav } from './FloatingStepNav';
import { ThemeToggle } from './ThemeToggle';
import { WorkspaceSwitch } from './WorkspaceSwitch';
import type { WorkspaceId } from '../types/engineeringSizer';
import StrataSizerMark from './StrataSizerMark';

gsap.registerPlugin(useGSAP);

const CLIENT_STEPS = [
  { id: 1, name: 'Site', icon: MapPin },
  { id: 2, name: 'Chargers', icon: BatteryCharging },
  { id: 3, name: 'Adjust', icon: SlidersHorizontal },
  { id: 4, name: 'Summary', icon: BarChart3 },
];

const ENG_STEPS = [
  { id: 1, name: 'Power', icon: Zap },
  { id: 2, name: 'Loads', icon: Activity },
  { id: 3, name: 'Chargers', icon: BatteryCharging },
  { id: 4, name: 'Scope', icon: Cable },
  { id: 5, name: 'Quote', icon: FileText },
  { id: 6, name: 'Summary', icon: PieChart },
];

interface HeaderProps {
  workspace: WorkspaceId;
  onWorkspaceChange: (w: WorkspaceId) => void;
  currentStep: number;
  maxStepReached: number;
  setStep: (step: number) => void;
  onReset: () => void;
  onLogout: () => void;
  onReplayTour?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  workspace,
  onWorkspaceChange,
  currentStep,
  maxStepReached,
  setStep,
  onReset,
  onLogout,
  onReplayTour,
}) => {
  const headerRef = useRef<HTMLElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const stepsWrapRef = useRef<HTMLDivElement>(null);
  const prevWorkspace = useRef(workspace);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.vs-brand', {
        autoAlpha: 0,
        x: -10,
        duration: 0.4,
        ease: 'power2.out',
      });
    },
    { scope: headerRef }
  );

  // Animate dock + step bar whenever workspace changes
  useGSAP(
    () => {
      const dock = dockRef.current;
      const steps = stepsWrapRef.current;
      if (!dock || !steps) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const changed = prevWorkspace.current !== workspace;
      const goingToEng = workspace === 'engineering';
      prevWorkspace.current = workspace;

      if (!changed || reduced) {
        gsap.set(steps, { clearProps: 'all' });
        return;
      }

      const dir = goingToEng ? 1 : -1;
      const tl = gsap.timeline();

      tl.fromTo(
        dock,
        { boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.12), 0 8px 28px rgba(0,0,0,0.28)' },
        {
          boxShadow:
            'inset 0 1px 0 0 rgba(255,200,150,0.22), 0 8px 32px rgba(240,124,35,0.18), 0 0 0 1px rgba(240,124,35,0.2)',
          duration: 0.25,
          ease: 'power2.out',
        }
      )
        .fromTo(
          steps,
          { autoAlpha: 0, x: 18 * dir, scale: 0.96 },
          { autoAlpha: 1, x: 0, scale: 1, duration: 0.45, ease: 'power3.out' },
          0
        )
        .to(
          dock,
          {
            boxShadow:
              'inset 0 1px 0 0 rgba(255,255,255,0.12), 0 8px 28px rgba(0,0,0,0.28)',
            duration: 0.4,
            ease: 'power2.inOut',
          },
          0.35
        );
    },
    { dependencies: [workspace], scope: headerRef }
  );

  return (
    <header ref={headerRef} className="vs-app-header sticky top-0 z-40 no-print">
      <div className="vs-app-header-row w-full px-5 lg:px-8 flex items-center justify-between gap-4">
        <div className="vs-brand min-w-0 flex items-center gap-3">
          <StrataSizerMark className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-none">
            <span className="text-ink">Strata</span>
            <span className="text-sea">Sizer</span>
          </h1>
        </div>

        <div className="vs-header-actions flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          {workspace === 'client' && onReplayTour && (
            <button
              type="button"
              onClick={onReplayTour}
              className="vs-btn-ghost vs-header-btn vs-header-btn-icon hidden md:inline-flex"
              title="Replay onboarding tour"
            >
              <Sparkles className="w-5 h-5 text-sea" />
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="vs-btn-ghost vs-header-btn"
            title="Reset current workspace"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="vs-btn-ghost vs-header-btn border-danger/35 text-danger hover:bg-danger/10"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      <div className="w-full px-5 lg:px-8 pb-3">
        <div ref={dockRef} className="vs-nav-dock">
          <div className="vs-nav-dock-left">
            <WorkspaceSwitch workspace={workspace} onWorkspaceChange={onWorkspaceChange} />
          </div>

          <div ref={stepsWrapRef} className="vs-nav-dock-center">
            <FloatingStepNav
              key={workspace}
              steps={workspace === 'client' ? CLIENT_STEPS : ENG_STEPS}
              currentStep={currentStep}
              maxStepReached={maxStepReached}
              setStep={setStep}
              label={workspace === 'client' ? 'Business Case steps' : 'Site Sizing steps'}
            />
          </div>

          <div className="vs-nav-dock-right" aria-hidden />
        </div>
      </div>
    </header>
  );
};
