import React, { useEffect, useState } from 'react';
import { CorporateHeader, CorporateFooter } from './CorporateHeader';
import { CookieBanner } from './CookieBanner';

interface CorporateLayoutProps {
  children: React.ReactNode;
  onOpenDemo?: () => void;
  onOpenAuth?: () => void;
  onOpenRegister?: () => void;
  minimizedFooter?: boolean;
}

export function CorporateLayout({
  children,
  onOpenDemo,
  onOpenAuth,
  onOpenRegister,
  minimizedFooter,
}: CorporateLayoutProps) {
  const checkAuthPath = (path: string) =>
    path === '/login' || path === '/recuperar-contrasena' || path.startsWith('/registro');

  const [isAuthRoute, setIsAuthRoute] = useState(() => {
    if (typeof window === 'undefined') return false;
    return checkAuthPath(window.location.pathname);
  });

  useEffect(() => {
    const handleRouteChange = () => {
      setIsAuthRoute(checkAuthPath(window.location.pathname));
    };
    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, []);

  const shouldMinimize = minimizedFooter ?? isAuthRoute;

  return (
    <div className="min-h-screen bg-white text-[#0B1A2D] dark:bg-[#0B1A2D] dark:text-white flex flex-col justify-between transition-colors duration-200">
      {!isAuthRoute && (
        <CorporateHeader onOpenDemo={onOpenDemo} onOpenAuth={onOpenAuth} onOpenRegister={onOpenRegister} />
      )}
      <main className={isAuthRoute ? 'flex-1' : 'flex-1 pt-16'}>{children}</main>
      {!isAuthRoute && <CookieBanner />}
      <CorporateFooter minimized={shouldMinimize} />
    </div>
  );
}
