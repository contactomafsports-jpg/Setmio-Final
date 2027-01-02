import React, { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { ThemeMode, useApp } from '../../context/AppContext';

export interface ThemeMenuButtonProps {
  /** Exact class names for the trigger button so each header preserves its geometry and colors. */
  buttonClassName?: string;
  /** Icon size/color classes for the trigger icon. */
  iconClassName?: string;
  /** Optional wrapper classes (e.g. `hidden sm:inline-flex` or `order-3 md:order-2`). */
  wrapperClassName?: string;
  /** Localized labels for options and accessible name. */
  labels?: {
    light: string;
    dark: string;
    system: string;
    ariaLabel?: string;
  };
  /** Horizontal alignment of the popover menu relative to the button. */
  align?: 'right' | 'left';
  /** Render icon for effective theme (sun/moon) or mode (sun/moon/monitor). Default shows mode icon. */
  showEffectiveIcon?: boolean;
}

const DEFAULT_LABELS = {
  light: 'Claro',
  dark: 'Oscuro',
  system: 'Sistema',
  ariaLabel: 'Tema de la interfaz',
};

export const ThemeMenuButton: React.FC<ThemeMenuButtonProps> = ({
  buttonClassName = 'w-10 h-10 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition-colors cursor-pointer shrink-0',
  iconClassName = 'w-[18px] h-[18px]',
  wrapperClassName = 'relative shrink-0',
  labels = DEFAULT_LABELS,
  align = 'right',
  showEffectiveIcon = false,
}) => {
  const { theme, effectiveTheme, setTheme } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const options: Array<{
    id: ThemeMode;
    label: string;
    sublabel?: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'light', label: labels.light, Icon: Sun },
    { id: 'dark', label: labels.dark, Icon: Moon },
    {
      id: 'system',
      label: labels.system,
      sublabel: effectiveTheme === 'dark' ? labels.dark : labels.light,
      Icon: Monitor,
    },
  ];

  const activeLabel =
    theme === 'light'
      ? labels.light
      : theme === 'dark'
        ? labels.dark
        : `${labels.system} (${effectiveTheme === 'dark' ? labels.dark : labels.light})`;

  const TriggerIcon = showEffectiveIcon
    ? effectiveTheme === 'dark'
      ? Sun
      : Moon
    : theme === 'light'
      ? Sun
      : theme === 'dark'
        ? Moon
        : Monitor;

  const ariaLabel = `${labels.ariaLabel || DEFAULT_LABELS.ariaLabel}: ${activeLabel}`;

  return (
    <div className={`relative ${wrapperClassName}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={buttonClassName}
        aria-label={ariaLabel}
        title={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <TriggerIcon className={iconClassName} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={labels.ariaLabel || DEFAULT_LABELS.ariaLabel}
          className={`absolute top-full mt-2 w-44 rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-[90] animate-in fade-in zoom-in-95 duration-100 motion-reduce:animate-none ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          {options.map(({ id, label, sublabel, Icon }) => {
            const isSelected = theme === id;
            return (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setTheme(id);
                  setOpen(false);
                }}
                className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer text-left ${
                  isSelected
                    ? 'bg-[#F5F7F8] dark:bg-[#132A45] text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                    : 'text-[#475569] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] font-medium'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {label}
                    {sublabel ? (
                      <span className="ml-1 text-[10px] font-normal text-[#64748B] dark:text-slate-400">
                        ({sublabel})
                      </span>
                    ) : null}
                  </span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ThemeMenuButton;
