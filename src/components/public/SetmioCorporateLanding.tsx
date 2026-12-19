import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { adaptCorporateCopyToEsAr } from '../../lib/publicEsAr';
import {
  ArrowDown,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Dumbbell,
  Facebook,
  Globe,
  GraduationCap,
  Instagram,
  Landmark,
  Mail,
  Medal,
  MessageCircle,
  Shield,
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
import { CorporateBlogCarousel } from './corporate/CorporateBlogCarousel';
import { CORPORATE_BLOG_POSTS } from '../../data/corporateBlogData';
import {
  HomeAiChannelItem,
  HomeContent,
  loadHomeContent,
  subscribeHomeContent,
} from '../../content/home';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { getCorporateCommon, getHomeLocalized, getPagesCopy } from '../../locales/corporate';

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

let hasPlayedHeroEntrance = false;

function splitHeroHeadlineLines(title: string): string[] {
  const normalized = title.trim().replace(/\s+([^\s,،]+[,،])/g, '\u00A0$1');
  if (!normalized) return [''];
  const commaMatch = normalized.match(/^(.+?[,،])\s+(.+)$/);
  if (commaMatch) {
    return [commaMatch[1], commaMatch[2]];
  }
  const words = normalized.split(/\s+/);
  if (words.length >= 3) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }
  return [normalized];
}

// Sistema global de botones para Inicio (3 estilos exclusivos)
const INICIO_BTN_PRIMARY_BASE =
  'group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#B7F229] text-[#0B1A2D] font-semibold text-sm px-6 py-[14px] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:hover:-translate-y-[2px] md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.28)] dark:md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.26)] active:scale-[0.985] active:duration-[120ms] active:ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none motion-reduce:active:scale-100 cursor-pointer whitespace-normal text-center leading-snug';

const INICIO_BTN_PRIMARY = `${INICIO_BTN_PRIMARY_BASE} w-full sm:w-auto`;

const INICIO_BTN_SECONDARY_ON_DARK_BASE =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white bg-transparent hover:bg-white/10 text-white font-semibold text-sm px-6 py-[14px] transition-[transform,color,background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:hover:-translate-y-[2px] active:scale-[0.985] active:duration-[120ms] active:ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 cursor-pointer whitespace-normal text-center leading-snug';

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

const FirstSectionReveal: React.FC<{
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
      { threshold: 0.04, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, reducedMotion]);

  const effectiveVisible = reducedMotion || visible;

  return (
    <div
      ref={ref}
      style={!reducedMotion && delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[540ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        effectiveVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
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
      { threshold: 0.04, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, reducedMotion]);

  const effectiveVisible = reducedMotion || visible;
  const subtleDelayMs = !reducedMotion && delayMs ? Math.min(delayMs, 45) : 0;

  return (
    <div
      ref={ref}
      style={subtleDelayMs ? { transitionDelay: `${subtleDelayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[240ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        effectiveVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
      } ${className}`}
    >
      {children}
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
      { threshold: 0.04, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed, reducedMotion]);

  const isVisible = reducedMotion || revealed;

  return (
    <div ref={containerRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {points.map((point, idx) => {
        const Icon = PLAYER_ICONS[idx % PLAYER_ICONS.length];
        const rowDelayMs = !reducedMotion && isVisible ? Math.min(idx, 2) * 20 : 0;
        return (
          <div
            key={point.id}
            style={{ transitionDelay: `${rowDelayMs}ms` }}
            className={`flex transition-[opacity,transform] duration-[240ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
            }`}
          >
            <div className="w-full p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#8B5CF6] text-[#8B5CF6] dark:text-white border border-[#E5E7EB] dark:border-[#8B5CF6] flex items-center justify-center shrink-0">
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                  {point.title}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-200 leading-relaxed">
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
  const { triggerDemoToast, setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  void _onExploreClub;
  const loc = getHomeLocalized(language);
  const common = getCorporateCommon(language);
  const blogCopy = getPagesCopy(language).blog;
  const ex = loc.extras;
  const useLoc = language !== 'es';

  const [rawContent, setContent] = useState<HomeContent>(() => loadHomeContent());
  const content = language === 'es-AR' ? adaptCorporateCopyToEsAr(rawContent) : rawContent;

  const [shouldAnimateHero] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (hasPlayedHeroEntrance) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.scrollY > 24) return false;
    return true;
  });

  const [introStage, setIntroStage] = useState<'poise' | 'exit' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (hasPlayedHeroEntrance) return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    if (window.scrollY > 24) return 'done';
    try {
      if (window.sessionStorage.getItem('setmio_intro_played') === '1') return 'done';
    } catch {
      // Ignore storage access errors
    }
    return loadHomeContent().introBrand.enabled ? 'poise' : 'done';
  });

  const [heroVisible, setHeroVisible] = useState<boolean>(() => !shouldAnimateHero);

  const reducedMotion = usePrefersReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const mediaLayerRef = useRef<HTMLDivElement>(null);
  const veilDynamicRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const [heroPassed, setHeroPassed] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [remoteHeroVideoUrl, setRemoteHeroVideoUrl] = useState('');
  const [remoteHeroImageUrl, setRemoteHeroImageUrl] = useState('');
  const [remoteHeroFocalPoint, setRemoteHeroFocalPoint] = useState('');
  const [remoteHeroImageAlt, setRemoteHeroImageAlt] = useState('');
  const [proImgFailed, setProImgFailed] = useState(false);
  const [playerImgFailed, setPlayerImgFailed] = useState(false);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [mobileProActivityOpen, setMobileProActivityOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const applyHeroScroll = () => {
      rafId = 0;
      const heroEl = heroRef.current;
      const scrollY = window.scrollY || 0;

      if (!heroEl) {
        setHeroPassed(scrollY > 140);
        return;
      }

      const rect = heroEl.getBoundingClientRect();
      const heroHeight = Math.max(rect.height, 360);
      const progress = Math.max(0, Math.min(1, scrollY / (heroHeight * 0.85)));

      if (mediaLayerRef.current) {
        if (reducedMotion) {
          mediaLayerRef.current.style.transform = '';
        } else {
          const translateY = (progress * 28).toFixed(1);
          const scale = (1 + progress * 0.03).toFixed(4);
          mediaLayerRef.current.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
        }
      }

      if (veilDynamicRef.current) {
        veilDynamicRef.current.style.opacity = reducedMotion ? '0' : (progress * 0.55).toFixed(3);
      }

      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = reducedMotion
          ? scrollY > 120
            ? '0'
            : '1'
          : Math.max(0, 1 - progress * 2.5).toFixed(3);
      }

      setHeroPassed(scrollY > 120 || rect.bottom < window.innerHeight * 0.65);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyHeroScroll);
      }
    };

    applyHeroScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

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
            const focalRow = data.find((r) => r.key === 'focal_point');
            const altRow = data.find((r) => r.key === 'image_alt');
            const nextVideo = String(videoRow?.media_url || videoRow?.value || '').trim();
            const nextImage = String(imageRow?.media_url || imageRow?.value || '').trim();
            const nextFocal = String(focalRow?.value || '').trim();
            const nextAlt = String(altRow?.value || '').trim();
            if (!active) return;
            setRemoteHeroVideoUrl(isSafeHeroMediaUrl(nextVideo) ? nextVideo : '');
            setHeroVideoFailed(false);
            if (isSafeHeroMediaUrl(nextImage)) {
              setRemoteHeroImageUrl(nextImage);
              setHeroImgFailed(false);
            }
            if (nextFocal) setRemoteHeroFocalPoint(nextFocal);
            if (nextAlt) setRemoteHeroImageAlt(nextAlt);
            return;
          }
        }

        const res = await fetch('/api/hero-media', { cache: 'no-store' });
        if (!res.ok) return;
        const payload = (await res.json()) as {
          videoUrl?: string;
          imageUrl?: string;
          focalPoint?: string;
          imageAlt?: string;
        };
        if (!active) return;
        const nextVideo = String(payload.videoUrl || '').trim();
        const nextImage = String(payload.imageUrl || '').trim();
        const nextFocal = String(payload.focalPoint || '').trim();
        const nextAlt = String(payload.imageAlt || '').trim();
        setRemoteHeroVideoUrl(isSafeHeroMediaUrl(nextVideo) ? nextVideo : '');
        setHeroVideoFailed(false);
        if (isSafeHeroMediaUrl(nextImage)) {
          setRemoteHeroImageUrl(nextImage);
          setHeroImgFailed(false);
        }
        if (nextFocal) setRemoteHeroFocalPoint(nextFocal);
        if (nextAlt) setRemoteHeroImageAlt(nextAlt);
      } catch {
        // Mantiene póster por defecto si no hay conexión a Supabase
      }
    };

    void loadHeroFromSupabase();
    return () => {
      active = false;
    };
  }, []);

  useLayoutEffect(() => {
    if (typeof document !== 'undefined') {
      document.getElementById('setmio-preboot-splash')?.remove();
    }
  }, []);

  // 0. Animación de entrada fría PWA (1,8 s) y disparo único de coreografía Hero (900-1100 ms)
  useEffect(() => {
    const clearColdIntroAttr = () => {
      if (typeof document !== 'undefined') {
        document.getElementById('setmio-preboot-splash')?.remove();
        document.documentElement.removeAttribute('data-cold-intro');
        document.documentElement.style.removeProperty('background-color');
      }
    };

    const triggerHeroEntrance = () => {
      hasPlayedHeroEntrance = true;
      setHeroVisible(true);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('setmio:hero-entrance'));
      }
    };

    if (reducedMotion || !shouldAnimateHero) {
      clearColdIntroAttr();
      if (introStage !== 'done') setIntroStage('done');
      triggerHeroEntrance();
      return () => clearColdIntroAttr();
    }

    if (introStage === 'done') {
      clearColdIntroAttr();
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(triggerHeroEntrance);
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
        clearColdIntroAttr();
      };
    }

    try {
      window.sessionStorage.setItem('setmio_intro_played', '1');
    } catch {
      // Ignore storage write errors
    }

    const dismissNow = () => {
      clearColdIntroAttr();
      setIntroStage('done');
      triggerHeroEntrance();
    };

    window.addEventListener('wheel', dismissNow, { passive: true, once: true });
    window.addEventListener('touchstart', dismissNow, { passive: true, once: true });
    window.addEventListener('scroll', dismissNow, { passive: true, once: true });
    window.addEventListener('keydown', dismissNow, { once: true });
    window.addEventListener('pointerdown', dismissNow, { passive: true, once: true });
    window.addEventListener('click', dismissNow, { once: true });

    const exitTimer = window.setTimeout(() => {
      setIntroStage((prev) => (prev === 'poise' ? 'exit' : prev));
      triggerHeroEntrance();
    }, 1300);

    const endTimer = window.setTimeout(() => {
      clearColdIntroAttr();
      setIntroStage('done');
      triggerHeroEntrance();
    }, 1800);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener('wheel', dismissNow);
      window.removeEventListener('touchstart', dismissNow);
      window.removeEventListener('scroll', dismissNow);
      window.removeEventListener('keydown', dismissNow);
      window.removeEventListener('pointerdown', dismissNow);
      window.removeEventListener('click', dismissNow);
      clearColdIntroAttr();
    };
  }, [introStage, reducedMotion, shouldAnimateHero]);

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
    triggerDemoToast(ex.registerToastTitle, ex.registerToastDesc, 'success');
  };

  const heroCopy = useLoc ? { ...content.hero, ...loc.hero } : content.hero;
  const splitPro = useLoc
    ? { ...content.splitCards.pro, ...loc.splitCards.pro }
    : content.splitCards.pro;
  const splitPlayer = useLoc
    ? { ...content.splitCards.player, ...loc.splitCards.player }
    : content.splitCards.player;
  const platformCopy = useLoc ? loc.platformSection : content.platformSection;
  const laptopMockup = useLoc
    ? { ...content.proSection.laptopMockup, ...loc.proSection.laptopMockup }
    : content.proSection.laptopMockup;
  const mobileMockup = useLoc
    ? { ...content.proSection.mobileMockup, ...loc.proSection.mobileMockup }
    : content.proSection.mobileMockup;
  const rolesTitle = useLoc ? loc.proSection.rolesTitle : content.proSection.rolesTitle;
  const rolesList = useLoc ? loc.proSection.roles : content.proSection.roles;
  const playerSec = useLoc
    ? {
        ...content.playerSection,
        ...loc.playerSection,
        mockup: { ...content.playerSection.mockup, ...loc.playerSection.mockup },
      }
    : content.playerSection;
  const ctaSec = useLoc
    ? { ...content.ctaSection, ...loc.ctaSection, contactEmail: content.ctaSection.contactEmail }
    : content.ctaSection;

  const enabledChannelIds = new Set(
    content.platformSection.aiAgent.channels.filter((c) => c.enabled).map((c) => c.id)
  );
  const activeChannels = platformCopy.aiAgent.channels.filter((c) => enabledChannelIds.has(c.id));
  const displayedChannels =
    activeChannels.length > 0 ? activeChannels : platformCopy.aiAgent.channels;

  const roleIconFor = (roleId: string) => {
    switch (roleId) {
      case 'clubes':
        return Building2;
      case 'escuelas':
        return GraduationCap;
      case 'profesores':
        return UserCheck;
      case 'equipos':
        return Shield;
      case 'profesionales':
        return Award;
      case 'organizador-eventos':
        return Trophy;
      case 'federaciones':
        return Medal;
      case 'administraciones':
      default:
        return Landmark;
    }
  };

  const activeHeroFocalPoint = remoteHeroFocalPoint || content.hero.focalPoint || '50% 50%';
  const activeHeroImageUrl = remoteHeroImageUrl || content.hero.imageUrl || '/media/hero.jpg';
  const activeHeroImageAlt =
    !useLoc && remoteHeroImageAlt ? remoteHeroImageAlt : heroCopy.imageAlt;
  const activeHeroVideoUrl =
    remoteHeroVideoUrl ||
    (isSafeHeroMediaUrl(content.hero.videoUrl) ? content.hero.videoUrl.trim() : '');
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const shouldPlayHeroVideo =
    Boolean(activeHeroVideoUrl) && !heroVideoFailed && !reducedMotion && !saveData;

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 0. ANIMACIÓN DE ENTRADA PWA (1,8 s total, omitible al tocar, fundido suave a Hero) */}
      {introStage !== 'done' && !reducedMotion && (
        <div
          aria-hidden="true"
          onClick={() => {
            document.documentElement.removeAttribute('data-cold-intro');
            document.documentElement.style.removeProperty('background-color');
            setIntroStage('done');
            setHeroVisible(true);
          }}
          className={`fixed inset-0 z-[60] bg-[#0B1A2D] flex items-center justify-center transition-opacity duration-[500ms] ease-out motion-reduce:hidden ${
            introStage === 'exit'
              ? 'opacity-0 pointer-events-none'
              : 'opacity-100 pointer-events-auto cursor-pointer'
          }`}
        >
          <div className="px-6">
            <SetmioLogo variant="horizontal" theme="dark" size="xl" showSubtitle={true} />
          </div>
        </div>
      )}

      {/* 1. HERO — Pantalla completa 100svh, composición inferior intencional y DESLIZA sobre menú móvil */}
      <section
        id="home-hero"
        ref={heroRef}
        className="relative isolate overflow-hidden bg-[#0B1A2D] text-white min-h-screen min-h-[100svh] flex flex-col justify-end border-b border-white/[0.12]"
      >
        {/* Foto póster precargada y vídeo opcional desde admin (zoom 1,06 -> 1,00 en 1300 ms al iniciar Hero) */}
        <div
          ref={mediaLayerRef}
          className="absolute inset-0 -z-20 bg-[#0B1A2D] pointer-events-none overflow-hidden will-change-transform motion-reduce:transform-none"
        >
          {!heroImgFailed && (
            <img
              src={activeHeroImageUrl}
              alt={activeHeroImageAlt}
              fetchPriority="high"
              decoding="sync"
              onError={() => setHeroImgFailed(true)}
              referrerPolicy="no-referrer"
              style={{ objectPosition: activeHeroFocalPoint }}
              className={`w-full h-full object-cover ${
                shouldAnimateHero && heroVisible && !reducedMotion ? 'animate-hero-media-settle' : ''
              }`}
            />
          )}
          {shouldPlayHeroVideo && (
            <video
              key={activeHeroVideoUrl}
              ref={(el) => {
                if (el) {
                  el.defaultMuted = true;
                  el.muted = true;
                }
              }}
              src={activeHeroVideoUrl}
              poster={activeHeroImageUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              onError={() => setHeroVideoFailed(true)}
              style={{ objectPosition: activeHeroFocalPoint }}
              className={`absolute inset-0 w-full h-full object-cover ${
                shouldAnimateHero && heroVisible && !reducedMotion ? 'animate-hero-media-settle' : ''
              }`}
            />
          )}
        </div>

        {/* Velos #0B1A2D: transición suave desde barra transparente arriba hacia legibilidad en base */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(90deg,rgba(11,26,45,0.88)_0%,rgba(11,26,45,0.68)_52%,rgba(11,26,45,0.38)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.52)_0%,rgba(11,26,45,0.24)_28%,rgba(11,26,45,0.52)_60%,rgba(11,26,45,0.94)_100%)]"
        />
        <div
          ref={veilDynamicRef}
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[#0B1A2D] opacity-0"
        />

        {/* Contenido principal + DESLIZA elevados (+32..56 px en móvil) con aire premium bajo barra y sobre menú */}
        <div className="relative z-10 w-full pt-24 sm:pt-28 lg:pt-32 pb-[calc(clamp(7.25rem,15svh,8.5rem)+env(safe-area-inset-bottom))] min-[480px]:pb-[calc(8.75rem+env(safe-area-inset-bottom))] lg:pb-12">
          <CorporateContainer>
            <div className="max-w-3xl space-y-5 sm:space-y-6">
              <h1 className="text-[36px] sm:text-5xl lg:text-[58px] font-extrabold tracking-tight text-white leading-[1.05] text-balance font-display">
                {splitHeroHeadlineLines(heroCopy.title).map((line, idx) => (
                  <span
                    key={`${line}-${idx}`}
                    style={
                      shouldAnimateHero && !reducedMotion
                        ? { transitionDelay: `${idx * 90}ms` }
                        : undefined
                    }
                    className={`block transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                      heroVisible || !shouldAnimateHero || reducedMotion
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-[28px]'
                    }`}
                  >
                    {line}
                  </span>
                ))}
              </h1>

              <p
                style={
                  shouldAnimateHero && !reducedMotion ? { transitionDelay: '220ms' } : undefined
                }
                className={`text-base sm:text-lg lg:text-xl text-white/90 leading-relaxed max-w-xl font-normal transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                  heroVisible || !shouldAnimateHero || reducedMotion
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-[18px]'
                }`}
              >
                {heroCopy.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
                <div
                  style={
                    shouldAnimateHero && !reducedMotion ? { transitionDelay: '340ms' } : undefined
                  }
                  className={`transition-[opacity,transform] duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                    heroVisible || !shouldAnimateHero || reducedMotion
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-[16px]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleOpenRegister}
                    className={INICIO_BTN_PRIMARY}
                  >
                    <span>{heroCopy.primaryCta}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:translate-x-1 rtl:md:group-hover:-translate-x-1 motion-reduce:transform-none rtl:rotate-180" />
                  </button>
                </div>

                <div
                  style={
                    shouldAnimateHero && !reducedMotion ? { transitionDelay: '420ms' } : undefined
                  }
                  className={`transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                    heroVisible || !shouldAnimateHero || reducedMotion
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-[16px]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    className={INICIO_BTN_SECONDARY_ON_DARK}
                  >
                    <span>{heroCopy.secondaryCta}</span>
                  </button>
                </div>
              </div>
            </div>

            <div
              ref={scrollCueRef}
              className={`mt-7 sm:mt-9 lg:mt-10 flex justify-center ${
                heroPassed ? 'pointer-events-none' : ''
              }`}
            >
              <button
                type="button"
                tabIndex={heroPassed ? -1 : 0}
                onClick={() => {
                  document.getElementById('tarjetas-acceso')?.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                  });
                }}
                style={
                  shouldAnimateHero && !reducedMotion ? { transitionDelay: '650ms' } : undefined
                }
                className={`group inline-flex min-w-[44px] min-h-[44px] px-2 py-1 flex-col items-center justify-center gap-1.5 text-white hover:text-[#B7F229] focus-visible:text-[#B7F229] transition-[opacity,transform,color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 cursor-pointer focus-visible:outline-none ${
                  heroVisible || !shouldAnimateHero || reducedMotion
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-[12px]'
                }`}
                aria-label={ex.scrollDownAria}
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] drop-shadow-[0_1px_4px_rgba(11,26,45,0.85)]">
                  {ex.scrollDownLabel}
                </span>
                <span className="w-10 h-10 rounded-full border border-white/65 bg-[#0B1A2D]/80 text-white shadow-[0_4px_14px_rgba(11,26,45,0.55)] backdrop-blur-sm flex items-center justify-center transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#B7F229]/20 group-focus-visible:bg-[#B7F229]/20 group-hover:border-[#B7F229] group-focus-visible:border-[#B7F229] group-hover:text-[#B7F229] group-focus-visible:text-[#B7F229] group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100">
                  <ArrowDown
                    className={`w-4 h-4 ${
                      shouldAnimateHero && heroVisible && !reducedMotion
                        ? 'animate-hero-scroll-arrow'
                        : ''
                    } motion-reduce:animate-none`}
                  />
                </span>
              </button>
            </div>
          </CorporateContainer>
        </div>
      </section>

      {/* 2. TARJETAS SETMIO PRO / SETMIO PLAYER — Foto + degradado inferior, bloque abajo a la izquierda (~55%) */}
      <section
        id="tarjetas-acceso"
        className="py-12 sm:py-16 bg-[#F5F7F8] dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-white/[0.12]"
      >
        <CorporateContainer>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 items-stretch">
            {/* Tarjeta Setmio Pro -> /pro */}
            <FirstSectionReveal className="flex">
              <a
                href="/pro"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/pro', 'pro');
                }}
                className="group relative w-full min-h-[360px] sm:min-h-[400px] lg:min-h-[420px] rounded-[24px] overflow-hidden bg-[#0B1A2D] dark:border dark:border-white/[0.18] flex flex-col justify-end items-start text-start shadow-md shadow-[#0B1A2D]/10 dark:shadow-[0_16px_38px_rgba(3,9,20,0.52)] cursor-pointer focus-visible:outline-none"
              >
                {!proImgFailed && (
                  <img
                    src={splitPro.imageUrl}
                    alt={splitPro.imageAlt}
                    onError={() => setProImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-[50%_58%]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,45,0.14)_0%,rgba(11,26,45,0.34)_38%,rgba(11,26,45,0.91)_64%,rgba(11,26,45,0.98)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,26,45,0.45)_0%,transparent_65%)]"
                />

                <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col items-start text-start">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display leading-tight">
                    <span className="text-white">{splitPro.prefix} </span>
                    <span className="text-[#B7F229]">{splitPro.highlight}</span>
                  </h2>
                  <p className="mt-2.5 text-[15px] sm:text-[17px] text-white font-medium leading-snug max-w-[34ch]">
                    {splitPro.subtitle}
                  </p>

                  <span className="mt-[20px] inline-flex w-fit self-start min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#B7F229] text-[#0B1A2D] px-6 py-[13px] text-sm font-semibold transition-[transform,box-shadow] duration-200 ease-out md:group-hover:-translate-y-[1px] md:group-hover:shadow-[0_10px_24px_rgba(11,26,45,0.28)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 whitespace-nowrap leading-snug">
                    <span>{splitPro.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 md:group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                  </span>
                </div>
              </a>
            </FirstSectionReveal>

            {/* Tarjeta Setmio Player -> /para-jugadores */}
            <FirstSectionReveal delayMs={90} className="flex">
              <a
                href="/para-jugadores"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/para-jugadores', 'players_app');
                }}
                className="group relative w-full min-h-[360px] sm:min-h-[400px] lg:min-h-[420px] rounded-[24px] overflow-hidden bg-[#0B1A2D] dark:border dark:border-white/[0.18] flex flex-col justify-end items-start text-start shadow-md shadow-[#0B1A2D]/10 dark:shadow-[0_16px_38px_rgba(3,9,20,0.52)] cursor-pointer focus-visible:outline-none"
              >
                {!playerImgFailed && (
                  <img
                    src={splitPlayer.imageUrl}
                    alt={splitPlayer.imageAlt}
                    onError={() => setPlayerImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-[72%_20%]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,45,0.14)_0%,rgba(11,26,45,0.34)_38%,rgba(11,26,45,0.91)_64%,rgba(11,26,45,0.98)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,26,45,0.45)_0%,transparent_65%)]"
                />

                <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col items-start text-start">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display leading-tight">
                    <span className="text-white">{splitPlayer.prefix} </span>
                    <span className="text-[color-mix(in_srgb,#8B5CF6_42%,#FFFFFF)]">
                      {splitPlayer.highlight}
                    </span>
                  </h2>
                  <p className="mt-2.5 text-[15px] sm:text-[17px] text-white font-medium leading-snug max-w-[34ch]">
                    {splitPlayer.subtitle}
                  </p>

                  <span className="mt-[20px] inline-flex w-fit self-start min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#8B5CF6] group-hover:bg-[#8B5CF6]/90 text-white px-6 py-[13px] text-sm font-semibold transition-[transform,background-color,box-shadow] duration-200 ease-out md:group-hover:-translate-y-[1px] md:group-hover:shadow-[0_10px_24px_rgba(11,26,45,0.28)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 whitespace-nowrap leading-snug">
                    <span>{splitPlayer.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 md:group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                  </span>
                </div>
              </a>
            </FirstSectionReveal>
          </div>
        </CorporateContainer>
      </section>

      {/* 3. SETMIO PRO UNIFICADA — Eyebrow SETMIO PRO + panel de gestión principal + 4 tarjetas + CTA Funcionalidades */}
      <section
        id="setmio-pro"
        className="scroll-mt-24 py-16 sm:py-24 bg-white dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-white/[0.12]"
      >
        <CorporateContainer className="space-y-10 sm:space-y-12">
          <RevealBlock className="max-w-3xl space-y-3">
            <CorporateEyebrow>{platformCopy.eyebrow}</CorporateEyebrow>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {platformCopy.title}
            </h2>
            <p className="text-sm sm:text-base font-medium text-[#64748B] dark:text-slate-200 leading-relaxed">
              {platformCopy.subtitle}
            </p>
          </RevealBlock>

          {/* Pieza visual principal: panel de gestión Tu Club de Pádel / Hola, Alex + App Club */}
          <RevealBlock>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              {/* Portátil: Resumen del club fiel a ClubDashboard */}
              <div className="lg:col-span-8 rounded-[24px] border border-[#E5E7EB] dark:border-white/[0.16] bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-white overflow-hidden shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_16px_40px_rgba(3,9,20,0.5)] flex flex-col">
                <div className="px-5 py-3 border-b border-white/[0.12] dark:border-white/[0.14] flex items-center justify-between gap-3 bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)]">
                  <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                  <span className="text-[11px] font-medium text-white/75 dark:text-slate-300 truncate">
                    {laptopMockup.clubName} · {ex.sampleView}
                  </span>
                </div>

                {laptopMockup.imageUrl ? (
                  <div className="relative flex-1 min-h-[280px] bg-[#0B1A2D] overflow-hidden">
                    <img
                      src={laptopMockup.imageUrl}
                      alt={laptopMockup.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-[164px_1fr] flex-1">
                    <aside className="hidden sm:flex flex-col justify-between p-3.5 border-e border-white/[0.12] dark:border-white/[0.14] bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_9%,#0B1A2D)]">
                      <div className="space-y-1 text-xs">
                        {ex.sidebarNav.map((label, idx) => (
                          <div
                            key={label}
                            className={`px-3 py-2 rounded-xl font-semibold ${
                              idx === 0 ? 'bg-[#B7F229] text-[#0B1A2D]' : 'text-white/75 dark:text-slate-200'
                            }`}
                          >
                            {label}
                          </div>
                        ))}
                      </div>
                      <div className="text-[11px] text-white/70 dark:text-slate-300 px-2">{ex.clubPanelFooter}</div>
                    </aside>

                    {/* Pantalla interna adaptable a tema claro/oscuro sin destello */}
                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                            {laptopMockup.title}
                          </div>
                          <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                            {ex.helloMateo}
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 border border-[#B7F229]/60 text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                          {ex.sampleDataToday}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                        <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)]">
                          <div className="text-[11px] text-[#64748B] dark:text-slate-300">
                            {laptopMockup.bookingsTodayLabel}
                          </div>
                          <div className="mt-0.5 sm:mt-1 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                            {laptopMockup.bookingsTodayValue}
                          </div>
                        </div>
                        <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)]">
                          <div className="text-[11px] text-[#64748B] dark:text-slate-300">
                            {laptopMockup.activePlayersLabel}
                          </div>
                          <div className="mt-0.5 sm:mt-1 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                            {laptopMockup.activePlayersValue}
                          </div>
                        </div>
                        <div className="col-span-2 sm:col-span-1 p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)] flex items-center justify-between sm:block">
                          <div className="text-[11px] text-[#64748B] dark:text-slate-300">
                            {laptopMockup.monthlyRevenueLabel}
                          </div>
                          <div className="sm:mt-1 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                            {laptopMockup.monthlyRevenueValue}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-stretch">
                        <div className="md:col-span-5 p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)] flex flex-col justify-between gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">{ex.occupancyLabel}</span>
                            <span className="text-[11px] font-mono tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                              86%
                            </span>
                          </div>
                          <div className="flex items-end justify-between gap-2 h-11 sm:h-16 pt-1">
                            {[58, 72, 68, 84, 92, 96, 80].map((val, idx) => (
                              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                                <div
                                  className={`w-full rounded-t-md ${
                                    idx === 5 ? 'bg-[#B7F229]' : 'bg-[#0B1A2D] dark:bg-white/30'
                                  }`}
                                  style={{ height: `${val}%` }}
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between text-[10px] font-mono text-[#64748B] dark:text-slate-300">
                            {ex.daysShort.map((day, idx) => (
                              <span key={idx}>{day}</span>
                            ))}
                          </div>
                        </div>

                        <div className="md:col-span-7 p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)] space-y-2">
                          <button
                            type="button"
                            onClick={() => setMobileProActivityOpen((v) => !v)}
                            aria-expanded={mobileProActivityOpen}
                            className="w-full flex items-center justify-between gap-2 sm:hidden text-start cursor-pointer"
                          >
                            <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                              {laptopMockup.recentActivityTitle}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                              <span>{mobileProActivityOpen ? ex.hideActivity : ex.showActivity}</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                  mobileProActivityOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </span>
                          </button>

                          <div className="hidden sm:flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                              {laptopMockup.recentActivityTitle}
                            </span>
                            <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/25 dark:bg-[#B7F229]/15 px-2 py-0.5 rounded-full">
                              {ex.realTimeBadge}
                            </span>
                          </div>

                          <ul
                            className={`divide-y divide-[#E5E7EB] dark:divide-white/[0.14] text-[11px] ${
                              mobileProActivityOpen ? 'block pt-1' : 'hidden sm:block'
                            }`}
                          >
                            {laptopMockup.recentActivity.map((act, i) => (
                              <li key={i} className="py-1.5 first:pt-0 last:pb-0 text-[#0B1A2D]/85 dark:text-slate-100 font-medium">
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

              {/* Móvil: App Club adaptable al tema claro/oscuro sin destello */}
              <div className="lg:col-span-4 rounded-[24px] border border-[#E5E7EB] dark:border-white/[0.16] bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-white p-4 sm:p-6 shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_16px_40px_rgba(3,9,20,0.5)] flex flex-col justify-between gap-3 sm:gap-4">
                {mobileMockup.imageUrl ? (
                  <div className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-2xl overflow-hidden bg-[#0B1A2D]">
                    <img
                      src={mobileMockup.imageUrl}
                      alt={mobileMockup.matchesTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-white/[0.14]">
                      <span className="font-bold text-xs text-white truncate">
                        {laptopMockup.clubName}
                      </span>
                      <span className="text-[11px] font-mono text-[#B7F229] shrink-0">{ex.exampleAppClub}</span>
                    </div>

                    <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] dark:border dark:border-white/[0.18] p-3 sm:p-3.5 space-y-2.5 sm:space-y-3 flex-1 text-[#0B1A2D] dark:text-white">
                      <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.22] space-y-1.5 sm:space-y-2 shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-white bg-[#0B1A2D]/8 dark:bg-white/[0.12] px-2 py-0.5 rounded-full">
                            {mobileMockup.matchesTitle}
                          </span>
                          <span className="text-[10px] font-bold bg-[#B7F229]/25 dark:bg-[#B7F229]/20 border border-[#B7F229]/60 text-[#0B1A2D] dark:text-[#B7F229] px-2 py-0.5 rounded-full">
                            {ex.paidBadge}
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                          {mobileMockup.nextMatchCourt}
                        </div>
                        <div className="text-xs font-mono text-[#64748B] dark:text-slate-300">
                          {mobileMockup.nextMatchTime}
                        </div>
                      </div>

                      <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.22] space-y-2 sm:space-y-2.5 shadow-2xs dark:shadow-[0_6px_16px_rgba(3,9,20,0.28)]">
                        <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                          {mobileMockup.bookingTitle}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-300">
                          {mobileMockup.availableSlot}
                        </div>
                        <div className="w-full py-2 sm:py-2.5 px-4 rounded-xl bg-[#B7F229] text-[#0B1A2D] text-xs font-extrabold text-center">
                          {ex.bookCourtBtn}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.14] text-[11px] text-center text-white/75 dark:text-slate-300 font-semibold">
                      {ex.mobileTabs.map((tab, idx) => (
                        <span key={tab} className={idx === 0 ? 'text-[#B7F229]' : undefined}>
                          {tab}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </RevealBlock>

          {/* 4 tarjetas en cuadrícula 2x2 equilibrada */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Marca blanca */}
            <RevealBlock className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {platformCopy.whiteLabel.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {platformCopy.whiteLabel.description}
                </p>
              </div>

              <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] text-white space-y-3 dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]">
                  <div className="text-[10px] font-semibold text-white/75 dark:text-slate-300">
                    {platformCopy.whiteLabel.adminLabel}
                  </div>
                  <div className="h-5 flex items-center">
                    <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-2 w-4/5 rounded bg-white/20" />
                    <div className="h-2 w-3/5 rounded bg-[#B7F229]/70" />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-3 dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]">
                  <div className="text-[10px] font-semibold text-[#64748B] dark:text-slate-300">
                    {platformCopy.whiteLabel.clubViewLabel}
                  </div>
                  <div className="flex items-start gap-1.5 min-w-0 min-h-[1.25rem]">
                    <span className="w-4 h-4 rounded-md bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[9px] font-black flex items-center justify-center shrink-0 mt-0.5">
                      T
                    </span>
                    <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-white leading-tight">
                      {platformCopy.whiteLabel.sampleClubName} · {ex.sampleWord}
                    </span>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-2 w-4/5 rounded bg-[#E5E7EB] dark:bg-white/20" />
                    <div className="h-2 w-3/5 rounded bg-[#0B1A2D]/35 dark:bg-white/35" />
                  </div>
                </div>
              </div>
              </div>
            </RevealBlock>

            {/* 2. Web pública del club o profesional */}
            <RevealBlock delayMs={80} className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {platformCopy.publicWeb.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {platformCopy.publicWeb.description}
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] overflow-hidden">
                <div className="px-3.5 py-2 border-b border-[#E5E7EB] dark:border-white/[0.14] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#64748B] dark:text-slate-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span className="break-all sm:whitespace-nowrap">{platformCopy.publicWeb.domainPreview}</span>
                  </div>
                  <span className="text-[10px] font-sans font-semibold text-[#64748B] dark:text-slate-300 shrink-0">
                    {ex.sampleWord}
                  </span>
                </div>
                <div className="p-4 space-y-3">
                  <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                    {platformCopy.publicWeb.sampleHeading}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-lg bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-[11px] font-bold">
                      {ex.bookCourtBtn}
                    </span>
                    <span className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-white/[0.24] text-[11px] font-semibold text-[#0B1A2D] dark:text-white">
                      {ex.schoolBtn}
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </RevealBlock>

            {/* 3. Agente IA omnicanal (4 canales en 1 línea cada uno, WhatsApp destacado) */}
            <RevealBlock delayMs={160} className="flex">
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {platformCopy.aiAgentCard.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {platformCopy.aiAgentCard.description}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 md:gap-0 md:rounded-2xl md:bg-white md:dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] md:border md:border-[#E5E7EB] md:dark:border-white/[0.20] md:dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] md:divide-y md:divide-[#E5E7EB] md:dark:divide-white/[0.14]">
                {displayedChannels.map((ch) => {
                  const isWhatsapp = ch.id === 'whatsapp';
                  return (
                    <div
                      key={ch.id}
                      className="p-3 md:px-3.5 md:py-2.5 rounded-2xl md:rounded-none bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] md:bg-transparent md:dark:bg-transparent border border-[#E5E7EB] dark:border-white/[0.20] md:border-0 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-2.5 min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isWhatsapp
                              ? 'bg-[#B7F229] text-[#0B1A2D]'
                              : 'bg-[#F5F7F8] dark:bg-white/[0.14] text-[#0B1A2D] dark:text-white'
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
                        <span className="text-[11px] text-[#64748B] dark:text-slate-300 leading-snug md:text-end">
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
              <div className="w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                  {platformCopy.appCard.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {platformCopy.appCard.description}
                </p>
              </div>

              <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
                      {platformCopy.appCard.clientsLabel}
                    </span>
                    <span className="w-5 h-5 rounded-md bg-[#F5F7F8] dark:bg-white/[0.14] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                      <Smartphone className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                    {ex.clientCardTitle}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-300">
                    {ex.clientCardSub}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_15%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-white space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7F229]">
                      {platformCopy.appCard.staffLabel}
                    </span>
                    <Users className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                  </div>
                  <div className="text-xs font-extrabold text-white">
                    {ex.staffCardTitle}
                  </div>
                  <div className="text-[11px] text-white/75 dark:text-slate-200">
                    {ex.staffCardSub}
                  </div>
                </div>
              </div>
              </div>
            </RevealBlock>
          </div>

          {/* Botón primario global justo después de las 4 tarjetas y antes de Agente IA */}
          <div className="flex justify-stretch sm:justify-center pt-1">
            <a
              href="/funcionalidades"
              onClick={(e) => {
                e.preventDefault();
                navigate('/funcionalidades', 'features');
              }}
              className={INICIO_BTN_PRIMARY}
            >
              <span>{platformCopy.featuresCtaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
            </a>
          </div>
        </CorporateContainer>
      </section>

      {/* 4. AGENTE IA — Bloque compacto centrado en violeta marca con fondo tinte suave claro/oscuro y sin lima */}
      <section className="py-14 sm:py-20 bg-[#8B5CF6]/[0.05] dark:bg-[#8B5CF6]/[0.09] border-b border-[#E5E7EB] dark:border-white/[0.12]">
        <CorporateContainer>
          <RevealBlock className="max-w-3xl mx-auto text-center space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6] text-white flex items-center justify-center mx-auto shadow-sm">
              <Sparkles className="w-6 h-6" />
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center justify-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8B5CF6] dark:text-[color-mix(in_srgb,#8B5CF6_62%,#FFFFFF)]">
                <span className="h-[2px] w-4 bg-[#8B5CF6] shrink-0" aria-hidden="true" />
                <span>{platformCopy.aiAgent.agentName}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                {platformCopy.aiAgent.title}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl mx-auto">
                {platformCopy.aiAgent.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-start">
              {platformCopy.aiAgent.capabilities.slice(0, 2).map((cap, idx) => {
                const Icon = AI_CAPABILITY_ICONS[idx % AI_CAPABILITY_ICONS.length];
                return (
                  <div
                    key={cap.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#8B5CF6_14%,color-mix(in_srgb,#FFFFFF_9%,#0B1A2D))] border border-[#8B5CF6]/20 dark:border-[#8B5CF6]/45 dark:shadow-[0_10px_28px_rgba(3,9,20,0.40)] flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#8B5CF6]/[0.12] dark:bg-[#8B5CF6] text-[#8B5CF6] dark:text-white border border-[#8B5CF6]/25 dark:border-[#8B5CF6] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                        {cap.title}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-200 leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl mx-auto">
              {platformCopy.aiAgent.whiteLabelNote}
            </p>

            <div className="pt-1 flex justify-center">
              <a
                href="/modulos/asistente-ia"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/modulos/asistente-ia', 'features');
                }}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B5CF6] dark:text-[color-mix(in_srgb,#8B5CF6_62%,#FFFFFF)] hover:underline cursor-pointer"
              >
                <span>{platformCopy.aiAgent.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
              </a>
            </div>
          </RevealBlock>
        </CorporateContainer>
      </section>

      {/* 5. DISEÑADO PARA CADA ESTRUCTURA PROFESIONAL — 8 PERFILES, sistema unificado de tarjeta, icono lima 40 px y enlace siempre visible */}
      <section className="py-16 sm:py-24 bg-white dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-white/[0.12]">
        <CorporateContainer className="space-y-8 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <RevealBlock className="space-y-3 max-w-2xl">
              <CorporateEyebrow>{ex.rolesEyebrow}</CorporateEyebrow>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                {rolesTitle}
              </h2>
            </RevealBlock>

            <a
              href="/soluciones"
              onClick={(e) => {
                e.preventDefault();
                navigate('/soluciones', 'solutions');
              }}
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-3 focus-visible:outline-[#B7F229] focus-visible:outline-offset-2 rounded-md"
            >
              <span>{ex.viewAll8Profiles}</span>
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rolesList.map((role, idx) => {
              const RoleIcon = roleIconFor(role.id);

              return (
                <RevealBlock
                  key={role.id}
                  delayMs={(idx % 4) * 70}
                  className="flex"
                >
                  <div className="w-full p-6 sm:p-7 rounded-[24px] flex flex-col justify-between gap-6 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] text-[#0B1A2D] dark:text-white">
                    <div className="space-y-4">
                      <div className="w-10 h-10 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0">
                        <RoleIcon className="w-5 h-5" />
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg sm:text-xl font-extrabold font-display text-[#0B1A2D] dark:text-white">
                          {role.title}
                        </h3>
                        <p className="text-xs sm:text-sm leading-relaxed text-[#64748B] dark:text-slate-200">
                          {role.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.15]">
                      <a
                        href={role.path}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(role.path, role.pageKey);
                        }}
                        className={INICIO_TEXT_LINK}
                      >
                        <span>{ex.viewSolution}</span>
                        <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                      </a>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </CorporateContainer>
      </section>

      {/* 6. SETMIO PLAYER — Foto real de jugador en pista de cristal + mockup móvil superpuesto + botón secundario unificado */}
      <section
        id="setmio-player"
        className="py-16 sm:py-24 bg-white dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-white/[0.12]"
      >
        <CorporateContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-12 lg:gap-y-8 items-start">
            {/* 1. Título y subtítulo */}
            <RevealBlock className="lg:col-span-6 lg:col-start-1 lg:row-start-1 space-y-3 min-w-0">
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#8B5CF6] dark:text-white">
                <span className="h-[2px] w-4 bg-[#8B5CF6] shrink-0" aria-hidden="true" />
                <span>Setmio Player</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
                {playerSec.title}
              </h2>
              <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl">
                {playerSec.subtitle}
              </p>
            </RevealBlock>

            {/* 2. Foto real en pista con puertas de cristal + Mockup móvil Setmio Player superpuesto abajo a la derecha */}
            <RevealBlock
              delayMs={80}
              className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:self-center min-w-0"
            >
              <div className="relative rounded-[24px] overflow-hidden bg-[#0B1A2D] border border-[#E5E7EB] dark:border-white/[0.16] shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[0_16px_40px_rgba(3,9,20,0.50)]">
                {/* Foto real de jugador/a en pista con puertas de cristal */}
                <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden">
                  <img
                    src={playerSec.backgroundImageUrl}
                    alt={playerSec.backgroundImageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[28%_18%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(125deg,rgba(11,26,45,0.18)_0%,rgba(11,26,45,0.38)_55%,rgba(11,26,45,0.82)_100%)]"
                  />
                </div>

                {/* Mockup móvil Setmio Player superpuesto abajo a la derecha en >= sm, y apilado limpio abajo en < sm para no tapar el rostro */}
                <div className="sm:absolute sm:bottom-4 sm:end-4 sm:w-[270px] bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_9%,#0B1A2D)] sm:bg-[#0B1A2D]/95 sm:dark:bg-[color-mix(in_srgb,#FFFFFF_9%,#0B1A2D)]/95 sm:backdrop-blur-md border-t sm:border border-white/[0.16] dark:border-white/[0.20] sm:rounded-2xl p-4 text-white shadow-2xl space-y-3">
                  {playerSec.mockup.imageUrl ? (
                    <div className="relative rounded-xl overflow-hidden aspect-[9/14] bg-[#0B1A2D]">
                      <img
                        src={playerSec.mockup.imageUrl}
                        alt="Setmio Player"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2 border-b border-white/[0.14] pb-2">
                        <span className="font-display text-xs font-extrabold">
                          <span className="text-white">Setmio </span>
                          <span className="text-[#8B5CF6]">Player</span>
                        </span>
                        <span className="text-[10px] font-semibold text-white/70 dark:text-slate-300">
                          {ex.sampleView}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums font-bold text-[#B7F229]">
                          {playerSec.mockup.levelLabel}
                        </span>
                      </div>

                      {/* Tarjeta interior adaptable al tema claro/oscuro sin destello */}
                      <div className="p-3 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_15%,#0B1A2D)] border border-transparent dark:border-white/[0.22] text-[#0B1A2D] dark:text-white space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#8B5CF6] dark:text-white">
                            {playerSec.mockup.nextMatchLabel}
                          </span>
                          <span className="font-mono font-semibold text-[#64748B] dark:text-slate-300">{ex.court2Label}</span>
                        </div>
                        <div className="text-sm font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                          {playerSec.mockup.nextMatchDate}
                        </div>
                        <div className="w-full py-2 px-3 rounded-lg bg-[#8B5CF6] text-white text-[11px] font-bold flex items-center justify-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          <span>{playerSec.mockup.confirmLabel}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="px-3 py-2 rounded-xl bg-white/[0.08] dark:bg-[color-mix(in_srgb,#FFFFFF_15%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] flex items-center justify-between gap-1">
                          <span className="text-[10px] text-white/80 dark:text-slate-200">
                            {playerSec.mockup.winRateLabel}
                          </span>
                          <span className="text-xs font-extrabold font-mono tabular-nums text-white">
                            {playerSec.mockup.winRateValue}
                          </span>
                        </div>
                        <div className="px-3 py-2 rounded-xl bg-white/[0.08] dark:bg-[color-mix(in_srgb,#FFFFFF_15%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] flex items-center justify-between gap-1">
                          <span className="text-[10px] text-white/80 dark:text-slate-200">
                            {playerSec.mockup.streakLabel}
                          </span>
                          <span className="text-xs font-extrabold font-mono tabular-nums text-[#B7F229]">
                            {playerSec.mockup.streakValue}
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
              <StaggeredPlayerList points={playerSec.points} />

              <div className="flex justify-stretch sm:justify-start">
                <a
                  href="/para-jugadores"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/para-jugadores', 'players_app');
                  }}
                  className={`${INICIO_BTN_SECONDARY_ADAPTIVE} group`}
                >
                  <span>{playerSec.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                </a>
              </div>
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 6B. BLOG — Artículos reales desplazables en carrusel con peek, snap, contador y botón secundario píldora */}
      <section
        id="inicio-blog"
        className="scroll-mt-24 py-16 sm:py-24 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.12]"
      >
        <CorporateContainer>
          <RevealBlock>
            <CorporateBlogCarousel
              articles={CORPORATE_BLOG_POSTS}
              eyebrow={blogCopy.breadcrumbCurrent}
              title={blogCopy.listTitle}
              subtitle={blogCopy.listSubtitle}
              onSelectArticle={(article) =>
                navigate(
                  article.slug ? `/blog/${article.slug}` : `/blog?id=${article.id}`,
                  'blog'
                )
              }
              onViewAll={() => navigate('/blog', 'blog')}
              language={language}
              reducedMotion={reducedMotion}
            />
          </RevealBlock>
        </CorporateContainer>
      </section>

      {/* 7. CTA FINAL + BANDA COMPACTA DE CONTACTO (móvil <=768 px todo centrado; escritorio >=769 px dos columnas / una fila) */}
      <section
        id="cta-final"
        className="scroll-mt-24 pt-16 sm:pt-20 pb-16 sm:pb-20 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)]"
      >
        <CorporateContainer className="space-y-5">
          <RevealBlock>
            <div className="rounded-3xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] border border-[#0B1A2D] dark:border-white/[0.22] dark:shadow-[0_20px_50px_rgba(3,9,20,0.56)] pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-12 lg:pb-14 px-7 sm:px-12 lg:px-14 text-white">
              <div className="flex flex-col min-[769px]:flex-row min-[769px]:items-center justify-between gap-8">
                <div className="flex flex-col items-center text-center min-[769px]:items-start min-[769px]:text-start space-y-3.5 w-full min-[769px]:w-[62%] min-[769px]:max-w-2xl">
                  <div className="inline-flex items-center justify-center min-[769px]:justify-start gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B7F229]">
                    <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
                    <span>{ctaSec.eyebrow}</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-white text-balance font-display">
                    {ctaSec.title}
                  </h2>
                  <p className="text-sm sm:text-base text-white/80 dark:text-slate-200 leading-relaxed">
                    {ctaSec.subtitle}
                  </p>
                </div>

                <div className="flex flex-col items-center min-[769px]:items-end justify-center gap-3 w-full max-w-[480px] mx-auto min-[769px]:mx-0 min-[769px]:w-auto min-[769px]:max-w-none shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenRegister}
                    className={`${INICIO_BTN_PRIMARY_BASE} w-full min-[769px]:w-[248px]`}
                  >
                    <span>{ctaSec.primaryLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-transparent hover:bg-white/15 text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 cursor-pointer whitespace-normal text-center leading-snug w-full min-[769px]:w-[248px]"
                  >
                    <span>{ctaSec.secondaryLabel}</span>
                  </button>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={80}>
            <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] px-5 py-5 sm:px-7 sm:py-6 flex flex-col min-[769px]:flex-row items-center justify-between gap-5 text-xs">
              <div className="flex flex-col items-center text-center min-[769px]:items-start min-[769px]:text-start gap-2 w-full min-[769px]:w-auto">
                <div className="flex flex-col min-[769px]:flex-row min-[769px]:flex-wrap items-center min-[769px]:items-baseline gap-x-2.5 gap-y-1">
                  <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {ex.directTitle}
                  </span>
                  <span className="hidden min-[769px]:inline text-[#E5E7EB] dark:text-white/30">·</span>
                  <span className="text-xs text-[#64748B] dark:text-slate-300">
                    {ex.directSla}
                  </span>
                </div>

                <p className="text-xs text-[#64748B] dark:text-slate-200">
                  {ex.directContactHint}
                </p>

                <a
                  href={`mailto:${ctaSec.contactEmail}`}
                  className="inline-flex items-center justify-center min-[769px]:justify-start gap-2 text-xs sm:text-sm font-semibold text-[#0B1A2D] dark:text-white hover:underline dark:hover:text-[#B7F229] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{ctaSec.contactEmail}</span>
                </a>
              </div>

              <div className="w-full max-w-[480px] mx-auto min-[769px]:mx-0 min-[769px]:w-auto min-[769px]:max-w-none shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-center min-[769px]:justify-end gap-2.5">
                <a
                  href="/contacto"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contacto', 'contact');
                  }}
                  className={INICIO_BTN_CONTACT_OUTLINE}
                >
                  <span>{ex.requestAdvice}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </a>
                <a
                  href="/contacto"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contacto', 'contact');
                  }}
                  className="inline-flex w-full min-[769px]:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#E5E7EB] dark:border-white/30 bg-transparent hover:bg-[#F5F7F8] dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-5 py-[14px] transition-colors duration-200 cursor-pointer whitespace-normal text-center leading-snug"
                >
                  <span>{ex.goToContact}</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1A2D]/80 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.18] rounded-2xl p-6 sm:p-8 shadow-2xl dark:shadow-[0_24px_60px_rgba(3,9,20,0.72)] text-[#0B1A2D] dark:text-white max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setRegisterModalOpen(false)}
              className="absolute top-5 end-5 p-2 rounded-lg text-[#64748B] dark:text-slate-200 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
              aria-label={common.cookieBanner.closeModal}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2 mb-6">
              <CorporateEyebrow>{ex.modalEyebrow}</CorporateEyebrow>
              <h3 className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                {ex.modalTitle}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-200">
                {ex.modalSubtitle}
              </p>
            </div>

            <form onSubmit={handleRegisterClubSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#0B1A2D] dark:text-slate-100 mb-1.5 font-semibold">
                  {ex.orgNameLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={ex.orgNamePlaceholder}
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
                  className="w-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] rounded-full px-4 py-2.5 text-[#0B1A2D] dark:text-white dark:placeholder:text-white/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-100 mb-1.5 font-semibold">
                    {ex.subdomainLabel}
                  </label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      required
                      placeholder={ex.subdomainPlaceholder}
                      value={clubSlug}
                      onChange={(e) => setClubSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                      className="w-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] rounded-s-full px-4 py-2.5 text-[#0B1A2D] dark:text-white dark:placeholder:text-white/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    />
                    <span className="bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-s-0 border-[#E5E7EB] dark:border-white/[0.24] rounded-e-full px-3 py-2.5 text-[11px] text-[#64748B] dark:text-slate-200">
                      .setmio.app
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-100 mb-1.5 font-semibold">
                    {ex.courtsCountLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={clubCourts}
                    onChange={(e) => setClubCourts(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] rounded-full px-4 py-2.5 text-[#0B1A2D] dark:text-white tabular-nums dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#0B1A2D] dark:text-slate-100 mb-1.5 font-semibold">
                  {ex.cityLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={ex.cityPlaceholder}
                  value={clubCity}
                  onChange={(e) => setClubCity(e.target.value)}
                  className="w-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] rounded-full px-4 py-2.5 text-[#0B1A2D] dark:text-white dark:placeholder:text-white/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-100 mb-1.5 font-semibold">
                    {ex.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={ex.emailPlaceholder}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] rounded-full px-4 py-2.5 text-[#0B1A2D] dark:text-white dark:placeholder:text-white/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>

                <div>
                  <label className="block text-[#0B1A2D] dark:text-slate-100 mb-1.5 font-semibold">
                    {ex.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={ex.phonePlaceholder}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] rounded-full px-4 py-2.5 text-[#0B1A2D] dark:text-white dark:placeholder:text-white/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" className={`${INICIO_BTN_PRIMARY} sm:!w-full`}>
                  <span>{common.nav.register}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
