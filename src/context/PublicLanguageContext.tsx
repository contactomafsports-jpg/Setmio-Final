import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useApp } from './AppContext';
import {
  getBaseLanguage,
  normalizePublicLanguage,
  PUBLIC_LANG_STORAGE_KEY,
  type PublicLanguageCode,
} from '../lib/publicEsAr';

interface PublicLanguageContextValue {
  publicLanguage: PublicLanguageCode;
  setPublicLanguage: (code: PublicLanguageCode) => void;
}

const PublicLanguageContext = createContext<PublicLanguageContextValue | null>(null);

function readInitialPublicLanguage(fallback: PublicLanguageCode): PublicLanguageCode {
  if (typeof window === 'undefined') return fallback;
  try {
    const fromUrl = normalizePublicLanguage(new URLSearchParams(window.location.search).get('lang'));
    if (fromUrl) {
      localStorage.setItem(PUBLIC_LANG_STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    const saved = normalizePublicLanguage(localStorage.getItem(PUBLIC_LANG_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // Ignore storage/URL errors
  }
  return fallback;
}

function syncPublicLangQueryParam(lang: PublicLanguageCode) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('lang') !== lang) {
      url.searchParams.set('lang', lang);
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
  } catch {
    // Ignore URL errors
  }
}

export const PUBLIC_LANG_CHANGE_EVENT = 'setmio:public-lang-change';

function notifyPublicLanguageChange(lang: PublicLanguageCode) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<PublicLanguageCode>(PUBLIC_LANG_CHANGE_EVENT, { detail: lang }));
}

export const PublicLanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage } = useApp();
  const [publicLanguage, setPublicLanguageState] = useState<PublicLanguageCode>(() =>
    readInitialPublicLanguage(language)
  );

  // Sync document lang/dir, URL ?lang=, and notify listeners while active on the public site
  useEffect(() => {
    const apply = () => {
      if (typeof document !== 'undefined') {
        document.documentElement.lang = publicLanguage;
        document.documentElement.dir = publicLanguage === 'ar' ? 'rtl' : 'ltr';
      }
      if (publicLanguage === 'es-AR') {
        syncPublicLangQueryParam('es-AR');
      }
    };
    apply();
    notifyPublicLanguageChange(publicLanguage);
    // Child effects run before parent AppProvider effects; re-apply after commit if needed
    const timer = typeof window !== 'undefined' ? window.setTimeout(apply, 0) : null;
    return () => {
      if (timer !== null && typeof window !== 'undefined') {
        window.clearTimeout(timer);
      }
    };
  }, [publicLanguage, language]);

  // Listen to popstate for ?lang= changes across public navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const fromUrl = normalizePublicLanguage(new URLSearchParams(window.location.search).get('lang'));
      if (fromUrl) {
        if (fromUrl !== publicLanguage) {
          setPublicLanguageState(fromUrl);
          try {
            localStorage.setItem(PUBLIC_LANG_STORAGE_KEY, fromUrl);
          } catch {
            // Ignore
          }
        }
      } else if (publicLanguage === 'es-AR') {
        syncPublicLangQueryParam('es-AR');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [publicLanguage]);

  const setPublicLanguage = useCallback(
    (code: PublicLanguageCode) => {
      const next = normalizePublicLanguage(code) || 'es';
      setPublicLanguageState(next);
      try {
        localStorage.setItem(PUBLIC_LANG_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      if (next === 'es-AR') {
        // Ensure underlying base language is Spanish without overwriting ?lang=es-AR
        if (language !== 'es') {
          setLanguage('es');
        }
        syncPublicLangQueryParam('es-AR');
        if (typeof document !== 'undefined') {
          document.documentElement.lang = 'es-AR';
          document.documentElement.dir = 'ltr';
        }
      } else {
        setLanguage(getBaseLanguage(next));
        syncPublicLangQueryParam(next);
      }
      notifyPublicLanguageChange(next);
    },
    [language, setLanguage]
  );

  const value = useMemo(
    () => ({ publicLanguage, setPublicLanguage }),
    [publicLanguage, setPublicLanguage]
  );

  return (
    <PublicLanguageContext.Provider value={value}>
      {children}
    </PublicLanguageContext.Provider>
  );
};

export function usePublicLanguage(): PublicLanguageContextValue {
  const ctx = useContext(PublicLanguageContext);
  const { language, setLanguage } = useApp();
  if (ctx) return ctx;
  return {
    publicLanguage: language,
    setPublicLanguage: (code: PublicLanguageCode) => {
      setLanguage(getBaseLanguage(code));
    },
  };
}
