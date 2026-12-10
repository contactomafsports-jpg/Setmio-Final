import React, { useEffect, useRef, useState } from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import {
  ArrowDown,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Dumbbell,
  Facebook,
  Globe,
  GraduationCap,
  Instagram,
  Landmark,
  Lock,
  Mail,
  MessageCircle,
  Play,
  Shield,
  ShoppingBag,
  Smartphone,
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
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  HomeAiChannelItem,
  HomeContent,
  loadHomeContent,
  subscribeHomeContent,
} from '../../content/home';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

function isSafeHeroMediaUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('..') && !trimmed.includes('\0');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// Sistema global de botones para Inicio (3 estilos exclusivos)
const INICIO_BTN_PRIMARY_BASE =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#B7F229] text-[#0B1A2D] font-semibold text-sm px-6 py-[14px] transition-[transform,box-shadow] duration-200 ease-out md:hover:-translate-y-[1px] md:hover:shadow-[0_10px_24px_rgba(11,26,45,0.18)] dark:md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.20)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none cursor-pointer whitespace-normal text-center leading-snug';

const INICIO_BTN_PRIMARY = `${INICIO_BTN_PRIMARY_BASE} w-full sm:w-auto`;

const INICIO_BTN_SECONDARY_ON_DARK_BASE =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white bg-transparent hover:bg-white/10 text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 cursor-pointer whitespace-normal text-center leading-snug';

const INICIO_BTN_SECONDARY_ON_DARK = `${INICIO_BTN_SECONDARY_ON_DARK_BASE} w-full sm:w-auto`;

const INICIO_BTN_SECONDARY_ADAPTIVE =
  'inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 cursor-pointer whitespace-normal text-center leading-snug';

const INICIO_BTN_CONTACT_OUTLINE =
  'inline-flex w-full min-[769px]:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-[#B7F229] font-semibold text-sm px-6 py-[14px] transition-colors duration-200 cursor-pointer whitespace-normal text-center leading-snug';

const INICIO_TEXT_LINK =
  'group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer';

interface SetmioCorporateLandingProps {
  onOpenAuth: () => void;
  onExploreClub: (slug: string) => void;
  onOpenDemoRoleModal?: () => void;
  onOpenOnboarding?: () => void;
  onOpenFeatures?: () => void;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function formatGroupedThousands(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseMetricFormat(value: string) {
  const match = value.match(/^([^\d+-]*)([+-]?)([\d.,]+)(.*)$/);
  if (!match) return null;

  const [, prefix, sign, rawNumber, suffix] = match;
  const hasThousandsDot = /\.\d{3}/.test(rawNumber);
  const commaIdx = rawNumber.lastIndexOf(',');
  const hasCommaDecimal = commaIdx !== -1;
  const decimalPart = hasCommaDecimal ? rawNumber.slice(commaIdx + 1) : '';
  const decimalPlaces = hasCommaDecimal ? decimalPart.length : 0;
  const normalized = rawNumber.replace(/\./g, '').replace(',', '.');
  const target = Number.parseFloat(normalized);

  if (!Number.isFinite(target) || target === 0) return null;

  const fixedTrailingDecimals = hasCommaDecimal && /^0+$/.test(decimalPart);
  const formatAt = (progress: number) => {
    if (progress >= 1) return value;
    const current = target * progress;
    if (fixedTrailingDecimals) {
      const roundedInt = Math.round(current);
      const intFormatted = hasThousandsDot
        ? formatGroupedThousands(String(roundedInt))
        : String(roundedInt);
      return `${prefix}${sign}${intFormatted},${decimalPart}${suffix}`;
    }
    if (decimalPlaces > 0) {
      const fixed = current.toFixed(decimalPlaces);
      const [intRaw, decRaw] = fixed.split('.');
      const intFormatted = hasThousandsDot ? formatGroupedThousands(intRaw) : intRaw;
      return `${prefix}${sign}${intFormatted},${decRaw}${suffix}`;
    }
    const roundedInt = Math.round(current);
    const intFormatted = hasThousandsDot
      ? formatGroupedThousands(String(roundedInt))
      : String(roundedInt);
    return `${prefix}${sign}${intFormatted}${suffix}`;
  };

  return { formatAt };
}

const CountUpMetric: React.FC<{ value: string }> = ({ value }) => {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = useRef(false);
  const [display, setDisplay] = useState<string>(() => {
    if (typeof window === 'undefined') return value;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return value;
    if (!('IntersectionObserver' in window)) return value;
    return parseMetricFormat(value)?.formatAt(0) ?? value;
  });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setDisplay(value);
      return;
    }

    const parsed = parseMetricFormat(value);
    if (!parsed) {
      setDisplay(value);
      return;
    }

    if (hasAnimatedRef.current) {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const duration = 900;
      const startTime = performance.now();
      setDisplay(parsed.formatAt(0));

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(parsed.formatAt(eased));
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        startAnimation();
      },
      { threshold: 0.35, rootMargin: '0px 0px -48px 0px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, reducedMotion]);

  return <span ref={ref}>{reducedMotion ? value : display}</span>;
};

const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}> = ({ children, className = '', delayMs = 0 }) => {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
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
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, reducedMotion]);

  const effectiveVisible = reducedMotion || visible;

  return (
    <div
      ref={ref}
      style={!reducedMotion && delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[550ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        effectiveVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const StaggeredProModules: React.FC<{
  modules: HomeContent['proSection']['modules'];
}> = ({ modules }) => {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return;
    }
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
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed, reducedMotion]);

  const isVisible = reducedMotion || revealed;

  return (
    <div ref={containerRef} className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
      {modules.map((mod, idx) => {
        const Icon = MODULE_ICONS[idx % MODULE_ICONS.length];
        const rowDelayMs = !reducedMotion && isVisible ? (idx % 4) * 80 : 0;
        return (
          <div
            key={mod.id}
            style={{ transitionDelay: `${rowDelayMs}ms` }}
            className={`flex transition-[opacity,transform] duration-[550ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
            }`}
          >
            <div className="w-full p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] space-y-2.5 sm:space-y-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#B7F229] dark:bg-[#1B3657] border border-transparent dark:border-white/[0.12] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center">
                <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white leading-snug">
                {mod.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {mod.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const StaggeredPlayerList: React.FC<{
  points: HomeContent['playerSection']['points'];
}> = ({ points }) => {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return;
    }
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
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed, reducedMotion]);

  const isVisible = reducedMotion || revealed;

  return (
    <div ref={containerRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {points.map((point, idx) => {
        const Icon = PLAYER_ICONS[idx % PLAYER_ICONS.length];
        const rowDelayMs = !reducedMotion && isVisible ? (idx % 2) * 80 : 0;
        return (
          <div
            key={point.id}
            style={{ transitionDelay: `${rowDelayMs}ms` }}
            className={`flex transition-[opacity,transform] duration-[550ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
            }`}
          >
            <div className="w-full p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#1B3657] text-[#8B5CF6] dark:text-[#A78BFA] border border-slate-200/80 dark:border-white/[0.12] flex items-center justify-center shrink-0">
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

  const reducedMotion = usePrefersReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [remoteHeroVideoUrl, setRemoteHeroVideoUrl] = useState('');
  const [remoteHeroImageUrl, setRemoteHeroImageUrl] = useState('');
  const [proImgFailed, setProImgFailed] = useState(false);
  const [playerImgFailed, setPlayerImgFailed] = useState(false);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [mobileProActivityOpen, setMobileProActivityOpen] = useState(false);
  const [clubName, setClubName] = useState('');
  const [clubSlug, setClubSlug] = useState('');
  const [clubCourts, setClubCourts] = useState(4);
  const [clubCity, setClubCity] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  useEffect(() => {
    return subscribeHomeContent((next) => {
      setContent(next);
      setHeroImgFailed(false);
      setProImgFailed(false);
      setPlayerImgFailed(false);
    });
  }, []);

  useEffect(() => {
    let active = true;

    const loadHeroFromSupabase = async () => {
      try {
        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase
            .from('site_content')
            .select('key, value, media_url, updated_at')
            .eq('page', 'inicio')
            .eq('section', 'hero');

          if (!error && Array.isArray(data)) {
            const videoRow = data.find((r) => r.key === 'video_url');
            const imageRow = data.find((r) => r.key === 'image_url');
            const nextVideo = String(videoRow?.media_url || videoRow?.value || '').trim();
            const nextImage = String(imageRow?.media_url || imageRow?.value || '').trim();
            if (!active) return;
            setRemoteHeroVideoUrl(isSafeHeroMediaUrl(nextVideo) ? nextVideo : '');
            setHeroVideoFailed(false);
            if (isSafeHeroMediaUrl(nextImage)) {
              setRemoteHeroImageUrl(nextImage);
              setHeroImgFailed(false);
            }
            return;
          }
        }

        const res = await fetch('/api/hero-media', { cache: 'no-store' });
        if (!res.ok) return;
        const payload = (await res.json()) as { videoUrl?: string; imageUrl?: string };
        if (!active) return;
        const nextVideo = String(payload.videoUrl || '').trim();
        const nextImage = String(payload.imageUrl || '').trim();
        setRemoteHeroVideoUrl(isSafeHeroMediaUrl(nextVideo) ? nextVideo : '');
        setHeroVideoFailed(false);
        if (isSafeHeroMediaUrl(nextImage)) {
          setRemoteHeroImageUrl(nextImage);
          setHeroImgFailed(false);
        }
      } catch {
        // Mantiene póster por defecto si no hay conexión a Supabase
      }
    };

    void loadHeroFromSupabase();
    return () => {
      active = false;
    };
  }, []);

  // 0. Animación de inicio (logo oficial horizontal, 800 ms entrada + 1,6 s pausa + 500 ms salida ≈ 3,0 s, saltable)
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

    // Entrada 800 ms + pausa 1500 ms -> salida 500 ms (total 2,8 s <= 3,5 s)
    const exitTimer = window.setTimeout(() => {
      setIntroStage((prev) => (prev === 'mounting' || prev === 'enter' ? 'exit' : prev));
      setHeroVisible(true);
    }, 2300);

    const endTimer = window.setTimeout(() => {
      setIntroStage('done');
      setHeroVisible(true);
    }, 2800);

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

  const roleIconFor = (roleId: string) => {
    switch (roleId) {
      case 'clubes':
        return Building2;
      case 'escuelas':
        return GraduationCap;
      case 'profesores':
        return UserCheck;
      case 'profesionales':
        return Award;
      case 'organizador-eventos':
        return Trophy;
      case 'federaciones':
        return Shield;
      case 'administraciones':
      default:
        return Landmark;
    }
  };

  return (
    <div className="bg-white dark:bg-[#0A1626] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      <style>{`
        @keyframes setmio-hero-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.06); }
        }
        @keyframes setmio-desliza-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(5px); }
        }
        .setmio-hero-kenburns {
          animation: setmio-hero-zoom 12s ease-in-out infinite alternate;
        }
        .setmio-desliza-float {
          animation: setmio-desliza-float 2.4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .setmio-hero-kenburns,
          .setmio-desliza-float {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* 0. ANIMACIÓN DE INICIO — Logo oficial horizontal sobre #0B1A2D (~3,0 s, sin corte brusco, saltable) */}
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

      {/* 1. HERO — Pantalla completa (100svh bajo cabecera), vídeo desde site_content si tiene URL o foto póster con zoom lento */}
      <section className="relative isolate overflow-hidden bg-[#0B1A2D] text-white min-h-[calc(100svh-4rem)] lg:min-h-[calc(100vh-4rem)] flex flex-col justify-between border-b border-white/[0.12]">
        {/* Foto póster de fondo y vídeo opcional desde public.site_content (page='inicio', section='hero', key='video_url') */}
        <div className="absolute inset-0 -z-20 bg-[#0B1A2D] pointer-events-none overflow-hidden">
          {!heroImgFailed && (
            <img
              src={remoteHeroImageUrl || content.hero.imageUrl || '/media/hero.jpg'}
              alt={content.hero.imageAlt}
              onError={() => setHeroImgFailed(true)}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center setmio-hero-kenburns will-change-transform"
            />
          )}
          {remoteHeroVideoUrl && !heroVideoFailed && (
            <video
              key={remoteHeroVideoUrl}
              ref={(el) => {
                if (el) {
                  el.defaultMuted = true;
                  el.muted = true;
                }
              }}
              src={remoteHeroVideoUrl}
              poster={remoteHeroImageUrl || content.hero.imageUrl || '/media/hero.jpg'}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              onError={() => setHeroVideoFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
        </div>

        {/* Velo oscuro direccional #0B1A2D (60-70%+ sobre zona de texto para legibilidad total en claro y oscuro) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(90deg,rgba(11,26,45,0.88)_0%,rgba(11,26,45,0.68)_54%,rgba(11,26,45,0.36)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-t from-[#0B1A2D]/80 via-transparent to-[#0B1A2D]/35"
        />

        {/* Espaciador superior sutil para equilibrar el centrado vertical con el indicador inferior */}
        <div className="h-6 sm:h-10 shrink-0" aria-hidden="true" />

        {/* Contenido centrado verticalmente — sin mover el texto */}
        <div className="flex-1 flex items-center py-8 sm:py-12">
          <CorporateContainer>
            <div
              className={`max-w-3xl space-y-6 sm:space-y-8 min-w-0 transition-opacity duration-[500ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 ${
                heroVisible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <h1 className="text-[36px] sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white leading-[1.08] text-balance font-display">
                {content.hero.title}
              </h1>

              <p className="text-base sm:text-xl text-slate-200 leading-relaxed max-w-2xl font-normal">
                {content.hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={handleOpenRegister}
                  className={INICIO_BTN_PRIMARY}
                >
                  <span>{content.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenDemo}
                  className={INICIO_BTN_SECONDARY_ON_DARK}
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>{content.hero.secondaryCta}</span>
                </button>
              </div>
            </div>
          </CorporateContainer>
        </div>

        {/* Indicador discreto de scroll hacia la siguiente sección — rebote suave y lento solo en la flecha */}
        <div className="pb-6 sm:pb-8 flex justify-center shrink-0">
          <button
            type="button"
            onClick={() => {
              document.getElementById('tarjetas-acceso')?.scrollIntoView({
                behavior: reducedMotion ? 'auto' : 'smooth',
                block: 'start',
              });
            }}
            className="group inline-flex flex-col items-center gap-1.5 text-white/80 hover:text-[#B7F229] transition-colors cursor-pointer focus-visible:outline-none"
            aria-label="Deslizar hacia abajo"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Desliza</span>
            <span className="w-8 h-8 rounded-full border border-white/30 group-hover:border-[#B7F229] bg-[#0B1A2D]/50 backdrop-blur-xs flex items-center justify-center transition-colors duration-200 setmio-desliza-float">
              <ArrowDown className="w-4 h-4" />
            </span>
          </button>
        </div>
      </section>

      {/* 2. TARJETAS SETMIO PRO / SETMIO PLAYER — 240-260 px en móvil, 2 col misma altura en escritorio, con línea de valor y botones globales */}
      <section
        id="tarjetas-acceso"
        className="py-12 sm:py-16 bg-[#F5F7F8] dark:bg-[#0D1B2E] border-b border-slate-200/80 dark:border-white/[0.10]"
      >
        <CorporateContainer>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 items-stretch">
            {/* Tarjeta Setmio Pro -> /soluciones */}
            <RevealBlock className="flex">
              <button
                type="button"
                onClick={() => navigate('/soluciones', 'solutions')}
                className="group relative w-full min-h-[256px] sm:min-h-[270px] md:min-h-0 md:aspect-[16/9] md:max-h-[300px] rounded-[24px] overflow-hidden bg-[#0B1A2D] dark:border dark:border-white/[0.12] text-left shadow-md shadow-[#0B1A2D]/10 dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] cursor-pointer focus-visible:outline-none"
              >
                {!proImgFailed && (
                  <img
                    src={content.splitCards.pro.imageUrl}
                    alt={content.splitCards.pro.imageAlt}
                    onError={() => setProImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(100deg,rgba(11,26,45,0.92)_0%,rgba(11,26,45,0.72)_58%,rgba(11,26,45,0.28)_100%)]"
                />

                <div className="relative z-10 h-full p-5 sm:p-7 flex flex-col items-start justify-between gap-3.5 max-w-md">
                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display leading-tight">
                      <span className="text-white">{content.splitCards.pro.prefix} </span>
                      <span className="text-[#B7F229]">{content.splitCards.pro.highlight}</span>
                    </h2>
                    <p className="text-[15px] sm:text-[17px] text-white/95 font-medium leading-snug max-w-[34ch]">
                      {content.splitCards.pro.subtitle}
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-200 leading-snug max-w-[36ch]">
                      {content.splitCards.pro.valueLine}
                    </p>
                  </div>

                  <span className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#B7F229] text-[#0B1A2D] px-6 py-[14px] text-sm font-semibold transition-[transform,box-shadow] duration-200 ease-out md:group-hover:-translate-y-[1px] md:group-hover:shadow-[0_10px_24px_rgba(11,26,45,0.22)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 whitespace-normal text-center leading-snug">
                    <span>{content.splitCards.pro.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 md:group-hover:translate-x-0.5 motion-reduce:transform-none" />
                  </span>
                </div>
              </button>
            </RevealBlock>

            {/* Tarjeta Setmio Player -> /para-jugadores */}
            <RevealBlock delayMs={80} className="flex">
              <button
                type="button"
                onClick={() => navigate('/para-jugadores', 'players_app')}
                className="group relative w-full min-h-[256px] sm:min-h-[270px] md:min-h-0 md:aspect-[16/9] md:max-h-[300px] rounded-[24px] overflow-hidden bg-[#0B1A2D] dark:border dark:border-white/[0.12] text-left shadow-md shadow-[#0B1A2D]/10 dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] cursor-pointer focus-visible:outline-none"
              >
                {!playerImgFailed && (
                  <img
                    src={content.splitCards.player.imageUrl}
                    alt={content.splitCards.player.imageAlt}
                    onError={() => setPlayerImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(100deg,rgba(11,26,45,0.92)_0%,rgba(11,26,45,0.72)_58%,rgba(11,26,45,0.28)_100%)]"
                />

                <div className="relative z-10 h-full p-5 sm:p-7 flex flex-col items-start justify-between gap-3.5 max-w-md">
                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display leading-tight">
                      <span className="text-white">{content.splitCards.player.prefix} </span>
                      <span className="text-[#8B5CF6]">{content.splitCards.player.highlight}</span>
                    </h2>
                    <p className="text-[15px] sm:text-[17px] text-white/95 font-medium leading-snug max-w-[34ch]">
                      {content.splitCards.player.subtitle}
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-200 leading-snug max-w-[36ch]">
                      {content.splitCards.player.valueLine}
                    </p>
                  </div>

                  <span className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white bg-transparent group-hover:bg-white/10 text-white px-6 py-[14px] text-sm font-semibold transition-colors duration-200 whitespace-normal text-center leading-snug">
                    <span>{content.splitCards.player.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 md:group-hover:translate-x-0.5 motion-reduce:transform-none" />
                  </span>
                </div>
              </button>
            </RevealBlock>
          </div>
        </CorporateContainer>
      </section>

      {/* 3. LA ÚNICA PLATAFORMA QUE NECESITAS — 4 tarjetas equilibradas + botón primario justo debajo antes de Agente IA */}
      <section className="py-16 sm:py-24 bg-white dark:bg-[#0A1626] border-b border-slate-200/80 dark:border-white/[0.10]">
        <CorporateContainer className="space-y-10 sm:space-y-12">
          <RevealBlock className="max-w-3xl space-y-3">
            <CorporateEyebrow>{content.platformSection.eyebrow}</CorporateEyebrow>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {content.platformSection.title}
            </h2>
            <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
              {content.platformSection.subtitle}
            </p>
          </RevealBlock>

          {/* 4 tarjetas en cuadrícula 2x2 equilibrada */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Marca blanca */}
            <RevealBlock className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.whiteLabel.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.whiteLabel.description}
                </p>
              </div>

              <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0B1A2D] dark:bg-[#0F2138] border border-white/[0.12] text-white space-y-3">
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

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1B3657] border border-slate-200 dark:border-white/[0.12] space-y-3">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-300">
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
              </div>
            </RevealBlock>

            {/* 2. Web pública del club o profesional */}
            <RevealBlock delayMs={80} className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.publicWeb.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.publicWeb.description}
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#1B3657] border border-slate-200 dark:border-white/[0.12] overflow-hidden">
                <div className="px-3.5 py-2 border-b border-slate-200 dark:border-white/[0.12] flex items-center gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300">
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
                    <span className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/20 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      Escuela
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </RevealBlock>

            {/* 3. Agente IA omnicanal (4 canales en 1 línea cada uno, WhatsApp destacado) */}
            <RevealBlock delayMs={160} className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.aiAgentCard.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.aiAgentCard.description}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 md:gap-0 md:rounded-2xl md:bg-white md:dark:bg-[#1B3657] md:border md:border-slate-200 md:dark:border-white/[0.12] md:divide-y md:divide-slate-200/70 md:dark:divide-white/[0.10]">
                {displayedChannels.map((ch) => {
                  const isWhatsapp = ch.id === 'whatsapp';
                  return (
                    <div
                      key={ch.id}
                      className="p-3 md:px-3.5 md:py-2.5 rounded-2xl md:rounded-none bg-white dark:bg-[#1B3657] md:bg-transparent md:dark:bg-transparent border border-slate-200 dark:border-white/[0.12] md:border-0 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-2.5 min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isWhatsapp
                              ? 'bg-[#B7F229] text-[#0B1A2D]'
                              : 'bg-[#F5F7F8] dark:bg-[#0F2138] text-[#0B1A2D] dark:text-white'
                          }`}
                        >
                          {renderChannelIcon(ch.id, 'w-3.5 h-3.5')}
                        </span>
                        <span className="text-xs font-bold text-[#0B1A2D] dark:text-white leading-tight whitespace-nowrap">
                          {ch.name}
                        </span>
                      </div>

                      {isWhatsapp ? (
                        <span className="self-start md:self-auto text-[10px] font-bold uppercase tracking-wider bg-[#B7F229] text-[#0B1A2D] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                          {ch.badge}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug md:text-right">
                          {ch.badge}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              </div>
            </RevealBlock>

            {/* 4. App para clientes y personal */}
            <RevealBlock delayMs={240} className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {content.platformSection.appCard.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.platformSection.appCard.description}
                </p>
              </div>

              <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1B3657] border border-slate-200 dark:border-white/[0.12] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B5CF6] dark:text-[#A78BFA]">
                      {content.platformSection.appCard.clientsLabel}
                    </span>
                    <Smartphone className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#A78BFA] shrink-0" />
                  </div>
                  <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                    Reservas y PIN
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-300">
                    Monedero, bonos e historial
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0B1A2D] dark:bg-[#0F2138] border border-white/[0.12] text-white space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7F229]">
                      {content.platformSection.appCard.staffLabel}
                    </span>
                    <Users className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                  </div>
                  <div className="text-xs font-extrabold text-white">
                    Turnos y permisos
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Socios, escuela y caja
                  </div>
                </div>
              </div>
              </div>
            </RevealBlock>
          </div>

          {/* Botón primario global justo después de las 4 tarjetas y antes de Agente IA */}
          <div className="flex justify-stretch sm:justify-center pt-1">
            <button
              type="button"
              onClick={() => navigate('/funcionalidades', 'features')}
              className={INICIO_BTN_PRIMARY}
            >
              <span>{content.platformSection.featuresCtaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </CorporateContainer>
      </section>

      {/* 4. AGENTE IA — Bloque compacto centrado sin ventana de chat ni disclaimer */}
      <section className="py-14 sm:py-20 bg-[#F5F7F8] dark:bg-[#0D1B2E] border-b border-slate-200/80 dark:border-white/[0.10]">
        <CorporateContainer>
          <RevealBlock className="max-w-3xl mx-auto text-center space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-[#0B1A2D] dark:bg-[#1B3657] border border-white/[0.15] text-[#B7F229] flex items-center justify-center mx-auto shadow-sm">
              <Sparkles className="w-6 h-6" />
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#0B1A2D] dark:text-[#B7F229]">
                {content.platformSection.aiAgent.agentName}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                {content.platformSection.aiAgent.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
                {content.platformSection.aiAgent.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              {content.platformSection.aiAgent.capabilities.slice(0, 2).map((cap, idx) => {
                const Icon = AI_CAPABILITY_ICONS[idx % AI_CAPABILITY_ICONS.length];
                return (
                  <div
                    key={cap.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#1B3657] text-[#0B1A2D] dark:text-[#B7F229] border border-slate-200/80 dark:border-white/[0.12] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                        {cap.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {content.platformSection.aiAgent.whiteLabelNote}
            </p>

            <div className="pt-1 flex justify-center">
              <a
                href="/modulos/copiloto-ia"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/modulos/copiloto-ia', 'features');
                }}
                className={INICIO_TEXT_LINK}
              >
                <span>{content.platformSection.aiAgent.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
              </a>
            </div>
          </RevealBlock>
        </CorporateContainer>
      </section>

      {/* 5. DISEÑADO PARA CADA ESTRUCTURA PROFESIONAL — 7 ROLES, sistema unificado de tarjeta, icono lima 40 px y enlace de texto */}
      <section className="py-16 sm:py-24 bg-white dark:bg-[#0A1626] border-b border-slate-200/80 dark:border-white/[0.10]">
        <CorporateContainer className="space-y-8 sm:space-y-10">
          <RevealBlock className="space-y-3 max-w-2xl">
            <CorporateEyebrow>Soluciones por perfil</CorporateEyebrow>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {content.proSection.rolesTitle}
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {content.proSection.roles.map((role, idx) => {
              const RoleIcon = roleIconFor(role.id);
              const centerLastItemClass =
                idx === 6 && content.proSection.roles.length === 7 ? 'lg:col-start-2' : '';

              return (
                <RevealBlock
                  key={role.id}
                  delayMs={(idx % 3) * 80}
                  className={`flex ${centerLastItemClass}`}
                >
                  <div className="w-full p-6 sm:p-7 rounded-[24px] flex flex-col justify-between gap-6 bg-[#F5F7F8] dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] text-[#0B1A2D] dark:text-white">
                    <div className="space-y-4">
                      <div className="w-10 h-10 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0">
                        <RoleIcon className="w-5 h-5" />
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg sm:text-xl font-extrabold font-display text-[#0B1A2D] dark:text-white">
                          {role.title}
                        </h3>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {role.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.12]">
                      <button
                        type="button"
                        onClick={() => navigate(role.path, role.pageKey)}
                        className={INICIO_TEXT_LINK}
                      >
                        <span>Ver solución</span>
                        <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                      </button>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </CorporateContainer>
      </section>

      {/* 6. SETMIO PRO — Título -> Mockups fieles a la app (siempre pantalla clara) ANTES de módulos -> 8 Módulos -> CTA secundario */}
      <section
        id="setmio-pro"
        className="py-16 sm:py-24 bg-[#F5F7F8] dark:bg-[#0D1B2E] border-b border-slate-200/80 dark:border-white/[0.10]"
      >
        <CorporateContainer className="space-y-12 sm:space-y-14">
          <RevealBlock className="max-w-3xl space-y-3">
            <CorporateEyebrow>Setmio Pro</CorporateEyebrow>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {content.proSection.title}
            </h2>
          </RevealBlock>

          {/* Mockups en código fieles a la app real del club (paneles internos siempre en claro, incluso en modo oscuro) */}
          <RevealBlock>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              {/* Portátil: Resumen del club fiel a ClubDashboard */}
              <div className="lg:col-span-8 rounded-[24px] border border-slate-200/90 dark:border-white/[0.12] bg-[#0B1A2D] dark:bg-[#142A45] text-white overflow-hidden shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col">
                <div className="px-5 py-3 border-b border-white/[0.12] flex items-center justify-between gap-3 bg-[#081424] dark:bg-[#0F2138]">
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
                  <div className="grid grid-cols-1 sm:grid-cols-[164px_1fr] flex-1">
                    <aside className="hidden sm:flex flex-col justify-between p-3.5 border-r border-white/[0.12] bg-[#081424] dark:bg-[#0F2138]">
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
                      <div className="text-[11px] text-slate-300 px-2">Panel de Club</div>
                    </aside>

                    {/* Pantalla interna SIEMPRE en modo claro (captura real de la app) */}
                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 bg-[#F5F7F8] text-[#0B1A2D]">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold text-slate-500">
                            {content.proSection.laptopMockup.title}
                          </div>
                          <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0B1A2D]">
                            Hola, Mateo
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#F0FCCF] border border-[#B7F229]/60 text-[10px] font-bold text-[#0B1A2D]">
                          Hoy · Hora Punta
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                        <div className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                          <div className="text-[11px] text-slate-500">
                            {content.proSection.laptopMockup.bookingsTodayLabel}
                          </div>
                          <div className="mt-0.5 sm:mt-1 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D]">
                            <CountUpMetric value={content.proSection.laptopMockup.bookingsTodayValue} />
                          </div>
                        </div>
                        <div className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                          <div className="text-[11px] text-slate-500">
                            {content.proSection.laptopMockup.activePlayersLabel}
                          </div>
                          <div className="mt-0.5 sm:mt-1 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D]">
                            <CountUpMetric value={content.proSection.laptopMockup.activePlayersValue} />
                          </div>
                        </div>
                        <div className="col-span-2 sm:col-span-1 p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between sm:block">
                          <div className="text-[11px] text-slate-500">
                            {content.proSection.laptopMockup.monthlyRevenueLabel}
                          </div>
                          <div className="sm:mt-1 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D]">
                            <CountUpMetric value={content.proSection.laptopMockup.monthlyRevenueValue} />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-stretch">
                        <div className="md:col-span-5 p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0B1A2D]">Ocupación</span>
                            <span className="text-[11px] font-mono tabular-nums font-bold text-[#0B1A2D]">
                              <CountUpMetric value="86%" />
                            </span>
                          </div>
                          <div className="flex items-end justify-between gap-2 h-11 sm:h-16 pt-1">
                            {[58, 72, 68, 84, 92, 96, 80].map((val, idx) => (
                              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                                <div
                                  className={`w-full rounded-t-md ${
                                    idx === 5 ? 'bg-[#B7F229]' : 'bg-[#0B1A2D]'
                                  }`}
                                  style={{ height: `${val}%` }}
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between text-[10px] font-mono text-slate-500">
                            <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
                          </div>
                        </div>

                        <div className="md:col-span-7 p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
                          <button
                            type="button"
                            onClick={() => setMobileProActivityOpen((v) => !v)}
                            aria-expanded={mobileProActivityOpen}
                            className="w-full flex items-center justify-between gap-2 sm:hidden text-left cursor-pointer"
                          >
                            <span className="text-xs font-bold text-[#0B1A2D]">
                              {content.proSection.laptopMockup.recentActivityTitle}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#6D28D9]">
                              <span>{mobileProActivityOpen ? 'Ocultar' : 'Ver actividad'}</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                  mobileProActivityOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </span>
                          </button>

                          <div className="hidden sm:flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0B1A2D]">
                              {content.proSection.laptopMockup.recentActivityTitle}
                            </span>
                            <span className="text-[10px] font-bold text-[#6D28D9] bg-[#EDE9FE] px-2 py-0.5 rounded-full">
                              Tiempo real
                            </span>
                          </div>

                          <ul
                            className={`divide-y divide-slate-100 text-[11px] ${
                              mobileProActivityOpen ? 'block pt-1' : 'hidden sm:block'
                            }`}
                          >
                            {content.proSection.laptopMockup.recentActivity.map((act, i) => (
                              <li key={i} className="py-1.5 first:pt-0 last:pb-0 text-slate-700 font-medium">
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

              {/* Móvil: App Club (pantalla clara dentro de marco oscuro) */}
              <div className="lg:col-span-4 rounded-[24px] border border-slate-200/90 dark:border-white/[0.12] bg-[#0B1A2D] dark:bg-[#142A45] text-white p-4 sm:p-6 shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-3 sm:gap-4">
                {content.proSection.mobileMockup.imageUrl ? (
                  <div className="flex-1 min-h-[240px] sm:min-h-[280px] rounded-2xl overflow-hidden bg-[#0F2138]">
                    <img
                      src={content.proSection.mobileMockup.imageUrl}
                      alt={content.proSection.mobileMockup.matchesTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-white/[0.12]">
                      <span className="font-bold text-xs text-white">
                        {content.proSection.laptopMockup.clubName}
                      </span>
                      <span className="text-[11px] font-mono text-[#B7F229]">App Club</span>
                    </div>

                    <div className="rounded-2xl bg-[#F5F7F8] p-3 sm:p-3.5 space-y-2.5 sm:space-y-3 flex-1 text-[#0B1A2D]">
                      <div className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1.5 sm:space-y-2 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#6D28D9] bg-[#EDE9FE] px-2 py-0.5 rounded-full">
                            {content.proSection.mobileMockup.matchesTitle}
                          </span>
                          <span className="text-[10px] font-bold bg-[#F0FCCF] border border-[#B7F229]/60 text-[#0B1A2D] px-2 py-0.5 rounded-full">
                            PAGADO
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-[#0B1A2D]">
                          {content.proSection.mobileMockup.nextMatchCourt}
                        </div>
                        <div className="text-xs font-mono text-slate-600">
                          {content.proSection.mobileMockup.nextMatchTime}
                        </div>
                      </div>

                      <div className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-2 sm:space-y-2.5 shadow-2xs">
                        <div className="text-xs font-bold text-[#0B1A2D]">
                          {content.proSection.mobileMockup.bookingTitle}
                        </div>
                        <div className="text-xs text-slate-600">
                          {content.proSection.mobileMockup.availableSlot}
                        </div>
                        <div className="w-full py-2 sm:py-2.5 px-4 rounded-xl bg-[#B7F229] text-[#0B1A2D] text-xs font-extrabold text-center">
                          Reservar pista
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.12] text-[11px] text-center text-slate-300 font-semibold">
                      <span className="text-[#B7F229]">Pistas</span>
                      <span>Partidas</span>
                      <span>Mi perfil</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </RevealBlock>

          {/* 8 Módulos: animación sutil por tarjeta; 1 col a 390 px, 2 col >= 420 px, 4 col escritorio */}
          <StaggeredProModules modules={content.proSection.modules} />

          {/* Botón secundario global debajo de los 8 módulos hacia /soluciones/clubes */}
          <div className="flex justify-stretch sm:justify-center">
            <a
              href="/soluciones/clubes"
              onClick={(e) => {
                e.preventDefault();
                navigate('/soluciones/clubes', 'solution_clubs');
              }}
              className={INICIO_BTN_SECONDARY_ADAPTIVE}
            >
              <span>Ver solución para clubes</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </CorporateContainer>
      </section>

      {/* 7. SETMIO PLAYER — Foto real de jugador en pista de cristal + mockup móvil superpuesto + botón secundario unificado */}
      <section
        id="setmio-player"
        className="py-16 sm:py-24 bg-white dark:bg-[#0A1626] border-b border-slate-200/80 dark:border-white/[0.10]"
      >
        <CorporateContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-12 lg:gap-y-8 items-start">
            {/* 1. Título y subtítulo */}
            <RevealBlock className="lg:col-span-6 lg:col-start-1 lg:row-start-1 space-y-3 min-w-0">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#8B5CF6] dark:text-[#A78BFA]">
                Setmio Player
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                {content.playerSection.title}
              </h2>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {content.playerSection.subtitle}
              </p>
            </RevealBlock>

            {/* 2. Foto real en pista con puertas de cristal + Mockup móvil Setmio Player superpuesto abajo a la derecha */}
            <RevealBlock
              delayMs={80}
              className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:self-center min-w-0"
            >
              <div className="relative rounded-[24px] overflow-hidden bg-[#0B1A2D] border border-slate-200/80 dark:border-white/[0.12] shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                {/* Foto real de jugador/a en pista con puertas de cristal */}
                <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden">
                  <img
                    src={content.playerSection.backgroundImageUrl}
                    alt={content.playerSection.backgroundImageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[28%_18%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(125deg,rgba(11,26,45,0.08)_0%,rgba(11,26,45,0.28)_55%,rgba(11,26,45,0.72)_100%)]"
                  />
                </div>

                {/* Mockup móvil Setmio Player superpuesto abajo a la derecha en >= sm, y apilado limpio abajo en < sm para no tapar el rostro */}
                <div className="sm:absolute sm:bottom-4 sm:right-4 sm:w-[270px] bg-[#0B1A2D] sm:bg-[#0B1A2D]/95 sm:backdrop-blur-md border-t sm:border border-white/[0.14] sm:rounded-2xl p-4 text-white shadow-2xl space-y-3">
                  {content.playerSection.mockup.imageUrl ? (
                    <div className="rounded-xl overflow-hidden aspect-[9/14] bg-[#0F2138]">
                      <img
                        src={content.playerSection.mockup.imageUrl}
                        alt="Setmio Player app móvil"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between border-b border-white/[0.12] pb-2">
                        <span className="font-display text-xs font-extrabold">
                          <span className="text-white">Setmio </span>
                          <span className="text-[#8B5CF6]">Player</span>
                        </span>
                        <span className="text-[11px] font-mono tabular-nums font-bold text-[#B7F229]">
                          <CountUpMetric value={content.playerSection.mockup.levelLabel} />
                        </span>
                      </div>

                      {/* Tarjeta interior siempre clara (captura real de la app) */}
                      <div className="p-3 rounded-xl bg-white text-[#0B1A2D] space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#8B5CF6]">
                            {content.playerSection.mockup.nextMatchLabel}
                          </span>
                          <span className="font-mono font-semibold text-slate-600">Pista 2</span>
                        </div>
                        <div className="text-sm font-extrabold tracking-tight text-[#0B1A2D]">
                          {content.playerSection.mockup.nextMatchDate}
                        </div>
                        <div className="w-full py-2 px-3 rounded-lg bg-[#8B5CF6] text-white text-[11px] font-bold flex items-center justify-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          <span>{content.playerSection.mockup.confirmLabel}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="px-3 py-2 rounded-xl bg-[#142A45] border border-white/[0.12] flex items-center justify-between gap-1">
                          <span className="text-[10px] text-slate-200">
                            {content.playerSection.mockup.winRateLabel}
                          </span>
                          <span className="text-xs font-extrabold font-mono tabular-nums text-white">
                            <CountUpMetric value={content.playerSection.mockup.winRateValue} />
                          </span>
                        </div>
                        <div className="px-3 py-2 rounded-xl bg-[#142A45] border border-white/[0.12] flex items-center justify-between gap-1">
                          <span className="text-[10px] text-slate-200">
                            {content.playerSection.mockup.streakLabel}
                          </span>
                          <span className="text-xs font-extrabold font-mono tabular-nums text-[#B7F229]">
                            <CountUpMetric value={content.playerSection.mockup.streakValue} />
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </RevealBlock>

            {/* 3. Lista animada escalonada + botón secundario uniforme */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 space-y-6 min-w-0">
              <StaggeredPlayerList points={content.playerSection.points} />

              <div className="flex justify-stretch sm:justify-start">
                <a
                  href="/para-jugadores"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/para-jugadores', 'players_app');
                  }}
                  className={`${INICIO_BTN_SECONDARY_ADAPTIVE} group`}
                >
                  <span>{content.playerSection.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                </a>
              </div>
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 8. CTA FINAL + BANDA COMPACTA DE CONTACTO (móvil <=768 px todo centrado; escritorio >=769 px dos columnas / una fila) */}
      <section className="py-16 sm:py-20 bg-[#F5F7F8] dark:bg-[#0D1B2E]">
        <CorporateContainer className="space-y-5">
          <RevealBlock>
            <div className="rounded-3xl bg-[#0B1A2D] dark:bg-[#142A45] border border-[#1A314D] dark:border-white/[0.12] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)] p-7 sm:p-12 lg:p-14 text-white">
              <div className="flex flex-col min-[769px]:flex-row min-[769px]:items-center justify-between gap-8">
                <div className="flex flex-col items-center text-center min-[769px]:items-start min-[769px]:text-left space-y-3.5 w-full min-[769px]:w-[62%] min-[769px]:max-w-2xl">
                  <div className="inline-flex items-center justify-center min-[769px]:justify-start gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B7F229]">
                    <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
                    <span>{content.ctaSection.eyebrow}</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-white text-balance font-display">
                    {content.ctaSection.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {content.ctaSection.subtitle}
                  </p>
                </div>

                <div className="flex flex-col items-center min-[769px]:items-end justify-center gap-3 w-full max-w-[480px] mx-auto min-[769px]:mx-0 min-[769px]:w-auto min-[769px]:max-w-none shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenRegister}
                    className={`${INICIO_BTN_PRIMARY_BASE} w-full min-[769px]:w-[248px]`}
                  >
                    <span>{content.ctaSection.primaryLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    className={`${INICIO_BTN_SECONDARY_ON_DARK_BASE} w-full min-[769px]:w-[248px]`}
                  >
                    <span>{content.ctaSection.secondaryLabel}</span>
                  </button>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={80}>
            <div className="rounded-2xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] px-5 py-5 sm:px-7 sm:py-6 flex flex-col min-[769px]:flex-row items-center justify-between gap-5 text-xs">
              <div className="flex flex-col items-center text-center min-[769px]:items-start min-[769px]:text-left gap-2 w-full min-[769px]:w-auto">
                <div className="flex flex-col min-[769px]:flex-row min-[769px]:flex-wrap items-center min-[769px]:items-baseline gap-x-2.5 gap-y-1">
                  <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Atención directa del equipo Setmio
                  </span>
                  <span className="hidden min-[769px]:inline text-slate-300 dark:text-slate-400">·</span>
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Respuesta habitual en menos de 24 h laborables
                  </span>
                </div>

                <a
                  href={`mailto:${content.ctaSection.contactEmail}`}
                  className="inline-flex items-center justify-center min-[769px]:justify-start gap-2 text-xs sm:text-sm font-semibold text-[#0B1A2D] dark:text-white hover:text-[#6D28D9] dark:hover:text-[#B7F229] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{content.ctaSection.contactEmail}</span>
                </a>
              </div>

              <div className="w-full max-w-[480px] mx-auto min-[769px]:mx-0 min-[769px]:w-auto min-[769px]:max-w-none shrink-0 flex justify-center min-[769px]:justify-end">
                <a
                  href="/contacto"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contacto', 'contact');
                  }}
                  className={INICIO_BTN_CONTACT_OUTLINE}
                >
                  <span>Solicitar asesoramiento</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </RevealBlock>
        </CorporateContainer>
      </section>

      <RoleSelectorModal
        isOpen={localDemoModalOpen}
        onClose={() => setLocalDemoModalOpen(false)}
      />

      {registerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071220]/75 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#142A45] border border-slate-200/90 dark:border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl text-[#0B1A2D] dark:text-white max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setRegisterModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-lg text-slate-500 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1B3657] transition-colors cursor-pointer"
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
                  className="w-full bg-[#F7F9FC] dark:bg-[#0F2138] border border-slate-200 dark:border-white/[0.12] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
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
                      className="w-full bg-[#F7F9FC] dark:bg-[#0F2138] border border-slate-200 dark:border-white/[0.12] rounded-l-xl px-3 py-2.5 text-[#0B1A2D] dark:text-white font-mono focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    />
                    <span className="bg-slate-100 dark:bg-[#1B3657] border border-l-0 border-slate-200 dark:border-white/[0.12] rounded-r-xl px-2.5 py-2.5 text-[11px] text-slate-500 dark:text-slate-300 font-mono">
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
                    className="w-full bg-[#F7F9FC] dark:bg-[#0F2138] border border-slate-200 dark:border-white/[0.12] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white font-mono tabular-nums focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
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
                  className="w-full bg-[#F7F9FC] dark:bg-[#0F2138] border border-slate-200 dark:border-white/[0.12] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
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
                    className="w-full bg-[#F7F9FC] dark:bg-[#0F2138] border border-slate-200 dark:border-white/[0.12] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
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
                    className="w-full bg-[#F7F9FC] dark:bg-[#0F2138] border border-slate-200 dark:border-white/[0.12] rounded-xl px-3.5 py-2.5 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" className={`${INICIO_BTN_PRIMARY} sm:!w-full`}>
                  <span>{t('nav.register', 'Solicitar alta')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
