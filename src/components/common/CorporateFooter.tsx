import React from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { Mail, Phone } from 'lucide-react';
import { SetmioLogo } from './SetmioLogo';
import { CORPORATE_CONTACT } from '../../config/corporateContact';
import { getCorporateCommon, getSolutionsCopy } from '../../locales/corporate';
import { navigateCorporateRoute } from '../public/corporate/CorporatePrimitives';

interface CorporateFooterProps {
  minimized?: boolean;
}

export const CorporateFooter: React.FC<CorporateFooterProps> = ({ minimized = false }) => {
  const { setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const common = getCorporateCommon(language);
  const solutionsCopy = getSolutionsCopy(language);

  const navigateTo = (path: string, page: PublicPage, e?: React.MouseEvent) => {
    e?.preventDefault();
    navigateCorporateRoute(path, page, setPublicPage);
  };

  if (minimized) {
    return (
      <footer className="border-t border-[#E5E7EB] dark:border-white/[0.14] bg-white dark:bg-[#0B1A2D] text-[#64748B] dark:text-white/75 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8 text-xs transition-colors">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-start">
          <div className="flex items-center gap-3">
            <SetmioLogo variant="horizontal" size="sm" showSubtitle={true} theme="auto" />
            <span className="hidden md:inline text-[#E5E7EB] dark:text-white/20">|</span>
            <span className="hidden md:inline text-[11px] text-[#64748B] dark:text-white/75">
              {common.footer.tagline}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>
              {`© ${new Date().getFullYear()} Setmio. ${common.footer.rightsReserved}`}
            </span>
            <span className="text-[#E5E7EB] dark:text-white/20">·</span>
            <a
              href="/legal"
              onClick={(e) => navigateTo('/legal', 'legal', e)}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition cursor-pointer"
            >
              {`${common.footer.legalNotice} · ${common.footer.privacy}`}
            </a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#0B1A2D] text-white/80 pt-16 sm:pt-20 pb-[calc(6.25rem+env(safe-area-inset-bottom))] lg:pb-20 border-t border-white/[0.14] text-xs">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Column 1: High-contrast white wordmark on dark navy footer */}
          <div className="md:col-span-4 space-y-5">
            <a
              href="/"
              onClick={(e) => navigateTo('/', 'home', e)}
              className="inline-flex items-center cursor-pointer focus:outline-none"
              aria-label={common.nav.backToHome}
            >
              <SetmioLogo variant="horizontal" size="md" showSubtitle={true} theme="dark" />
            </a>

            <p className="text-slate-300 leading-relaxed text-xs max-w-xs">
              {common.footer.tagline}
            </p>

            {/* Redes sociales en una sola fila (Instagram, Facebook, X, LinkedIn, WhatsApp) */}
            <div className="flex items-center gap-3 pt-1">
              {/* TODO: sustituir por el perfil real de Setmio cuando exista */}
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-transparent text-white hover:border-[#B7F229] hover:text-[#B7F229] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              {/* TODO: sustituir por el perfil real de Setmio cuando exista */}
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-transparent text-white hover:border-[#B7F229] hover:text-[#B7F229] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>

              {/* TODO: sustituir por el perfil real de Setmio cuando exista */}
              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                title="X"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-transparent text-white hover:border-[#B7F229] hover:text-[#B7F229] transition-colors"
              >
                <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* TODO: sustituir por el perfil real de Setmio cuando exista */}
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-transparent text-white hover:border-[#B7F229] hover:text-[#B7F229] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>

              {/* TODO: sustituir por el perfil real de Setmio cuando exista */}
              <a
                href="https://www.whatsapp.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-transparent text-white hover:border-[#B7F229] hover:text-[#B7F229] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                  <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Setmio Pro & Setmio Player */}
          <div className="md:col-span-3 space-y-6">
            <div>
              <h4 className="font-bold text-white mb-3.5 text-[11px] tracking-[0.14em] uppercase">
                Setmio Pro
              </h4>
              <ul className="space-y-0.5 sm:space-y-2 text-xs">
                <li>
                  <a
                    href="/pro"
                    onClick={(e) => navigateTo('/pro', 'pro', e)}
                    className="inline-flex min-h-[44px] sm:min-h-0 items-center font-semibold text-[#B7F229] hover:underline transition-colors text-start cursor-pointer"
                  >
                    {common.footer.proOverviewLink}
                  </a>
                </li>
                {[
                  { id: 'clubes' as const, path: '/soluciones/clubes', pageKey: 'solution_clubs' as PublicPage },
                  { id: 'escuelas' as const, path: '/soluciones/escuelas', pageKey: 'solution_schools' as PublicPage },
                  { id: 'profesores' as const, path: '/soluciones/profesores', pageKey: 'solution_coaches' as PublicPage },
                  { id: 'administraciones' as const, path: '/soluciones/administraciones', pageKey: 'solution_councils' as PublicPage },
                  { id: 'federaciones' as const, path: '/soluciones/federaciones', pageKey: 'solution_federations' as PublicPage },
                  { id: 'equipos' as const, path: '/soluciones/equipos', pageKey: 'solution_teams' as PublicPage },
                  { id: 'profesionales' as const, path: '/soluciones/jugadores-profesionales', pageKey: 'solution_pro_players' as PublicPage },
                  { id: 'organizador-eventos' as const, path: '/soluciones/organizador-eventos', pageKey: 'solution_event_organizers' as PublicPage },
                ].map((role) => (
                  <li key={role.id}>
                    <a
                      href={role.path}
                      onClick={(e) => navigateTo(role.path, role.pageKey, e)}
                      className="inline-flex min-h-[44px] sm:min-h-0 items-center text-slate-300 hover:text-[#B7F229] transition-colors text-start cursor-pointer"
                    >
                      {solutionsCopy.segments[role.id]?.shortTitle || solutionsCopy.segments[role.id]?.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/[0.14]">
              <h4 className="font-bold text-white mb-3 text-[11px] tracking-[0.14em] uppercase">
                Setmio Player
              </h4>
              <ul className="space-y-0.5 sm:space-y-2 text-xs">
                <li>
                  <a
                    href="/para-jugadores"
                    onClick={(e) => navigateTo('/para-jugadores', 'players_app', e)}
                    className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/80 hover:text-[#B7F229] transition-colors text-start cursor-pointer"
                  >
                    {common.footer.playerExpLink}
                  </a>
                </li>
                <li>
                  <a
                    href="/para-jugadores#capacidades"
                    onClick={(e) => navigateTo('/para-jugadores#capacidades', 'players_app', e)}
                    className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/80 hover:text-[#B7F229] transition-colors text-start cursor-pointer"
                  >
                    {common.footer.playerCapabilitiesLink}
                  </a>
                </li>
                <li>
                  <a
                    href="/precios?producto=player"
                    onClick={(e) => navigateTo('/precios?producto=player', 'pricing', e)}
                    className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-[#B7F229] transition-colors text-start cursor-pointer"
                  >
                    {common.footer.playerPricingLink}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Plataforma */}
          <div className="md:col-span-2">
            <h4 className="font-bold text-white mb-3.5 text-[11px] tracking-[0.14em] uppercase">
              {common.footer.groupPlatform}
            </h4>
            <ul className="space-y-0.5 sm:space-y-2.5 text-xs">
              <li>
                <a
                  href="/pro"
                  onClick={(e) => navigateTo('/pro', 'pro', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/85 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.setmioProBrand}
                </a>
              </li>
              <li>
                <a
                  href="/para-jugadores"
                  onClick={(e) => navigateTo('/para-jugadores', 'players_app', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/85 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.setmioPlayerTitle}
                </a>
              </li>
              <li>
                <a
                  href="/soluciones"
                  onClick={(e) => navigateTo('/soluciones', 'solutions', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.solutionsByProfile}
                </a>
              </li>
              <li>
                <a
                  href="/funcionalidades"
                  onClick={(e) => navigateTo('/funcionalidades', 'features', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.modules}
                </a>
              </li>
              <li>
                <a
                  href="/domotica"
                  onClick={(e) => navigateTo('/domotica', 'modules', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.domotica}
                </a>
              </li>
              <li>
                <a
                  href="/precios"
                  onClick={(e) => navigateTo('/precios', 'pricing', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.pricing}
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => navigateTo('/blog', 'blog', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.blog}
                </a>
              </li>
              <li>
                <a
                  href="/demo"
                  onClick={(e) => navigateTo('/demo', 'demo', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.demo}
                </a>
              </li>
              <li>
                <a
                  href="/login"
                  onClick={(e) => navigateTo('/login', 'login', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-white/75 hover:text-white transition-colors text-start cursor-pointer"
                >
                  {common.nav.access}
                </a>
              </li>
              <li>
                <a
                  href="/registro/paso-1"
                  onClick={(e) => navigateTo('/registro/paso-1', 'register_step_1', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-[#B7F229] hover:text-[#B7F229]/85 font-semibold transition-colors text-start cursor-pointer"
                >
                  {common.nav.register}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contacto */}
          <div className="md:col-span-3">
            <h4 className="font-bold text-white mb-3.5 text-[11px] tracking-[0.14em] uppercase">
              {common.footer.contactLink}
            </h4>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              {common.directBand.eyebrow} · {common.directBand.title}
            </p>
            <div className="space-y-3 text-xs">
              <a
                href={`mailto:${CORPORATE_CONTACT.emails.general}`}
                className="flex items-center gap-2.5 text-white hover:text-[#B7F229] transition-colors font-medium"
              >
                <Mail className="w-4 h-4 text-[#B7F229] shrink-0" />
                <span>{CORPORATE_CONTACT.emails.general}</span>
              </a>
              {CORPORATE_CONTACT.showPhones && (
                <a
                  href={`tel:${CORPORATE_CONTACT.phones.main.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-slate-300 shrink-0" />
                  <span className="font-mono tabular-nums">{CORPORATE_CONTACT.phones.main}</span>
                </a>
              )}
              <div className="pt-2">
                <a
                  href="/contacto"
                  onClick={(e) => navigateTo('/contacto', 'contact', e)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center text-xs font-semibold text-[#B7F229] hover:underline text-start cursor-pointer"
                >
                  {common.footer.adviseLink} →
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-7 border-t border-white/[0.14] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-start text-[11px] text-white/75">
          <div>
            {`© ${new Date().getFullYear()} Setmio. ${common.footer.rightsReserved}`}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <a
              href="/legal"
              onClick={(e) => navigateTo('/legal', 'legal', e)}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white transition-colors cursor-pointer"
            >
              {common.footer.legalNotice}
            </a>
            <span className="text-white/30">·</span>
            <a
              href="/legal?tab=privacy"
              onClick={(e) => navigateTo('/legal?tab=privacy', 'legal', e)}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white transition-colors cursor-pointer"
            >
              {common.footer.privacy}
            </a>
            <span className="text-white/30">·</span>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('setmio:open-cookie-settings'));
                }
              }}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white transition-colors cursor-pointer"
            >
              {common.footer.configureCookies}
            </button>
            <span className="text-white/30">·</span>
            <a
              href="/contacto"
              onClick={(e) => navigateTo('/contacto', 'contact', e)}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white transition-colors cursor-pointer"
            >
              {common.footer.contactLink}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default CorporateFooter;
