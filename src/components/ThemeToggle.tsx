import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';

interface ThemeToggleProps {
  className?: string;
  variant?: 'app' | 'nav';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '', variant = 'app' }) => {
  const { mode, toggle } = useTheme();
  const isDark = mode === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggle}
      className={
        variant === 'nav'
          ? `theme-toggle-nav ${className}`
          : `vs-btn-ghost vs-header-btn vs-header-btn-icon ${className}`
      }
      title={label}
      aria-label={label}
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
};
