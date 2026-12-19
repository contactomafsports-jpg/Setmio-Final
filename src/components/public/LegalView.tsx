import React, { useState, useEffect } from 'react';
import { Cookie, FileText, Lock, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { SubpageHeaderNav } from './SubpageHeaderNav';
import {
  CorporateBreadcrumb,
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { CORPORATE_CONTACT } from '../../config/corporateContact';
import { getCorporateCommon, getPagesCopy } from '../../locales/corporate';

type LegalSection = 'all' | 'notice' | 'privacy' | 'cookies' | 'terms';

function getLegalTabFromUrl(): LegalSection {
  if (typeof window === 'undefined') return 'all';
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab')?.toLowerCase();
  const hashParam = window.location.hash.replace(/^#/, '').toLowerCase();
  const candidate = tabParam || hashParam;
  if (
    candidate === 'notice' ||
    candidate === 'privacy' ||
    candidate === 'cookies' ||
    candidate === 'terms'
  ) {
    return candidate;
  }
  return 'all';
}

export const LegalView: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const { currentTenant, isCorporateLanding, setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const [activeTab, setActiveTab] = useState<LegalSection>(getLegalTabFromUrl);
  const common = getCorporateCommon(language);
  const copy = getPagesCopy(language).legal;

  useEffect(() => {
    if (isCorporateLanding && typeof document !== 'undefined') {
      document.title = copy.pageTitle;
    }
  }, [isCorporateLanding, copy.pageTitle]);

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveTab(getLegalTabFromUrl());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const handleSelectTab = (tabId: LegalSection) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined' && isCorporateLanding) {
      const currentParams = new URLSearchParams(window.location.search);
      const nextParams = new URLSearchParams();
      if (tabId !== 'all') nextParams.set('tab', tabId);
      const langParam = currentParams.get('lang');
      if (langParam) nextParams.set('lang', langParam);
      const qs = nextParams.toString();
      const targetUrl = qs ? `/legal?${qs}` : '/legal';
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.replaceState({}, '', targetUrl);
      }
    }
  };

  const entityName = isCorporateLanding ? 'Setmio Pádel Pro' : currentTenant.name;
  const entityEmail = isCorporateLanding ? CORPORATE_CONTACT.emails.general : currentTenant.contactEmail;
  const entityAddress = isCorporateLanding
    ? copy.entityAddressCorp
    : currentTenant.address;

  const tabs: { id: LegalSection; label: string }[] = isCorporateLanding
    ? [
        { id: 'all', label: copy.tabs.all },
        { id: 'notice', label: copy.tabs.notice },
        { id: 'privacy', label: copy.tabs.privacy },
        { id: 'cookies', label: copy.tabs.cookies },
        { id: 'terms', label: copy.tabs.terms },
      ]
    : [
        { id: 'all', label: 'Documento completo' },
        { id: 'notice', label: 'Aviso legal' },
        { id: 'privacy', label: 'Privacidad y RGPD' },
        { id: 'cookies', label: 'Política de Cookies' },
        { id: 'terms', label: 'Condiciones de servicio' },
      ];

  const showSection = (id: Exclude<LegalSection, 'all'>) =>
    activeTab === 'all' || activeTab === id;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white py-12 sm:py-16 transition-colors duration-200 overflow-x-clip">
      <CorporateContainer narrow className="space-y-10">
        {isCorporateLanding ? (
          <CorporateBreadcrumb
            items={[
              { label: common.breadcrumbs.home, onClick: () => navigateCorporateRoute('/', 'home', setPublicPage) },
              { label: copy.breadcrumbCurrent },
            ]}
            onBack={onBack}
            backLabel={copy.backLabel}
          />
        ) : (
          <SubpageHeaderNav onBack={onBack} />
        )}

        <header className="space-y-3">
          {isCorporateLanding ? (
            <CorporateEyebrow>{copy.eyebrow}</CorporateEyebrow>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
              <span className="h-[2px] w-4 rounded-full bg-[var(--club-accent)]" aria-hidden="true" />
              <span>Transparencia y Cumplimiento</span>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-display">
            {isCorporateLanding ? copy.title : 'Información Legal y Protección de Datos'}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            {entityName} · {entityAddress}
          </p>
        </header>

        <div
          role="tablist"
          aria-label={isCorporateLanding ? copy.tabAria : 'Secciones legales'}
          className={`flex flex-wrap items-center gap-2 pb-3 border-b border-[#E5E7EB] ${
            isCorporateLanding ? 'dark:border-white/[0.12]' : 'dark:border-[#1A314D]'
          }`}
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectTab(tab.id)}
                className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                  isSelected
                    ? isCorporateLanding
                      ? 'bg-[#0B1A2D] text-[#B7F229] border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                      : 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] border-[var(--club-primary)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] dark:border-[var(--club-accent)]'
                    : isCorporateLanding
                    ? 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-[#64748B] dark:text-slate-200 border-[#E5E7EB] dark:border-white/[0.15] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 hover:text-[#0B1A2D] dark:hover:text-white'
                    : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          key={activeTab}
          className={`rounded-2xl bg-[#F7F9FC] border border-[#E5E7EB] divide-y divide-[#E5E7EB] text-sm text-slate-600 leading-relaxed animate-float-in motion-reduce:animate-none ${
            isCorporateLanding
              ? 'dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:border-white/[0.15] dark:divide-white/[0.12] dark:text-slate-200 dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)]'
              : 'dark:bg-[#0E2239] dark:border-[#1A314D] dark:divide-[#1A314D] dark:text-slate-300'
          }`}
        >
          {showSection('notice') && (
            <section className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-base font-bold text-[#0B1A2D] dark:text-white">
                <FileText
                  className={`w-4 h-4 shrink-0 ${
                    isCorporateLanding
                      ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                      : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                  }`}
                />
                <span>{isCorporateLanding ? copy.notice.heading : '1. Aviso Legal e Identificación'}</span>
              </div>
              {isCorporateLanding ? (
                <>
                  <p>
                    {copy.notice.p1Before}
                    <strong className="text-[#0B1A2D] dark:text-white">{entityName}</strong>
                    {copy.notice.p1Mid}
                    {entityAddress}
                    {copy.notice.p1Email}
                    <span className="font-medium text-[#0B1A2D] dark:text-slate-200">{entityEmail}</span>.
                  </p>
                  <p>
                    {copy.notice.p2Before}
                    <strong className="text-[#0B1A2D] dark:text-white">Setmio Pádel Pro</strong>
                    {copy.notice.p2After}
                  </p>
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-semibold text-[#64748B] dark:text-slate-300">
                      {copy.notice.marianoIntro}
                    </p>
                    <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm">
                      <li>
                        <strong className="text-[#0B1A2D] dark:text-white">{copy.notice.labelHolder}</strong>{' '}
                        Setmio Pádel Pro [Razón social: pendiente de completar por Mariano]
                      </li>
                      <li>
                        <strong className="text-[#0B1A2D] dark:text-white">{copy.notice.labelAddress}</strong>{' '}
                        [Domicilio social: pendiente de completar por Mariano]
                      </li>
                      <li>
                        <strong className="text-[#0B1A2D] dark:text-white">{copy.notice.labelTaxId}</strong>{' '}
                        [CIF/NIF: pendiente de completar por Mariano]
                      </li>
                      <li>
                        <strong className="text-[#0B1A2D] dark:text-white">{copy.notice.labelRegistry}</strong>{' '}
                        [Datos registrales: pendiente de completar por Mariano]
                      </li>
                    </ul>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    En cumplimiento del artículo 10 de la Ley 34/2002 de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de que este portal está operado por{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">{entityName}</strong>, con ámbito en{' '}
                    {entityAddress} y correo de contacto{' '}
                    <span className="font-medium text-[#0B1A2D] dark:text-slate-200">{entityEmail}</span>.
                  </p>
                  <p>
                    La plataforma digital de reservas y gestión está operada con aislamiento estricto de datos para{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">{entityName}</strong>.
                  </p>
                </>
              )}
            </section>
          )}

          {showSection('privacy') && (
            <section className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-base font-bold text-[#0B1A2D] dark:text-white">
                <Lock
                  className={`w-4 h-4 shrink-0 ${
                    isCorporateLanding
                      ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                      : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                  }`}
                />
                <span>{isCorporateLanding ? copy.privacy.heading : '2. Privacidad y Protección de Datos (RGPD)'}</span>
              </div>
              <p>
                {isCorporateLanding
                  ? copy.privacy.p1
                  : 'De conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), los datos personales facilitados mediante formularios o reservas se tratan exclusivamente para prestar los servicios solicitados y atender consultas técnicas o comerciales.'}
              </p>
              <p>
                {isCorporateLanding
                  ? copy.privacy.p2Before
                  : 'Los registros se alojan en infraestructura ubicada dentro de la Unión Europea con cifrado en tránsito y en reposo. Puedes ejercer tus derechos de acceso, rectificación o supresión escribiendo a '}
                <span className="font-medium text-[#0B1A2D] dark:text-slate-200">{entityEmail}</span>.
              </p>
            </section>
          )}

          {showSection('cookies') && (
            <section className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-base font-bold text-[#0B1A2D] dark:text-white">
                <Cookie
                  className={`w-4 h-4 shrink-0 ${
                    isCorporateLanding
                      ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                      : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                  }`}
                />
                <span>{isCorporateLanding ? copy.cookies.heading : '3. Política de Cookies'}</span>
              </div>
              <p>
                {isCorporateLanding
                  ? copy.cookies.intro
                  : 'Las cookies y tecnologías equivalentes de almacenamiento en navegador son pequeños archivos que permiten a la plataforma recordar información técnica necesaria para ofrecer una navegación segura y coherente.'}
              </p>
              {isCorporateLanding ? (
                <ul className="list-disc ps-5 space-y-2">
                  {copy.cookies.items.map((item) => (
                    <li key={item.title}>
                      <strong className="text-[#0B1A2D] dark:text-white">{item.title}</strong>{' '}
                      {item.desc}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <strong className="text-[#0B1A2D] dark:text-white">Cookies técnicas y de sesión:</strong>{' '}
                    estrictamente necesarias para gestionar la autenticación segura, la seguridad de formularios y la continuidad de la navegación.
                  </li>
                  <li>
                    <strong className="text-[#0B1A2D] dark:text-white">Cookies y almacenamiento de preferencias:</strong>{' '}
                    conservan opciones elegidas explícitamente por el usuario, como el modo visual claro/oscuro, el idioma o la selección de visualización en pantallas de información.
                  </li>
                  <li>
                    <strong className="text-[#0B1A2D] dark:text-white">Medición y analítica:</strong>{' '}
                    cuando aplique, permiten analizar de forma agregada el rendimiento de las páginas para detectar fallos y mejorar la usabilidad sin elaborar perfiles comerciales invasivos.
                  </li>
                </ul>
              )}
              <p>
                {isCorporateLanding
                  ? copy.cookies.outroBefore
                  : 'Puedes permitir, bloquear o eliminar las cookies instaladas en tu equipo mediante la configuración de privacidad de tu navegador habitual (Chrome, Safari, Firefox o Edge). Para cualquier consulta sobre esta política puedes escribir a '}
                <span className="font-medium text-[#0B1A2D] dark:text-slate-200">{entityEmail}</span>.
              </p>
              {isCorporateLanding && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('setmio:open-cookie-settings'));
                      }
                    }}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white/[0.28] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] dark:shadow-[0_4px_12px_rgba(3,9,20,0.28)] px-4 py-1.5 text-xs font-semibold text-[#0B1A2D] dark:text-white hover:bg-[#0B1A2D]/5 dark:hover:bg-white/[0.18] transition-colors cursor-pointer"
                  >
                    <Cookie className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>{copy.cookies.configureBtn}</span>
                  </button>
                </div>
              )}
            </section>
          )}

          {showSection('terms') && (
            <section className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-base font-bold text-[#0B1A2D] dark:text-white">
                <Shield
                  className={`w-4 h-4 shrink-0 ${
                    isCorporateLanding
                      ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                      : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                  }`}
                />
                <span>{isCorporateLanding ? copy.terms.heading : '4. Condiciones de Servicio y Uso'}</span>
              </div>
              {isCorporateLanding ? (
                <ul className="list-disc ps-5 space-y-2">
                  {copy.terms.corpItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    Las reservas pueden anularse hasta{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#0B1A2D] dark:text-white">
                      {currentTenant.settings.cancellationWindowHours}
                    </span>{' '}
                    horas antes del inicio según normativa del centro.
                  </li>
                  <li>
                    Es obligatorio el uso de calzado deportivo adecuado en pista.
                  </li>
                  <li>
                    Los códigos PIN de acceso son personales y válidos únicamente durante el horario reservado.
                  </li>
                </ul>
              )}
            </section>
          )}
        </div>
      </CorporateContainer>
    </main>
  );
};

export default LegalView;
