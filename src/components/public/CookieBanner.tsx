import React, { useEffect, useState } from 'react';
import { Cookie, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { navigateCorporateRoute } from './corporate/CorporatePrimitives';
import { getCorporateCommon } from '../../locales/corporate';

const COOKIE_STORAGE_KEY = 'setmio_cookie_consent_v1';

type ConsentValue = 'all' | 'essential';

export const CookieBanner: React.FC = () => {
  const { setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const copy = getCorporateCommon(language).cookieBanner;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!saved) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }

    const handleOpenSettings = () => setOpen(true);
    window.addEventListener('setmio:open-cookie-settings', handleOpenSettings);
    return () => window.removeEventListener('setmio:open-cookie-settings', handleOpenSettings);
  }, []);

  const saveConsent = (value: ConsentValue) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          COOKIE_STORAGE_KEY,
          JSON.stringify({ preference: value, updatedAt: new Date().toISOString() })
        );
      } catch {
        // Ignore storage quota errors
      }
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label={copy.ariaLabel}
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-4 right-4 sm:left-auto sm:right-6 lg:bottom-6 z-40 sm:max-w-md rounded-2xl border border-[#E5E7EB] dark:border-white/[0.20] bg-white/95 dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)]/95 backdrop-blur-md p-5 shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[0_20px_50px_rgba(3,9,20,0.68)] text-[#0B1A2D] dark:text-white"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1A2D] dark:text-[#B7F229]">
          <Cookie className="w-4 h-4 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>{copy.title}</span>
        </div>
        <button
          type="button"
          onClick={() => saveConsent('essential')}
          aria-label={copy.closeModal}
          className="p-1 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-2.5 text-xs text-[#64748B] dark:text-slate-200 leading-relaxed">
        {copy.summaryBefore}
        <button
          type="button"
          onClick={() => navigateCorporateRoute('/legal?tab=cookies', 'legal', setPublicPage)}
          className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] underline underline-offset-2 cursor-pointer"
        >
          {copy.summaryLink}
        </button>
        {copy.summaryAfter}
      </p>

      <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <button
          type="button"
          onClick={() => saveConsent('all')}
          className="flex-1 min-h-[40px] rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          {copy.accept}
        </button>
        <button
          type="button"
          onClick={() => saveConsent('essential')}
          className="flex-1 min-h-[40px] rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white/30 bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          {copy.reject}
        </button>
      </div>
    </div>
  );
};

export default CookieBanner;
