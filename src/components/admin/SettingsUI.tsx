import React from 'react';
import { Save } from 'lucide-react';
import { ADMIN_INPUT_CLASS } from './AdminUI';

export const SETTINGS_CARD_CLASS =
  'rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-[0_1px_2px_rgba(11,26,45,0.03)] dark:shadow-none';

export const SETTINGS_BTN_PRIMARY =
  'min-h-[42px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-[0.98] whitespace-nowrap disabled:opacity-50 disabled:bg-slate-200 disabled:text-slate-500 disabled:dark:bg-[#132A45] disabled:dark:text-slate-400 disabled:hover:brightness-100 disabled:cursor-not-allowed disabled:active:scale-100';

export const SETTINGS_BTN_SECONDARY =
  'min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed';

export const SETTINGS_BTN_DANGER =
  'min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:border-rose-200 dark:hover:border-rose-500/40 inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap';

export const SETTINGS_ICON_BTN_DANGER =
  'w-9 h-9 min-w-[36px] min-h-[36px] rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/40 hover:bg-rose-50 dark:hover:bg-rose-500/10 inline-flex items-center justify-center transition cursor-pointer shrink-0';

export const SettingsIconBox: React.FC<{
  children: React.ReactNode;
  tone?: 'default' | 'lime' | 'navy';
  className?: string;
}> = ({ children, tone = 'default', className = '' }) => {
  const toneClass =
    tone === 'lime'
      ? 'bg-[#B7F229]/20 border-[#B7F229]/45 text-[#0B1A2D] dark:bg-[#B7F229]/12 dark:border-[#B7F229]/30 dark:text-[#B7F229]'
      : tone === 'navy'
      ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#132A45] dark:border-[#1A314D] dark:text-[#B7F229]'
      : 'bg-[#F5F7F8] border-[#E5E7EB] text-[#0B1A2D] dark:bg-[#071220] dark:border-[#1A314D] dark:text-[#B7F229]';

  return (
    <div
      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${toneClass} ${className}`}
    >
      {children}
    </div>
  );
};

export type SettingsBadgeTone = 'active' | 'primary' | 'custom' | 'neutral' | 'warning' | 'danger';

export const SettingsStatusBadge: React.FC<{
  children: React.ReactNode;
  tone?: SettingsBadgeTone;
  className?: string;
}> = ({ children, tone = 'neutral', className = '' }) => {
  const toneClass =
    tone === 'active'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
      : tone === 'primary'
      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#132A45] dark:text-white dark:border-[#24456C]'
      : tone === 'custom'
      ? 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30'
      : tone === 'warning'
      ? 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
      : tone === 'danger'
      ? 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
      : 'bg-[#F5F7F8] text-[#64748B] border-[#E5E7EB] dark:bg-[#071220] dark:text-slate-400 dark:border-[#1A314D]';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap shrink-0 ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
};

export const SettingsSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
}> = ({ checked, onChange, ariaLabel, disabled = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={onChange}
    className={`relative w-11 h-6 rounded-full border p-0.5 transition-colors shrink-0 flex items-center ${
      disabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
    } ${
      checked
        ? 'bg-[#0B1A2D] border-[#0B1A2D] dark:bg-[#132A45] dark:border-[#B7F229]/60'
        : 'bg-slate-200/90 border-slate-300/80 dark:bg-[#071220] dark:border-[#1A314D]'
    }`}
  >
    <span
      className={`block w-4.5 h-4.5 rounded-full transition-transform shadow-xs ${
        checked
          ? 'translate-x-5 bg-[#B7F229]'
          : 'translate-x-0 bg-white dark:bg-slate-500'
      }`}
    />
  </button>
);

export const SettingsCardHeader: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
}> = ({ icon, title, description, action, badge }) => (
  <div className="flex items-start justify-between gap-3">
    <div className="flex items-start gap-3 min-w-0">
      {icon && <SettingsIconBox>{icon}</SettingsIconBox>}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-bold tracking-tight text-[#0B1A2D] dark:text-white">
            {title}
          </h2>
          {badge}
        </div>
        {description && (
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>
    {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
  </div>
);

export const SettingsRow: React.FC<{
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  control: React.ReactNode;
  className?: string;
}> = ({ icon, title, description, control, className = '' }) => (
  <div className={`py-3.5 flex items-center justify-between gap-3 ${className}`}>
    <div className="flex items-center gap-3 min-w-0 flex-1">
      {icon && <div className="shrink-0">{icon}</div>}
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-[#0B1A2D] dark:text-white leading-snug">
          {title}
        </div>
        {description && (
          <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
            {description}
          </div>
        )}
      </div>
    </div>
    <div className="shrink-0 flex items-center gap-2">{control}</div>
  </div>
);

export const SettingsRadioCard: React.FC<{
  selected: boolean;
  onSelect: () => void;
  title: string;
  description?: string;
  trailing?: React.ReactNode;
}> = ({ selected, onSelect, title, description, trailing }) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    onClick={onSelect}
    className={`w-full text-left p-3.5 rounded-[16px] border transition flex items-start gap-3 cursor-pointer ${
      selected
        ? 'border-[#0B1A2D] bg-[#0B1A2D]/[0.03] dark:border-[#B7F229]/70 dark:bg-[#071220]'
        : 'border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:border-slate-300 dark:hover:border-[#24456C]'
    }`}
  >
    <span
      className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
        selected
          ? 'border-[#0B1A2D] dark:border-[#B7F229]'
          : 'border-slate-300 dark:border-slate-600'
      }`}
    >
      {selected && (
        <span className="w-2 h-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229]" />
      )}
    </span>
    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-[#0B1A2D] dark:text-white leading-snug">
          {title}
        </span>
        {trailing}
      </div>
      {description && (
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  </button>
);

export const SettingsUnitInput: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & {
    unit: string;
  }
> = ({ unit, className = '', ...props }) => {
  const wideUnit = unit.length > 2;
  return (
    <div className="relative">
      <input
        {...props}
        className={`${ADMIN_INPUT_CLASS} tabular-nums ${wideUnit ? 'pr-12' : 'pr-9'} ${className}`}
      />
      <span className="pointer-events-none select-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#64748B] dark:text-slate-400">
        {unit}
      </span>
    </div>
  );
};

export const SettingsSaveBar: React.FC<{
  dirty: boolean;
  label: string;
  hintDirty?: string;
  hintClean?: string;
  discardLabel?: string;
  onDiscard?: () => void;
  submitType?: 'submit' | 'button';
  onSubmit?: () => void;
}> = ({
  dirty,
  label,
  hintDirty = 'Tienes cambios sin guardar',
  hintClean = 'Todo guardado',
  discardLabel = 'Descartar',
  onDiscard,
  submitType = 'submit',
  onSubmit,
}) => (
  <div
    className={`${SETTINGS_CARD_CLASS} p-3.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
  >
    <p
      className={`text-xs font-medium ${
        dirty
          ? 'text-[#0B1A2D] dark:text-[#B7F229]'
          : 'text-[#64748B] dark:text-slate-400'
      }`}
    >
      {dirty ? hintDirty : hintClean}
    </p>
    <div className="flex items-center justify-end gap-2">
      {dirty && onDiscard && (
        <button
          type="button"
          onClick={onDiscard}
          className={SETTINGS_BTN_SECONDARY}
        >
          {discardLabel}
        </button>
      )}
      <button
        type={submitType}
        disabled={!dirty}
        onClick={submitType === 'button' ? onSubmit : undefined}
        className={`${SETTINGS_BTN_PRIMARY} flex-1 sm:flex-none px-5`}
      >
        <Save className="w-4 h-4" />
        <span>{label}</span>
      </button>
    </div>
  </div>
);
