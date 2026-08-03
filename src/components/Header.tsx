import React from 'react';
import { Zap, RefreshCw, Layers } from 'lucide-react';
import type { LocationType } from '../types';
import { LOCATION_PRESETS } from '../constants/config';

interface HeaderProps {
  currentStep: number;
  onSelectPreset: (presetId: LocationType) => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentStep: _currentStep, onSelectPreset, onReset }) => {
  return (
    <header className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-40 px-4 lg:px-8 py-3.5 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-600/20 text-white">
            <Zap className="w-6 h-6 fill-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">VoltSizer PH</h1>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                ₱ PHP Market MVP
              </span>
            </div>
            <p className="text-xs text-slate-500">
              EV Charging Station Sizing & Financial ROI Estimator
            </p>
          </div>
        </div>

        {/* Quick Location Presets & Actions */}
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <div className="hidden md:flex items-center bg-slate-100 border border-slate-200 rounded-lg p-1 text-xs">
            <span className="text-slate-500 px-2 flex items-center gap-1 font-medium">
              <Layers className="w-3.5 h-3.5" /> Presets:
            </span>
            {Object.values(LOCATION_PRESETS).slice(0, 3).map((preset) => (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset.id)}
                className="px-2.5 py-1 text-slate-700 hover:text-emerald-700 hover:bg-white rounded font-medium transition-all shadow-2xs"
                title={preset.description}
              >
                {preset.name.split('/')[0]}
              </button>
            ))}
          </div>

          <button
            onClick={onReset}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg shadow-xs transition-all"
            title="Reset form to defaults"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
