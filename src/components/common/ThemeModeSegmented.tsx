import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { ThemeMode, useApp } from '../../context/AppContext';

interface ThemeModeSegmentedProps {
  /** Optional custom labels (e.g. localized admin labels). */
  labels?: {
    light: string;
    dark: string;
    system: string;
  };
  /** Optional styling variant to match Player or Club white-label surfaces. */
  variant?: 'default' | 'player' | 'whitelabel';
  /** Compact mode for narrow dropdowns/menus. */
  compact?: boolean;
  /** Optional inline styles applied to the active button (for white-label colors). */
  activeStyle?: React.CSSProperties;
  /** Accessible group label. */
  ariaLabel?: string;
}

const DEFAULT_LABELS = {
  light: 'Claro',
  dark: 'Oscuro',
  system: 'Sistema',
};

export const ThemeModeSegmented: React.FC<ThemeModeSegmentedProps> = ({
  labels = DEFAULT_LABELS,
  variant = 'default',
  compact = false,
  activeStyle,
  ariaLabel = 'Tema de la interfaz',
}) => {
  const { theme, setTheme } = useApp();

  const options: Array<{
    id: ThemeMode;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'light', label: labels.light, Icon: Sun },
    { id: 'dark', label: labels.dark, Icon: Moon },
    { id: 'system', label: labels.system, Icon: Monitor },
  ];

  const getActiveClasses = (id: ThemeMode) => {
    if (variant === 'player') {
      return id === 'dark'
        ? 'bg-[#132A45] border border-[#244163] text-[#B7F229] font-bold shadow-2xs'
        : 'bg-white dark:bg-[#132A45] border border-[#E5E7EB] dark:border-[#244163] text-[#7C3AED] dark:text-[#B7F229] font-bold shadow-2xs';
    }
    if (variant === 'whitelabel') {
      return 'font-bold shadow-2xs';
    }
    return 'bg-white dark:bg-[#132A45] border border-[#E5E7EB] dark:border-[#244163] text-[#0B1A2D] dark:text-[#B7F229] font-bold shadow-2xs';
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`inline-flex items-center bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full ${
        compact ? 'p-0.5 gap-0.5' : 'p-1 gap-1'
      } w-full`}
    >
      {options.map(({ id, label, Icon }) => {
        const isSelected = theme === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setTheme(id)}
            style={isSelected && activeStyle ? activeStyle : undefined}
            className={`flex-1 inline-flex items-center justify-center rounded-full border border-transparent transition-colors cursor-pointer select-none whitespace-nowrap ${
              compact
                ? 'min-h-[30px] px-2 py-1 text-[11px] gap-1'
                : 'min-h-[34px] px-2.5 py-1.5 text-xs gap-1.5'
            } ${
              isSelected
                ? getActiveClasses(id)
                : 'text-[#475569] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white font-semibold'
            }`}
          >
            <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ThemeModeSegmented;
