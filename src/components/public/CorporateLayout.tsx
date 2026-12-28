import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, Home, Smartphone, Tag } from 'lucide-react';
import { CorporateHeader, CorporateFooter } from './CorporateHeader';
import { CookieBanner } from './CookieBanner';
import { PublicPage, useApp } from '../../context/AppContext';
import { PublicLanguageProvider, usePublicLanguage } from '../../context/PublicLanguageContext';
import { getCorporateCommon } from '../../locales/corporate';
import { navigateCorporateRoute } from './corporate/CorporatePrimitives';
import {
  PublicSetmioIntroSplash,
  markPublicIntroPlayed,
  resolveInitialPublicIntro,
  type PublicIntroStage,
} from './PublicSetmioLogo';

interface CorporateLayoutProps {
  children: React.ReactNode;
  onOpenDemo?: () => void;
  onOpenAuth?: () => void;
  onOpenRegister?: () => void;
  minimizedFooter?: boolean;
}

function getActiveDockIndex(page: PublicPage, pathname: string): number {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (
    clean.startsWith('/blog') ||
    clean.startsWith('/contacto') ||
    clean.startsWith('/demos') ||
    clean === '/demo' ||
    clean.startsWith('/demo/') ||
    clean.startsWith('/legal') ||
    clean.startsWith('/registro') ||
    clean === '/login' ||
    clean === '/recuperar-contrasena' ||
    clean === '/nueva-contrasena' ||
    clean === '/restablecer-contrasena' ||
    page === 'blog' ||
    page === 'article' ||
    page === 'contact' ||
    page === 'demo' ||
    page === 'legal' ||
    page === 'login' ||
    page === 'forgot_password' ||
    page === 'reset_password' ||
    page.startsWith('register_') ||
    page === 'not_found'
  ) {
    return -1;
  }
  if (clean === '/' || page === 'home') {
    return 0;
  }
  if (
    clean.startsWith('/para-jugadores') ||
    clean.startsWith('/jugadores') ||
    clean.startsWith('/player') ||
    clean.startsWith('/soluciones/jugadores') ||
    page === 'players_app' ||
    page === 'solution_players'
  ) {
    return 2;
  }
  if (
    clean.startsWith('/pro') ||
    clean.startsWith('/setmio-pro') ||
    clean.startsWith('/soluciones') ||
    clean.startsWith('/funcionalidades') ||
    clean.startsWith('/modulos') ||
    clean.startsWith('/domotica') ||
    page === 'pro' ||
    page === 'solutions' ||
    page.startsWith('solution_') ||
    page === 'features' ||
    page === 'modules' ||
    page.startsWith('module_')
  ) {
    return 1;
  }
  if (clean.startsWith('/precios') || page === 'pricing') {
    return 3;
  }
  return -1;
}

const MobileCorporateDock: React.FC<{ pathname: string }> = ({ pathname }) => {
  const { publicPage, setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const common = getCorporateCommon(language);
  const isRtl = language === 'ar';
  const activeIndex = getActiveDockIndex(publicPage, pathname);

  const tabs: Array<{
    path: string;
    page: PublicPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { path: '/', page: 'home', label: common.nav.home, icon: Home },
    { path: '/pro', page: 'pro', label: common.nav.pro, icon: Building2 },
    { path: '/para-jugadores', page: 'players_app', label: common.nav.player, icon: Smartphone },
    { path: '/precios', page: 'pricing', label: common.nav.pricing, icon: Tag },
  ];

  const offsetIndex = activeIndex >= 0 ? activeIndex : 0;
  const isPlayerActive = activeIndex === 2;

  return (
    <nav
      aria-label={common.nav.mainNav}
      className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-30 mx-auto max-w-md lg:hidden pointer-events-none"
    >
      <div className="pointer-events-auto relative rounded-full bg-[#0B1A2D]/95 dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]/95 backdrop-blur-md border border-white/[0.18] p-1 shadow-[0_12px_30px_rgba(11,26,45,0.42)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.68)]">
        {/* Sliding active pill: violet on Player, lime on Inicio/Pro/Precios (240ms cubic-bezier) */}
        <div
          aria-hidden="true"
          className="absolute inset-1 pointer-events-none grid grid-cols-4"
        >
          <div
            style={{
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transform: `translateX(${(isRtl ? -1 : 1) * offsetIndex * 100}%)`,
            }}
            className={`h-full w-full rounded-full transition-[transform,opacity,background-color,box-shadow] duration-[240ms] motion-reduce:transition-none ${
              isPlayerActive
                ? 'bg-[#8B5CF6] shadow-[0_4px_14px_rgba(139,92,246,0.38)]'
                : 'bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)]'
            } ${
              activeIndex >= 0 ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        <div className="relative z-10 grid grid-cols-4 items-center">
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeIndex === idx;
            return (
              <a
                key={tab.path}
                href={tab.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigateCorporateRoute(tab.path, tab.page, setPublicPage);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
                  isActive
                    ? isPlayerActive
                      ? 'text-white font-bold'
                      : 'text-[#0B1A2D] font-bold'
                    : 'text-white/80 hover:text-white font-medium'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:scale-100 ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                />
                <span className="whitespace-nowrap">{tab.label}</span>
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export function CorporateLayout({
  children,
  onOpenDemo,
  onOpenAuth,
  onOpenRegister,
  minimizedFooter,
}: CorporateLayoutProps) {
  const { publicPage } = useApp();
  const checkAuthPath = (path: string) =>
    path === '/login' ||
    path === '/recuperar-contrasena' ||
    path === '/nueva-contrasena' ||
    path === '/restablecer-contrasena' ||
    path.startsWith('/registro');

  const [pathname, setPathname] = useState(() =>
    typeof window === 'undefined' ? '/' : window.location.pathname
  );

  const [isAuthPath, setIsAuthPath] = useState(() => {
    if (typeof window === 'undefined') return false;
    return checkAuthPath(window.location.pathname);
  });

  useEffect(() => {
    const handleRouteChange = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      setIsAuthPath(checkAuthPath(nextPath));
    };
    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, []);

  const isAuthPage =
    publicPage === 'login' ||
    publicPage === 'forgot_password' ||
    publicPage === 'reset_password' ||
    publicPage.startsWith('register_');
  const isAuthRoute = isAuthPath || isAuthPage;

  const [cookieBannerOpen, setCookieBannerOpen] = useState(false);

  const shouldMinimize = minimizedFooter ?? isAuthRoute;
  const isHomeRoute = !isAuthRoute && publicPage === 'home';
  const [introStage] = useState<PublicIntroStage>(() => resolveInitialPublicIntro(isHomeRoute));
  const [showSplash, setShowSplash] = useState<boolean>(() => introStage === 'splash');
  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
    document.documentElement.classList.remove('setmio-boot');
  }, []);

  useEffect(() => {
    markPublicIntroPlayed();
    if (!showSplash || isAuthRoute) {
      if (isAuthRoute && showSplash) {
        setShowSplash(false);
      }
      document.documentElement.classList.remove('setmio-boot');
    }
  }, [showSplash, isAuthRoute]);

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const isDemoRoute =
    !isAuthRoute &&
    (publicPage === 'demo' ||
      cleanPath === '/demo' ||
      cleanPath.startsWith('/demo/') ||
      cleanPath.startsWith('/demos'));
  const hideDockForDemoCookies = isDemoRoute && cookieBannerOpen;
  const headerLogoEntrance = introStage === 'reload' ? 'reload' : 'none';

  const routeKey = `${publicPage}:${cleanPath}`;
  const initialRouteKeyRef = useRef<string>(routeKey);
  const [hasRouteChanged, setHasRouteChanged] = useState(false);

  useEffect(() => {
    if (routeKey !== initialRouteKeyRef.current) {
      setHasRouteChanged(true);
    }
  }, [routeKey]);

  return (
    <PublicLanguageProvider>
      <div className="min-h-screen bg-white text-[#0B1A2D] dark:bg-[#0B1A2D] dark:text-white flex flex-col justify-between transition-colors duration-200">
        {showSplash && !isAuthRoute && <PublicSetmioIntroSplash onDone={handleSplashDone} />}
        {!isAuthRoute && (
          <CorporateHeader
            onOpenDemo={onOpenDemo}
            onOpenAuth={onOpenAuth}
            onOpenRegister={onOpenRegister}
            logoEntrance={headerLogoEntrance}
            hideLogo={showSplash}
          />
        )}
        <main className={isAuthRoute || isHomeRoute ? 'flex-1' : 'flex-1 pt-16'}>
          <div
            key={hasRouteChanged ? routeKey : 'initial-route'}
            className={
              hasRouteChanged && !showSplash
                ? 'animate-corporate-page-enter motion-reduce:animate-none'
                : undefined
            }
          >
            {children}
          </div>
        </main>
        {!isAuthRoute && (
          <CookieBanner compactDemoBar={isDemoRoute} onOpenChange={setCookieBannerOpen} />
        )}
        <div className={hideDockForDemoCookies ? 'pb-24 sm:pb-0' : undefined}>
          <CorporateFooter minimized={shouldMinimize} />
        </div>
        {!isAuthRoute && (
          <div className={hideDockForDemoCookies ? 'hidden sm:block lg:hidden' : 'lg:hidden'}>
            <MobileCorporateDock pathname={pathname} />
          </div>
        )}
      </div>
    </PublicLanguageProvider>
  );
}
