import React, { useEffect, useRef, useState } from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  Dumbbell,
  Facebook,
  Globe,
  GraduationCap,
  Instagram,
  Lock,
  Mail,
  MessageCircle,
  Play,
  Send,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { RoleSelectorModal } from '../common/RoleSelectorModal';
import { SetmioLogo } from '../common/SetmioLogo';
import {
  CorporateContainer,
  CorporateCtaBanner,
  CorporateEyebrow,
  CorporateMediaFrame,
  CorporatePrimaryButton,
  CorporateSecondaryButton,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  HomeAiChannelItem,
  HomeContent,
  loadHomeContent,
  subscribeHomeContent,
} from '../../content/home';

interface SetmioCorporateLandingProps {
  onOpenAuth: () => void;
  onExploreClub: (slug: string) => void;
  onOpenDemoRoleModal?: () => void;
  onOpenOnboarding?: () => void;
  onOpenFeatures?: () => void;
}

const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}> = ({ children, className = '', delayMs = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (visible || typeof window === 'undefined') return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const StaggeredPlayerList: React.FC<{
  points: HomeContent['playerSection']['points'];
}> = ({ points }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (revealed || typeof window === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <div ref={containerRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {points.map((point, idx) => {
        const Icon = PLAYER_ICONS[idx % PLAYER_ICONS.length];
        return (
          <div
            key={point.id}
            style={{ transitionDelay: revealed ? `${idx * 80}ms` : '0ms' }}
            className={`p-4 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/70 dark:border-[#1A314D] flex items-start gap-3.5 transition-[opacity,transform] duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#8B5CF6] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center shrink-0">
              <Icon className="w-4.5 h-4.5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                {point.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {point.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const MODULE_ICONS = [
  Calendar,
  GraduationCap,
  Trophy,
  CreditCard,
  Users,
  Lock,
  ShoppingBag,
  Globe,
];

const PLAYER_ICONS = [
  BarChart3,
  Dumbbell,
  Swords,
  Users,
  Video,
  CalendarCheck,
  Building2,
];

const AI_CAPABILITY_ICONS = [Clock, CalendarCheck, Sparkles, UserCheck];

function renderChannelIcon(id: HomeAiChannelItem['id'], className = 'w-4 h-4') {
  switch (id) {
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'instagram':
      return <Instagram className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'web':
    default:
      return <Globe className={className} />;
  }
}

export const SetmioCorporateLanding: React.FC<SetmioCorporateLandingProps> = ({
  onExploreClub: _onExploreClub,
  onOpenDemoRoleModal,
  onOpenOnboarding,
}) => {
  const { triggerDemoToast, setPublicPage, t } = useApp();
  void _onExploreClub;

  const [content, setContent] = useState<HomeContent>(() => loadHomeContent());

  const [introStage, setIntroStage] = useState<'mounting' | 'enter' | 'exit' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    if (window.scrollY > 24) return 'done';
    return loadHomeContent().introBrand.enabled ? 'mounting' : 'done';
  });

  const [heroVisible, setHeroVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    if (window.scrollY > 24) return true;
    return !loadHomeContent().introBrand.enabled;
  });

  const [proImgFailed, setProImgFailed] = useState(false);
  const [playerImgFailed, setPlayerImgFailed] = useState(false);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [clubName, setClubName] = useState('');
  const [clubSlug, setClubSlug] = useState('');
  const [clubCourts, setClubCourts] = useState(4);
  const [clubCity, setClubCity] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  useEffect(() => {
    return subscribeHomeContent((next) => {
      setContent(next);
      setProImgFailed(false);
      setPlayerImgFailed(false);
    });
  }, []);

  // 0. Animación de marca sutil (<= 1.8 s, logo oficial horizontal, saltable con scroll o clic)
  useEffect(() => {
    if (introStage === 'done') {
      const raf = window.requestAnimationFrame(() => setHeroVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const dismissNow = () => {
      setIntroStage('done');
      setHeroVisible(true);
    };

    window.addEventListener('wheel', dismissNow, { passive: true, once: true });
    window.addEventListener('touchstart', dismissNow, { passive: true, once: true });
    window.addEventListener('scroll', dismissNow, { passive: true, once: true });
    window.addEventListener('keydown', dismissNow, { once: true });
    window.addEventListener('click', dismissNow, { once: true });

    let raf1 = 0;
    let raf2 = 0;
    if (introStage === 'mounting') {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setIntroStage('enter');
        });
      });
    }

    // Entrada 800 ms + pausa breve -> salida 500 ms (total 1.65 s <= 1.8 s)
    const exitTimer = window.setTimeout(() => {
      setIntroStage((prev) => (prev === 'mounting' || prev === 'enter' ? 'exit' : prev));
      setHeroVisible(true);
    }, 1150);

    const endTimer = window.setTimeout(() => {
      setIntroStage('done');
      setHeroVisible(true);
    }, 1650);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(exitTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener('wheel', dismissNow);
      window.removeEventListener('touchstart', dismissNow);
      window.removeEventListener('scroll', dismissNow);
      window.removeEventListener('keydown', dismissNow);
      window.removeEventListener('click', dismissNow);
    };
  }, [introStage]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleOpenDemo = () => {
    if (onOpenDemoRoleModal) {
      onOpenDemoRoleModal();
    } else {
      setLocalDemoModalOpen(true);
    }
  };

  const handleOpenRegister = () => {
    if (onOpenOnboarding) {
      onOpenOnboarding();
    } else {
      setRegisterModalOpen(true);
    }
  };

  const handleRegisterClubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterModalOpen(false);
    triggerDemoToast(
      t('home.registerToast.title', 'Solicitud registrada'),
      t('home.registerToast.desc', 'Hemos recibido los datos de tu entidad para iniciar el alta e implantación.'),
      'success'
    );
  };

  const activeChannels = content.platformSection.aiAgent.channels.filter((c) => c.enabled);
  const displayedChannels =
    activeChannels.length > 0 ? activeChannels : content.platformSection.aiAgent.channels;

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 0. ANIMACIÓN DE MARCA — Logo oficial horizontal sobre #0B1A2D, sutil y máx. 1,8 s */}
      {introStage !== 'done' && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[60] bg-[#0B1A2D] flex items-center justify-center pointer-events-none transition-opacity duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden ${
            introStage === 'exit' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div
            className={`px-6 transition-[opacity,transform] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              introStage === 'mounting'
                ? 'opacity-0 scale-[0.96] translate-y-2'
                : 'opacity-100 scale-100 translate-y-0'
            }`}
          >
            <SetmioLogo variant="horizontal" theme="dark" size="xl" showSubtitle={true} />
          </div>
        </div>
      )}

      {/* 1. HERO — 55% texto / 45% imagen en escritorio, 1 columna en móvil, animación escalonada */}
      <section className="bg-white dark:bg-[#0B1A2D] border-b border-slate-200/80 dark:border-[#1A314D] py-12 sm:py-20 lg:py-24">
        <CorporateContainer>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] gap-10 lg:gap-14 items-center">
            <div className="space-y-6 sm:space-y-8 min-w-0">
              <h1
                className={`text-[36px] sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] text-balance font-display transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                  heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
              >
                {content.hero.title}
              </h1>

              <p
                style={{ transitionDelay: heroVisible ? '120ms' : '0ms' }}
                className={`text-base sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl font-normal transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                  heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
              >
                {content.hero.subtitle}
              </p>

              <div
                style={{ transitionDelay: heroVisible ? '240ms' : '0ms' }}
                className={`flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1 transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                  heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
              >
                <CorporatePrimaryButton onClick={handleOpenRegister}>
                  {content.hero.primaryCta}
                </CorporatePrimaryButton>

                <CorporateSecondaryButton
                  onClick={handleOpenDemo}
                  icon={<Play className="w-3.5 h-3.5 fill-current shrink-0" />}
                >
                  {content.hero.secondaryCta}
                </CorporateSecondaryButton>
              </div>
            </div>

            <div
              className={`min-w-0 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 ${
                heroVisible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <CorporateMediaFrame
                src={content.hero.imageUrl}
                videoSrc={content.hero.videoUrl || undefined}
                alt={content.hero.imageAlt}
                aspectClass="aspect-[16/10]"
                fallbackLabel="Setmio · Pádel"
                className="rounded-[24px] shadow-lg shadow-[#0B1A2D]/5 dark:shadow-black/30"
              />
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 2. TARJETAS SETMIO PRO / SETMIO PLAYER — 16:9 escritorio (~320px), 4:3 móvil (~280px), contenido arriba a la izquierda */}
      <section className="py-12 sm:py-16 bg-[#F5F7F8] dark:bg-[#081424] border-b border-slate-200/80 dark:border-[#1A314D]">
        <CorporateContainer>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Tarjeta Pro -> /soluciones */}
            <RevealBlock>
              <button
                type="button"
                onClick={() => navigate('/soluciones', 'solutions')}
                className="group relative w-full aspect-[4/3] md:aspect-[16/9] min-h-[260px] max-h-[290px] md:min-h-[285px] md:max-h-[320px] rounded-[24px] overflow-hidden bg-[#0B1A2D] text-left shadow-md shadow-[#0B1A2D]/10 dark:shadow-black/40 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none cursor-pointer focus-visible:outline-none"
              >
                {!proImgFailed && (
                  <img
                    src={content.splitCards.pro.imageUrl}
                    alt={content.splitCards.pro.imageAlt}
                    onError={() => setProImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,26,45,0.85)_0%,rgba(11,26,45,0.58)_55%,rgba(11,26,45,0.12)_100%)]"
                />

                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col items-start justify-start gap-4 max-w-md">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display leading-tight">
                    <span className="text-white">{content.splitCards.pro.prefix} </span>
                    <span className="text-[#B7F229]">{content.splitCards.pro.highlight}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                    {content.splitCards.pro.subtitle}
                  </p>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#B7F229] text-[#0B1A2D] px-4 py-2 text-xs font-extrabold shadow-sm transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none">
                    <span>{content.splitCards.pro.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                </div>
              </button>
            </RevealBlock>

            {/* Tarjeta Player -> /para-jugadores */}
            <RevealBlock delayMs={80}>
              <button
                type="button"
                onClick={() => navigate('/para-jugadores', 'players_app')}
                className="group relative w-full aspect-[4/3] md:aspect-[16/9] min-h-[260px] max-h-[290px] md:min-h-[285px] md:max-h-[320px] rounded-[24px] overflow-hidden bg-[#0B1A2D] text-left shadow-md shadow-[#0B1A2D]/10 dark:shadow-black/40 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none cursor-pointer focus-visible:outline-none"
              >
                {!playerImgFailed && (
                  <img
                    src={content.splitCards.player.imageUrl}
                    alt={content.splitCards.player.imageAlt}
                    onError={() => setPlayerImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,26,45,0.85)_0%,rgba(11,26,45,0.58)_55%,rgba(11,26,45,0.12)_100%)]"
                />

                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col items-start justify-start gap-4 max-w-md">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display leading-tight">
                    <span className="text-white">{content.splitCards.player.prefix} </span>
                    <span className="text-[#8B5CF6]">{content.splitCards.player.highlight}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                    {content.splitCards.player.subtitle}
                  </p>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] text-white px-4 py-2 text-xs font-extrabold shadow-sm transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none">
                    <span>{content.splitCards.player.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                </div>
              </button>
            </RevealBlock>
          </div>
        </CorporateContainer>
      </section>

      {/* 3 & 4. TODO LO NECESARIO EN UNA PLATAFORMA (encima de Club) + AGENTE IA Y CANALES COMPLETO */}
      <section className="py-16 sm:py-24 bg-white dark:bg-[#0B1A2D] border-b border-slate-200/80 dark:border-[#1A314D]">
        <CorporateContainer className="space-y-12 sm:space-y-14">
          <RevealBlock className="max-w-3xl space-y-3">
            <CorporateEyebrow>{content.platformSection.eyebrow}</CorporateEyebrow>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {content.platformSection.title}
            </h2>
          </RevealBlock>

          {/* 3 columnas iguales en escritorio: Marca blanca, Web pública, Agente IA */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 1. Marca blanca */}
            <RevealBlock className="p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.whiteLabel.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.whiteLabel.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0B1A2D] text-white space-y-3">
                  <div className="text-[10px] font-semibold text-slate-300">
                    {content.platformSection.whiteLabel.adminLabel}
                  </div>
                  <div className="h-5 flex items-center">
                    <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-2 w-4/5 rounded bg-white/20" />
                    <div className="h-2 w-3/5 rounded bg-[#B7F229]/70" />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] space-y-3">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {content.platformSection.whiteLabel.clubViewLabel}
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0 h-5">
                    <span className="w-4 h-4 rounded-md bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[9px] font-black flex items-center justify-center shrink-0">
                      C
                    </span>
                    <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {content.platformSection.whiteLabel.sampleClubName}
                    </span>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-2 w-4/5 rounded bg-slate-200 dark:bg-white/20" />
                    <div className="h-2 w-3/5 rounded bg-[#0B1A2D]/35 dark:bg-white/35" />
                  </div>
                </div>
              </div>
            </RevealBlock>

            {/* 2. Web pública del club o profesional */}
            <RevealBlock
              delayMs={80}
              className="p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-col justify-between gap-6"
            >
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.publicWeb.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.publicWeb.description}
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] overflow-hidden">
                <div className="px-3.5 py-2 border-b border-slate-200 dark:border-[#1A314D] flex items-center gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                  <Globe className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span className="truncate">{content.platformSection.publicWeb.domainPreview}</span>
                </div>
                <div className="p-4 space-y-3">
                  <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                    {content.platformSection.publicWeb.sampleHeading}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-lg bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-[11px] font-bold">
                      Reservar pista
                    </span>
                    <span className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1A314D] text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      Escuela
                    </span>
                  </div>
                </div>
              </div>
            </RevealBlock>

            {/* 3. Agente IA omnicanal */}
            <RevealBlock
              delayMs={160}
              className="p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-col justify-between gap-6"
            >
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.aiAgentCard.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.aiAgentCard.description}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                      {content.platformSection.aiAgent.agentName}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                    24/7
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.aiAgentCard.highlightNote}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                  {displayedChannels.map((ch) => (
                    <span
                      key={ch.id}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg ${
                        ch.id === 'whatsapp'
                          ? 'bg-[#25D366]/15 text-[#128C7E] dark:text-[#25D366] font-bold'
                          : 'bg-[#F5F7F8] dark:bg-[#0E2239] text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {renderChannelIcon(ch.id, 'w-3 h-3')}
                      <span>{ch.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>

          {/* 4. SUBSECCIÓN COMPLETA: Agente IA y canales de comunicación */}
          <RevealBlock>
            <div className="rounded-[24px] bg-[#F5F7F8] dark:bg-[#081424] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-10 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Izquierda: título, subtítulo, 4 puntos y nota marca blanca */}
                <div className="lg:col-span-7 space-y-6 min-w-0">
                  <div className="space-y-3">
                    <CorporateEyebrow>Agente IA y canales</CorporateEyebrow>
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-tight font-display">
                      {content.platformSection.aiAgent.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {content.platformSection.aiAgent.subtitle}
                    </p>
                  </div>

                  {/* Qué hace el agente: 4 puntos con icono */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {content.platformSection.aiAgent.capabilities.map((cap, idx) => {
                      const Icon = AI_CAPABILITY_ICONS[idx % AI_CAPABILITY_ICONS.length];
                      return (
                        <div
                          key={cap.id}
                          className="p-4 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex items-start gap-3"
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-[#B7F229] border border-slate-200/70 dark:border-[#1A314D] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <h4 className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                              {cap.title}
                            </h4>
                            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {cap.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-l-2 border-[#B7F229] pl-3.5">
                    {content.platformSection.aiAgent.whiteLabelNote}
                  </p>
                </div>

                {/* Derecha: Mockup en código de ventana de chat omnicanal */}
                <div className="lg:col-span-5 rounded-[24px] bg-[#0B1A2D] border border-[#1A314D] text-white overflow-hidden shadow-lg shadow-[#0B1A2D]/10 dark:shadow-black/40">
                  {/* Cabecera chat con avatar del club */}
                  <div className="px-5 py-3.5 bg-[#081424] border-b border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-white text-[#0B1A2D] font-black text-xs flex items-center justify-center shrink-0">
                        C
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {content.platformSection.whiteLabel.sampleClubName}
                        </div>
                        <div className="text-[10px] text-[#B7F229] font-medium truncate">
                          {content.platformSection.aiAgent.agentName} · En línea
                        </div>
                      </div>
                    </div>
                    <Bot className="w-4 h-4 text-[#B7F229] shrink-0" />
                  </div>

                  {/* Mensajes de ejemplo de 3 canales */}
                  <div className="p-4 sm:p-5 space-y-3 text-xs">
                    <div className="p-3 rounded-2xl bg-[#0E2239] border border-white/10 text-slate-200 leading-relaxed">
                      {content.platformSection.aiAgent.welcomeMessage}
                    </div>

                    {displayedChannels.slice(0, 3).map((ch) => (
                      <div key={ch.id} className="space-y-1.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="text-[10px] font-mono text-slate-400">{ch.name}</span>
                        </div>
                        <div className="flex justify-end">
                          <div className="px-3 py-2 rounded-2xl bg-[#132A45] text-white max-w-[85%] leading-snug">
                            {ch.sampleQuestion}
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0 mt-0.5">
                            <Bot className="w-3.5 h-3.5" />
                          </span>
                          <div className="px-3 py-2 rounded-2xl bg-white text-[#0B1A2D] max-w-[88%] leading-snug font-medium">
                            {ch.sampleAnswer}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Barra inferior del chat con botón verde lima */}
                  <div className="px-4 py-3 bg-[#081424] border-t border-white/10 flex items-center gap-2">
                    <div className="flex-1 rounded-xl bg-[#0E2239] border border-white/10 px-3 py-2 text-[11px] text-slate-400 truncate">
                      Muestra informativa · {content.platformSection.whiteLabel.sampleClubName}
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 canales conectados en 4 tarjetas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {displayedChannels.map((channel) => {
                  const isWhatsapp = channel.id === 'whatsapp';
                  const isWeb = channel.id === 'web';
                  return (
                    <div
                      key={channel.id}
                      className={`p-5 rounded-2xl flex flex-col justify-between gap-4 border ${
                        isWhatsapp
                          ? 'bg-white dark:bg-[#0E2239] border-[#25D366] ring-1 ring-[#25D366]/30 shadow-sm'
                          : isWeb
                          ? 'bg-white dark:bg-[#0E2239] border-[#0B1A2D]/30 dark:border-[#B7F229]/50'
                          : 'bg-white dark:bg-[#0E2239] border-slate-200/80 dark:border-[#1A314D]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                isWhatsapp
                                  ? 'bg-[#25D366] text-white'
                                  : isWeb
                                  ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                                  : 'bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white'
                              }`}
                            >
                              {renderChannelIcon(channel.id, 'w-4 h-4')}
                            </span>
                            <h4 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white truncate">
                              {channel.name}
                            </h4>
                          </div>

                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                              isWhatsapp
                                ? 'text-[#128C7E] dark:text-[#25D366]'
                                : isWeb
                                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {channel.badge}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {channel.summary}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-slate-200/70 dark:border-[#1A314D] space-y-1.5 text-[11px]">
                        <div className="font-semibold text-[#0B1A2D] dark:text-white">
                          “{channel.sampleQuestion}”
                        </div>
                        <div className="text-slate-600 dark:text-slate-300 leading-snug">
                          → {channel.sampleAnswer}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-200/80 dark:border-[#1A314D]">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {content.platformSection.aiAgent.disclaimer}
                </p>
              </div>
            </div>
          </RevealBlock>

          {/* Botón al final de "Todo lo necesario, en una plataforma" -> /funcionalidades */}
          <RevealBlock>
            <div className="flex justify-start sm:justify-end">
              <CorporatePrimaryButton onClick={() => navigate('/funcionalidades', 'features')}>
                {content.platformSection.featuresCtaLabel}
              </CorporatePrimaryButton>
            </div>
          </RevealBlock>
        </CorporateContainer>
      </section>

      {/* 5. DISEÑADO PARA CADA ESTRUCTURA PROFESIONAL — 6 ROLES EN REJILLA 3x2 (encima de Setmio Pro) */}
      <section className="py-16 sm:py-24 bg-[#F5F7F8] dark:bg-[#081424] border-b border-slate-200/80 dark:border-[#1A314D]">
        <CorporateContainer>
          <RevealBlock className="space-y-8 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-3 max-w-2xl">
                <CorporateEyebrow>Soluciones por perfil</CorporateEyebrow>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                  {content.proSection.rolesTitle}
                </h2>
              </div>

              <CorporateSecondaryButton
                onClick={() => navigate('/soluciones', 'solutions')}
                icon={<ArrowRight className="w-3.5 h-3.5 order-2 shrink-0" />}
              >
                {content.proSection.allSolutionsCtaLabel}
              </CorporateSecondaryButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {content.proSection.roles.map((role) => {
                const isClubs = role.id === 'clubes' || role.isPrimary;
                if (isClubs) {
                  return (
                    <div
                      key={role.id}
                      className="p-6 sm:p-7 rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#1A314D] text-white flex flex-col justify-between gap-6 shadow-md shadow-[#0B1A2D]/10"
                    >
                      <div className="space-y-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B7F229]">
                          Principal
                        </span>
                        <h3 className="text-xl font-extrabold text-white font-display">
                          {role.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {role.description}
                        </p>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => navigate(role.path, role.pageKey)}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] px-4 py-2.5 text-xs font-extrabold transition-colors cursor-pointer"
                        >
                          <span>{content.proSection.clubRoleCtaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={role.id}
                    className="p-6 sm:p-7 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        {role.id === 'federaciones' && (
                          <Shield className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        )}
                        {role.id === 'administraciones' && (
                          <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        )}
                        <h3 className="text-lg sm:text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                          {role.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {role.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-200/80 dark:border-[#1A314D]">
                      <button
                        type="button"
                        onClick={() => navigate(role.path, role.pageKey)}
                        className="group inline-flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                      >
                        <span>Ver solución</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealBlock>
        </CorporateContainer>
      </section>

      {/* 6. SETMIO PRO / CLUB — MÓDULOS (4 col / 2 móvil) Y MOCKUPS (justo encima de Setmio Player) */}
      <section
        id="setmio-pro"
        className="py-16 sm:py-24 bg-white dark:bg-[#0B1A2D] border-b border-slate-200/80 dark:border-[#1A314D]"
      >
        <CorporateContainer className="space-y-14 sm:space-y-16">
          <RevealBlock className="max-w-3xl space-y-3">
            <CorporateEyebrow>Setmio Pro</CorporateEyebrow>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {content.proSection.title}
            </h2>
          </RevealBlock>

          {/* 8 Módulos: 4 columnas escritorio, 2 columnas móvil */}
          <RevealBlock>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {content.proSection.modules.map((mod, idx) => {
                const Icon = MODULE_ICONS[idx % MODULE_ICONS.length];
                return (
                  <div
                    key={mod.id}
                    className="p-4 sm:p-6 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] space-y-2.5 sm:space-y-3"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center">
                      <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white leading-snug">
                      {mod.title}
                    </h3>
                    <p className="text-[11px] sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </RevealBlock>

          {/* Mockups en código: Portátil + Móvil */}
          <RevealBlock>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              {/* Portátil: Resumen del club */}
              <div className="lg:col-span-8 rounded-[24px] border border-slate-200/90 dark:border-[#1A314D] bg-[#0B1A2D] text-white overflow-hidden shadow-lg shadow-[#0B1A2D]/10 dark:shadow-black/40 flex flex-col">
                <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between gap-3 bg-[#081424]">
                  <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                  <span className="text-[11px] font-medium text-slate-300 truncate">
                    {content.proSection.laptopMockup.clubName}
                  </span>
                </div>

                {content.proSection.laptopMockup.imageUrl ? (
                  <div className="flex-1 min-h-[280px] bg-[#0B1A2D]">
                    <img
                      src={content.proSection.laptopMockup.imageUrl}
                      alt={content.proSection.laptopMockup.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] flex-1">
                    <aside className="hidden sm:flex flex-col justify-between p-4 border-r border-white/10 bg-[#081424]/70">
                      <div className="space-y-1 text-xs">
                        {[
                          { label: 'Resumen', active: true },
                          { label: 'Reservas', active: false },
                          { label: 'Pistas', active: false },
                          { label: 'Escuela', active: false },
                          { label: 'TPV y Caja', active: false },
                          { label: 'Clientes', active: false },
                        ].map((nav) => (
                          <div
                            key={nav.label}
                            className={`px-3 py-2 rounded-xl font-semibold ${
                              nav.active ? 'bg-[#B7F229] text-[#0B1A2D]' : 'text-slate-300'
                            }`}
                          >
                            {nav.label}
                          </div>
                        ))}
                      </div>
                      <div className="text-[11px] text-slate-400 px-2">Panel de Club</div>
                    </aside>

                    <div className="p-5 sm:p-6 space-y-5 bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                          {content.proSection.laptopMockup.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">
                          Hoy
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-slate-200/70 dark:border-[#1A314D]">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {content.proSection.laptopMockup.bookingsTodayLabel}
                          </div>
                          <div className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                            {content.proSection.laptopMockup.bookingsTodayValue}
                          </div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-slate-200/70 dark:border-[#1A314D]">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {content.proSection.laptopMockup.activePlayersLabel}
                          </div>
                          <div className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                            {content.proSection.laptopMockup.activePlayersValue}
                          </div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-slate-200/70 dark:border-[#1A314D]">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {content.proSection.laptopMockup.monthlyRevenueLabel}
                          </div>
                          <div className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                            {content.proSection.laptopMockup.monthlyRevenueValue}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                        <div className="md:col-span-5 p-4 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-slate-200/70 dark:border-[#1A314D] flex flex-col justify-between gap-3">
                          <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                            Ocupación semanal
                          </div>
                          <div className="flex items-end justify-between gap-2 h-20 pt-2">
                            {[58, 72, 68, 84, 92, 96, 80].map((val, idx) => (
                              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                                <div
                                  className={`w-full rounded-t-md ${
                                    idx === 5 ? 'bg-[#B7F229]' : 'bg-[#0B1A2D] dark:bg-white/25'
                                  }`}
                                  style={{ height: `${val}%` }}
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
                          </div>
                        </div>

                        <div className="md:col-span-7 p-4 rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-slate-200/70 dark:border-[#1A314D] space-y-2.5">
                          <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                            {content.proSection.laptopMockup.recentActivityTitle}
                          </div>
                          <ul className="divide-y divide-slate-200/70 dark:divide-[#1A314D] text-xs">
                            {content.proSection.laptopMockup.recentActivity.map((act, i) => (
                              <li key={i} className="py-2 first:pt-0 last:pb-0 text-slate-600 dark:text-slate-300">
                                {act}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Móvil: Mis partidas y Reserva tu pista */}
              <div className="lg:col-span-4 rounded-[24px] border border-slate-200/90 dark:border-[#1A314D] bg-[#0B1A2D] text-white p-5 sm:p-6 shadow-lg shadow-[#0B1A2D]/10 dark:shadow-black/40 flex flex-col justify-between gap-5">
                {content.proSection.mobileMockup.imageUrl ? (
                  <div className="flex-1 min-h-[280px] rounded-2xl overflow-hidden bg-[#081424]">
                    <img
                      src={content.proSection.mobileMockup.imageUrl}
                      alt={content.proSection.mobileMockup.matchesTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                      <span className="font-bold text-xs text-white">
                        {content.proSection.laptopMockup.clubName}
                      </span>
                      <span className="text-[11px] font-mono text-[#B7F229]">App Club</span>
                    </div>

                    <div className="space-y-4 flex-1">
                      <div className="p-4 rounded-2xl bg-white text-[#0B1A2D] space-y-2">
                        <div className="text-xs font-bold text-[#0B1A2D]">
                          {content.proSection.mobileMockup.matchesTitle}
                        </div>
                        <div className="text-sm font-extrabold">
                          {content.proSection.mobileMockup.nextMatchCourt}
                        </div>
                        <div className="text-xs font-mono text-slate-600">
                          {content.proSection.mobileMockup.nextMatchTime}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#0E2239] border border-white/10 space-y-3">
                        <div className="text-xs font-bold text-white">
                          {content.proSection.mobileMockup.bookingTitle}
                        </div>
                        <div className="text-xs text-slate-300">
                          {content.proSection.mobileMockup.availableSlot}
                        </div>
                        <div className="w-full py-2.5 px-4 rounded-xl bg-[#B7F229] text-[#0B1A2D] text-xs font-extrabold text-center">
                          Reservar pista
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-[11px] text-center text-slate-300 font-semibold">
                      <span className="text-[#B7F229]">Pistas</span>
                      <span>Partidas</span>
                      <span>Mi perfil</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </RevealBlock>

        </CorporateContainer>
      </section>

      {/* 7. SETMIO PLAYER — Móvil: Título+subtítulo -> Mockup -> Lista; Escritorio: 2 columnas */}
      <section
        id="setmio-player"
        className="py-16 sm:py-24 bg-[#F5F7F8] dark:bg-[#081424] border-b border-slate-200/80 dark:border-[#1A314D]"
      >
        <CorporateContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-14 lg:gap-y-8 items-start">
            {/* 1. Título y subtítulo */}
            <RevealBlock className="lg:col-span-7 lg:col-start-1 lg:row-start-1 space-y-3 min-w-0">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#8B5CF6]">
                Setmio Player
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                {content.playerSection.title}
              </h2>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {content.playerSection.subtitle}
              </p>
            </RevealBlock>

            {/* 2. Mockup móvil Player (en móvil va DEBAJO del título/subtítulo; en escritorio a la derecha) */}
            <RevealBlock
              delayMs={80}
              className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:self-center flex justify-center min-w-0"
            >
              <div className="w-full max-w-[330px] rounded-[24px] bg-[#0B1A2D] border border-[#1A314D] p-5 sm:p-6 text-white shadow-xl shadow-[#0B1A2D]/15 dark:shadow-black/50 space-y-5">
                {content.playerSection.mockup.imageUrl ? (
                  <div className="rounded-2xl overflow-hidden aspect-[9/14] bg-[#081424]">
                    <img
                      src={content.playerSection.mockup.imageUrl}
                      alt="Setmio Player app móvil"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="font-display text-sm font-extrabold">
                        <span className="text-white">Setmio </span>
                        <span className="text-[#8B5CF6]">Player</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-300">
                        {content.playerSection.mockup.levelLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#081424] text-xs font-bold text-center">
                      <div className="py-2 rounded-lg bg-[#8B5CF6] text-white">
                        {content.playerSection.mockup.matchesTab}
                      </div>
                      <div className="py-2 rounded-lg text-slate-300">
                        {content.playerSection.mockup.statsTab}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white text-[#0B1A2D] space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#8B5CF6]">
                          {content.playerSection.mockup.nextMatchLabel}
                        </span>
                        <span className="font-mono text-slate-500">Pista 2</span>
                      </div>
                      <div className="text-base font-extrabold tracking-tight">
                        {content.playerSection.mockup.nextMatchDate}
                      </div>
                      <div className="w-full py-2.5 px-4 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4" />
                        <span>{content.playerSection.mockup.confirmLabel}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-[#0E2239] border border-white/10">
                        <div className="text-[11px] text-slate-300">
                          {content.playerSection.mockup.winRateLabel}
                        </div>
                        <div className="mt-1 text-lg font-extrabold font-mono tabular-nums text-white">
                          {content.playerSection.mockup.winRateValue}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#0E2239] border border-white/10">
                        <div className="text-[11px] text-slate-300">
                          {content.playerSection.mockup.streakLabel}
                        </div>
                        <div className="mt-1 text-lg font-extrabold font-mono tabular-nums text-[#8B5CF6]">
                          {content.playerSection.mockup.streakValue}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </RevealBlock>

            {/* 3. Lista animada escalonada (en móvil DEBAJO del mockup; en escritorio debajo de título/subtítulo) */}
            <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2 space-y-7 min-w-0">
              <StaggeredPlayerList points={content.playerSection.points} />

              <div>
                <button
                  type="button"
                  onClick={() => navigate('/para-jugadores', 'players_app')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7c4dff] text-white font-bold text-sm px-6 py-3 transition-colors cursor-pointer active:scale-[0.98]"
                >
                  <span>{content.playerSection.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 8. CTA FINAL + PIE (sin testimonios, con contacto@setmio.com) */}
      <section className="py-16 sm:py-20 bg-white dark:bg-[#0B1A2D]">
        <CorporateContainer className="space-y-6">
          <RevealBlock>
            <CorporateCtaBanner
              eyebrow={content.ctaSection.eyebrow}
              title={content.ctaSection.title}
              subtitle={content.ctaSection.subtitle}
              primaryLabel={content.ctaSection.primaryLabel}
              onPrimary={handleOpenRegister}
              secondaryLabel={content.ctaSection.secondaryLabel}
              onSecondary={handleOpenDemo}
            />
          </RevealBlock>

          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs text-slate-600 dark:text-slate-300 pt-2">
            <span>Atención directa del equipo Setmio</span>
            <a
              href={`mailto:${content.ctaSection.contactEmail}`}
              className="inline-flex items-center gap-2 font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>{content.ctaSection.contactEmail}</span>
            </a>
          </div>
        </CorporateContainer>
      </section>

      <RoleSelectorModal
        isOpen={localDemoModalOpen}
        onClose={() => setLocalDemoModalOpen(false)}
      />

      {registerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071220]/75 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] rounded-2xl p-6 sm:p-8 shadow-2xl text-[#0B1A2D] dark:text-white max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setRegisterModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition-colors cursor-pointer"
              aria-label={t('common.close', 'Cerrar')}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2 mb-6">
              <CorporateEyebrow>Alta en Setmio Pro</CorporateEyebrow>
              <h3 className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                Solicita tu registro en Setmio Pro
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Configuración guiada e implantación asistida adaptada a tu organización.
              </p>
            </div>

            <form onSubmit={handleRegisterClubSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#0B1A2D] dark:text-slate-200 mb-1.5 font-semibold">
                  Nombre de la organización o club
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. Club Pádel San Mateo"
                  value={clubName}
                  onChange={(e) => {
                    setClubName(e.target.value);
                    if (!clubSlug) {
                      setClubSlug(
                        e.target.value
                          .toLowerCase()
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .replace(/[^a-z0-9]/g, '')
                      );
                    }
                  }}
                  className="w-full bg-[#F7F9FC] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-200 mb-1.5 font-semibold">
                    Subdominio inicial
                  </label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      required
                      placeholder="tuclub"
                      value={clubSlug}
                      onChange={(e) => setClubSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                      className="w-full bg-[#F7F9FC] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-l-xl px-3 py-2.5 text-[#0B1A2D] dark:text-white font-mono focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    />
                    <span className="bg-slate-100 dark:bg-[#132A45] border border-l-0 border-slate-200 dark:border-[#1A314D] rounded-r-xl px-2.5 py-2.5 text-[11px] text-slate-500 dark:text-slate-300 font-mono">
                      .setmio.app
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-200 mb-1.5 font-semibold">
                    Número de pistas
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={clubCourts}
                    onChange={(e) => setClubCourts(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-[#F7F9FC] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white font-mono tabular-nums focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#0B1A2D] dark:text-slate-200 mb-1.5 font-semibold">
                  Ciudad
                </label>
                <input
                  type="text"
                  required
                  placeholder="Madrid, A Coruña, Valencia..."
                  value={clubCity}
                  onChange={(e) => setClubCity(e.target.value)}
                  className="w-full bg-[#F7F9FC] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-200 mb-1.5 font-semibold">
                    Email de contacto
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="gerencia@tuclub.es"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-[#F7F9FC] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>

                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-200 mb-1.5 font-semibold">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+34 600 00 00 00"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full bg-[#F7F9FC] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <CorporatePrimaryButton type="submit" className="w-full">
                  {t('nav.register', 'Solicitar alta')}
                </CorporatePrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
