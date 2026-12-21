import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PublicPage, useApp } from '../../context/AppContext';
import {
  MessageCircle,
  X,
  Minimize2,
  Maximize2,
  Send,
  Sparkles,
  Move,
  CalendarCheck,
  GraduationCap,
  MapPin,
  Globe,
  Instagram,
  Facebook,
  ShieldCheck,
  Cpu,
  Tag,
  ArrowRight,
  Link2,
  BarChart3,
  UserPlus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getCorporateCommon } from '../../locales/corporate';
import { navigateCorporateRoute } from '../public/corporate/CorporatePrimitives';
import { getClubThemeCssVars } from '../../lib/clubTheme';
import { PUBLIC_LANG_CHANGE_EVENT } from '../../context/PublicLanguageContext';
import {
  normalizePublicLanguage,
  PUBLIC_LANG_STORAGE_KEY,
  type PublicLanguageCode,
} from '../../lib/publicEsAr';

type CorporatePromptHint =
  | 'pricing'
  | 'pro'
  | 'domotica'
  | 'demo'
  | 'player'
  | 'player_pricing'
  | 'player_club'
  | 'player_stats'
  | 'player_signup';

type CorporateTopic = 'initial' | CorporatePromptHint | 'default';

export const DraggableAIAgent: React.FC = () => {
  const {
    currentTenant,
    aiMessages,
    sendAIMessage,
    isAiThinking,
    currentView,
    isCorporateLanding,
    language: appLanguage,
    setPublicPage,
  } = useApp();

  const isPublicCorporate = isCorporateLanding && currentView === 'public';
  const isWhiteLabelPublic = !isPublicCorporate && currentView === 'public';
  const [publicLang, setPublicLang] = useState<PublicLanguageCode>(() => {
    if (typeof window === 'undefined') return appLanguage;
    try {
      const fromUrl = normalizePublicLanguage(new URLSearchParams(window.location.search).get('lang'));
      if (fromUrl) return fromUrl;
      const saved = normalizePublicLanguage(localStorage.getItem(PUBLIC_LANG_STORAGE_KEY));
      if (saved) return saved;
    } catch {
      // Ignore storage/URL errors
    }
    return appLanguage;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleCustom = (ev: Event) => {
      const detail = (ev as CustomEvent<PublicLanguageCode>).detail;
      const normalized = normalizePublicLanguage(detail);
      if (normalized) setPublicLang(normalized);
    };
    const handlePop = () => {
      const fromUrl = normalizePublicLanguage(new URLSearchParams(window.location.search).get('lang'));
      if (fromUrl) setPublicLang(fromUrl);
    };
    window.addEventListener(PUBLIC_LANG_CHANGE_EVENT, handleCustom);
    window.addEventListener('popstate', handlePop);
    return () => {
      window.removeEventListener(PUBLIC_LANG_CHANGE_EVENT, handleCustom);
      window.removeEventListener('popstate', handlePop);
    };
  }, []);

  const language: PublicLanguageCode = isPublicCorporate ? publicLang : appLanguage;
  const commonCopy = getCorporateCommon(language);
  const aiModalCopy = commonCopy.aiModal;

  const [isOpen, setIsOpen] = useState(false);
  const [aiContext, setAiContext] = useState<'corporate' | 'player'>('corporate');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isVirtualKeyboardOpen, setIsVirtualKeyboardOpen] = useState(false);
  const [corpTopic, setCorpTopic] = useState<CorporateTopic>('initial');
  const [playerTopic, setPlayerTopic] = useState<CorporateTopic>('initial');
  const [promptOverflow, setPromptOverflow] = useState<{ start: boolean; end: boolean }>({
    start: false,
    end: false,
  });
  const [corpMessages, setCorpMessages] = useState<
    Array<{
      id: string;
      sender: 'user' | 'assistant';
      text: string;
      cta?: { label: string; path: string; page: PublicPage };
    }>
  >(() => [{ id: 'corp-welcome', sender: 'assistant', text: aiModalCopy.welcome }]);
  const [playerMessages, setPlayerMessages] = useState<
    Array<{
      id: string;
      sender: 'user' | 'assistant';
      text: string;
      cta?: { label: string; path: string; page: PublicPage };
    }>
  >(() => [{ id: 'player-welcome', sender: 'assistant', text: aiModalCopy.playerWelcome }]);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 24, y: 88 });
  const [hasCustomPos, setHasCustomPos] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 24,
    posY: 88,
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const corpMessagesScrollRef = useRef<HTMLDivElement>(null);
  const corpInputRef = useRef<HTMLInputElement>(null);
  const promptsScrollRef = useRef<HTMLDivElement>(null);
  const viewportBaselineRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  useEffect(() => {
    setCorpMessages((prev) =>
      prev.length === 0
        ? [{ id: 'corp-welcome', sender: 'assistant', text: aiModalCopy.welcome }]
        : prev.map((m) => (m.id === 'corp-welcome' ? { ...m, text: aiModalCopy.welcome } : m))
    );
    setPlayerMessages((prev) =>
      prev.length === 0
        ? [{ id: 'player-welcome', sender: 'assistant', text: aiModalCopy.playerWelcome }]
        : prev.map((m) =>
            m.id === 'player-welcome' ? { ...m, text: aiModalCopy.playerWelcome } : m
          )
    );
  }, [language, aiModalCopy.welcome, aiModalCopy.playerWelcome]);

  const widgetMode = currentTenant.settings.chatWidgetMode || 'both';

  // Restore position from sessionStorage if exists
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('setmio_ai_agent_pos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          setPosition(parsed);
          setHasCustomPos(true);
          dragRef.current.posX = parsed.x;
          dragRef.current.posY = parsed.y;
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  // Listen for top-bar AI toggle or contextual open events on public corporate pages
  useEffect(() => {
    const handleToggleCorporateAi = () => {
      setIsOpen((prev) => {
        if (!prev) {
          setAiContext('corporate');
          setIsInputFocused(false);
          setIsVirtualKeyboardOpen(false);
        }
        return !prev;
      });
    };
    const handleOpenCorporateAi = (event: Event) => {
      const detail = (event as CustomEvent<{ context?: 'corporate' | 'player' }>).detail;
      const targetContext = detail?.context === 'player' ? 'player' : 'corporate';
      setAiContext(targetContext);
      setIsInputFocused(false);
      setIsVirtualKeyboardOpen(false);
      setIsOpen(true);
    };
    window.addEventListener('setmio:toggle-corporate-ai', handleToggleCorporateAi);
    window.addEventListener('setmio:open-corporate-ai', handleOpenCorporateAi);
    return () => {
      window.removeEventListener('setmio:toggle-corporate-ai', handleToggleCorporateAi);
      window.removeEventListener('setmio:open-corporate-ai', handleOpenCorporateAi);
    };
  }, []);

  // Detect soft keyboard open/close on mobile while corporate agent dialog is open
  useEffect(() => {
    if (!isOpen || !isPublicCorporate || typeof window === 'undefined') return;
    const vv = window.visualViewport;
    if (!vv) return;

    viewportBaselineRef.current = Math.max(window.innerHeight, vv.height);

    const handleViewportChange = () => {
      if (vv.height > viewportBaselineRef.current) {
        viewportBaselineRef.current = vv.height;
      }
      const isMobile = window.innerWidth < 768;
      const keyboardVisible = isMobile && viewportBaselineRef.current - vv.height > 120;
      setIsVirtualKeyboardOpen(keyboardVisible);
    };

    vv.addEventListener('resize', handleViewportChange);
    return () => {
      vv.removeEventListener('resize', handleViewportChange);
      setIsVirtualKeyboardOpen(false);
    };
  }, [isOpen, isPublicCorporate]);

  // Auto scroll internal chat container & lock background scroll only while fullscreen/modal is open
  useEffect(() => {
    if (isOpen) {
      if (isPublicCorporate) {
        if (corpMessagesScrollRef.current) {
          corpMessagesScrollRef.current.scrollTop = corpMessagesScrollRef.current.scrollHeight;
        }
      } else {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      if (isMobile || isPublicCorporate) {
        document.body.style.overflow = 'hidden';
      }
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [aiMessages, corpMessages, playerMessages, aiContext, isOpen, isPublicCorporate]);

  // Close corporate modal on Escape
  useEffect(() => {
    if (!isOpen || !isPublicCorporate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setIsFullscreen(false);
        setIsInputFocused(false);
        setIsVirtualKeyboardOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isPublicCorporate]);

  const updatePromptOverflow = useCallback(() => {
    const el = promptsScrollRef.current;
    if (!el) {
      setPromptOverflow({ start: false, end: false });
      return;
    }
    const containerRect = el.getBoundingClientRect();
    const children = Array.from(el.children) as HTMLElement[];
    if (children.length === 0 || containerRect.width === 0) {
      setPromptOverflow({ start: false, end: false });
      return;
    }
    const isRtl =
      typeof document !== 'undefined' &&
      (document.documentElement.dir === 'rtl' || language === 'ar');
    const firstRect = children[0].getBoundingClientRect();
    const lastRect = children[children.length - 1].getBoundingClientRect();
    const start = isRtl
      ? firstRect.right > containerRect.right + 2
      : firstRect.left < containerRect.left - 2;
    const end = isRtl
      ? lastRect.left < containerRect.left - 2
      : lastRect.right > containerRect.right + 2;
    setPromptOverflow((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end }
    );
  }, [language]);

  // In admin view or whatsapp-only mode, the floating AI agent is not rendered
  // (In admin view, the AI agent is integrated directly in AdminHeader as a bottom sheet drawer)
  if (widgetMode === 'whatsapp' || currentView === 'admin') {
    return null;
  }

  // Precomputed WhatsApp URL for diverting conversations
  const cleanPhone = (currentTenant.whatsappNumber || currentTenant.contactPhone || '')
    .replace(/[^\d+]/g, '')
    .replace('+', '');

  const greeting = encodeURIComponent(
    currentTenant.settings.whatsappGreetingMessage ||
      `¡Hola! Escribo desde la web de ${currentTenant.name}. Quisiera hablar con recepción tras consultar el asistente virtual.`
  );

  const whatsappDivertUrl = `https://wa.me/${cleanPhone}?text=${greeting}`;

  const effectivePos =
    isWhiteLabelPublic && !hasCustomPos ? { x: 16, y: 16 } : position;

  // Touch and Mouse Drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag from the drag handle or minimized button
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: effectivePos.x,
      posY: effectivePos.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const deltaX = dragRef.current.startX - e.clientX;
    const deltaY = dragRef.current.startY - e.clientY;

    const newX = Math.max(12, Math.min(window.innerWidth - 70, dragRef.current.posX + deltaX));
    const newY = Math.max(12, Math.min(window.innerHeight - 70, dragRef.current.posY + deltaY));

    setHasCustomPos(true);
    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);

    const moved =
      Math.abs(e.clientX - dragRef.current.startX) > 3 ||
      Math.abs(e.clientY - dragRef.current.startY) > 3;
    if (moved) {
      sessionStorage.setItem('setmio_ai_agent_pos', JSON.stringify(effectivePos));
    }
  };

  const resolveCorporateReply = (
    text: string,
    hint?: CorporatePromptHint
  ): {
    reply: string;
    topic: CorporateTopic;
    cta?: { label: string; path: string; page: PublicPage };
  } => {
    const lower = text.toLowerCase();

    if (
      hint === 'player_signup' ||
      /crear.*player|crear cuenta|conta player|create player|account/i.test(lower)
    ) {
      return {
        reply: aiModalCopy.playerSignupResponse,
        topic: 'player_signup',
        cta: {
          label: aiModalCopy.playerSignupCtaLabel,
          path: '/registro/paso-1?track=player',
          page: 'register_step_1',
        },
      };
    }
    if (
      hint === 'player_pricing' ||
      /precio.*player|prezo.*player|preu.*player|preço.*player|prezzi.*player|player.*price|tarif.*player|سعر player/i.test(
        lower
      )
    ) {
      return {
        reply: aiModalCopy.playerPricingResponse,
        topic: 'player_pricing',
        cta: {
          label: aiModalCopy.playerPricingCtaLabel,
          path: '/precios?producto=player',
          page: 'pricing',
        },
      };
    }
    if (
      hint === 'player_club' ||
      /vincular|pin|monedero|bono|associar|associer|verknüpf|collega|lotu|ربط/i.test(lower)
    ) {
      return {
        reply: aiModalCopy.playerClubResponse,
        topic: 'player_club',
        cta: {
          label: aiModalCopy.playerSignupCtaLabel,
          path: '/registro/paso-1?track=player',
          page: 'register_step_1',
        },
      };
    }
    if (
      hint === 'player_stats' ||
      /estad|estat|stat|nivel|level|pareja|dupla|rival|golpe|coach|entren|إحصائ/i.test(lower)
    ) {
      return {
        reply: aiModalCopy.playerStatsResponse,
        topic: 'player_stats',
        cta: {
          label: aiModalCopy.playerSignupCtaLabel,
          path: '/registro/paso-1?track=player',
          page: 'register_step_1',
        },
      };
    }
    if (aiContext === 'player') {
      if (/precio|prezo|preu|preço|prezzo|price|preis|tarif|gratis|plus|premium|سعر/.test(lower)) {
        return {
          reply: aiModalCopy.playerPricingResponse,
          topic: 'player_pricing',
          cta: {
            label: aiModalCopy.playerPricingCtaLabel,
            path: '/precios?producto=player',
            page: 'pricing',
          },
        };
      }
      if (/crear|cuenta|conta|regist|alta|sign|inscri|erstell|sortu|إنشاء/.test(lower)) {
        return {
          reply: aiModalCopy.playerSignupResponse,
          topic: 'player_signup',
          cta: {
            label: aiModalCopy.playerSignupCtaLabel,
            path: '/registro/paso-1?track=player',
            page: 'register_step_1',
          },
        };
      }
      return {
        reply: aiModalCopy.playerDefaultResponse,
        topic: 'default',
      };
    }

    if (
      hint === 'demo' ||
      /demo|solicitar|pedir|agendar|prueba|démo|demander|anfragen|richiedi|eskatu|تجريبي/.test(lower)
    ) {
      return {
        reply: aiModalCopy.demoResponse,
        topic: 'demo',
        cta: { label: aiModalCopy.demoCtaLabel, path: '/demo', page: 'demo' },
      };
    }
    if (
      hint === 'pricing' ||
      /precio|prezo|preu|preço|prezzo|price|preis|tarif|plan|esencial|pro 360|سعر|أسعار|باقة/.test(
        lower
      )
    ) {
      return {
        reply: aiModalCopy.pricingResponse,
        topic: 'pricing',
        cta: { label: commonCopy.nav.pricing, path: '/precios', page: 'pricing' },
      };
    }
    if (
      hint === 'domotica' ||
      /domot|domòt|led|luz|luce|luzes|llums|licht|smart|iot|acceso|acces|ضوء|أقفال|أتمتة/.test(
        lower
      )
    ) {
      return {
        reply: aiModalCopy.domoticaResponse,
        topic: 'domotica',
        cta: { label: commonCopy.nav.domotica, path: '/domotica', page: 'modules' },
      };
    }
    if (
      hint === 'player' ||
      /player|jugador|xogador|jogador|joueur|spieler|giocatore|jokalari|لاعب/.test(lower)
    ) {
      return {
        reply: aiModalCopy.playerResponse,
        topic: 'player',
        cta: { label: commonCopy.nav.setmioPlayerTitle, path: '/para-jugadores', page: 'players_app' },
      };
    }
    if (
      hint === 'pro' ||
      /pro|marca|white|club|escuela|escola|academia|نادي|أندية/.test(lower)
    ) {
      return {
        reply: aiModalCopy.proResponse,
        topic: 'pro',
        cta: { label: commonCopy.nav.modules, path: '/funcionalidades', page: 'features' },
      };
    }

    return {
      reply: aiModalCopy.defaultResponse,
      topic: 'default',
    };
  };

  const sendCorporateAiMessage = (text: string, hint?: CorporatePromptHint) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = Date.now();
    const { reply, topic, cta } = resolveCorporateReply(trimmed, hint);

    if (aiContext === 'player') {
      setPlayerTopic(topic);
      setPlayerMessages((prev) => [
        ...prev,
        { id: `pu-${now}`, sender: 'user', text: trimmed },
        { id: `pa-${now + 1}`, sender: 'assistant', text: reply, cta },
      ]);
    } else {
      setCorpTopic(topic);
      setCorpMessages((prev) => [
        ...prev,
        { id: `u-${now}`, sender: 'user', text: trimmed },
        { id: `a-${now + 1}`, sender: 'assistant', text: reply, cta },
      ]);
    }

    if (promptsScrollRef.current) {
      promptsScrollRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    if (isPublicCorporate) {
      sendCorporateAiMessage(inputText);
      setIsInputFocused(false);
      setIsVirtualKeyboardOpen(false);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        corpInputRef.current?.blur();
      }
    } else {
      sendAIMessage(inputText);
    }
    setInputText('');
  };

  // Determine Agent Mode Title
  const getAgentHeader = () => {
    if (isPublicCorporate) {
      return {
        title: aiModalCopy.title,
        badge: aiContext === 'player' ? 'Setmio Player' : 'Setmio Pro & Player',
        subtitle: aiContext === 'player' ? 'Setmio Player' : aiModalCopy.subtitle,
      };
    }
    if (currentView === 'player') {
      return {
        title: `Coach Personal IA`,
        badge: 'Área Jugador',
        subtitle: 'Táctica, nivel y preparación de partidos',
      };
    }
    return {
      title: `Asistente ${currentTenant.shortName}`,
      badge: 'Atención al Cliente',
      subtitle: 'Disponibilidad, escuela, reservas y tarifas',
    };
  };

  const headerInfo = getAgentHeader();
  const activePublicMessages = aiContext === 'player' ? playerMessages : corpMessages;
  const activeTopic = aiContext === 'player' ? playerTopic : corpTopic;
  const showQuickPrompts =
    inputText.length === 0 && !isInputFocused && !isVirtualKeyboardOpen;

  const getContextualPrompts = (): Array<{
    label: string;
    hint: CorporatePromptHint;
    Icon: React.ComponentType<{ className?: string }>;
  }> => {
    const corpAll = {
      pricing: { label: aiModalCopy.prompts[0], hint: 'pricing' as const, Icon: Tag },
      pro: { label: aiModalCopy.prompts[1], hint: 'pro' as const, Icon: ShieldCheck },
      domotica: { label: aiModalCopy.prompts[2], hint: 'domotica' as const, Icon: Cpu },
      demo: { label: aiModalCopy.prompts[3], hint: 'demo' as const, Icon: CalendarCheck },
      player: { label: commonCopy.nav.setmioPlayerTitle, hint: 'player' as const, Icon: UserPlus },
    };
    const playerAll = {
      player_pricing: { label: aiModalCopy.playerPrompts[0], hint: 'player_pricing' as const, Icon: Tag },
      player_club: { label: aiModalCopy.playerPrompts[1], hint: 'player_club' as const, Icon: Link2 },
      player_stats: { label: aiModalCopy.playerPrompts[2], hint: 'player_stats' as const, Icon: BarChart3 },
      player_signup: { label: aiModalCopy.playerPrompts[3], hint: 'player_signup' as const, Icon: UserPlus },
    };

    if (aiContext === 'player') {
      switch (activeTopic) {
        case 'player_pricing':
          return [playerAll.player_club, playerAll.player_stats, playerAll.player_signup];
        case 'player_club':
          return [playerAll.player_stats, playerAll.player_pricing, playerAll.player_signup];
        case 'player_stats':
          return [playerAll.player_club, playerAll.player_pricing, playerAll.player_signup];
        case 'player_signup':
          return [playerAll.player_pricing, playerAll.player_club, playerAll.player_stats];
        default:
          return [
            playerAll.player_pricing,
            playerAll.player_club,
            playerAll.player_stats,
            playerAll.player_signup,
          ];
      }
    }

    switch (activeTopic) {
      case 'pricing':
        return [corpAll.pro, corpAll.domotica, corpAll.player, corpAll.demo];
      case 'pro':
        return [corpAll.domotica, corpAll.pricing, corpAll.player, corpAll.demo];
      case 'domotica':
        return [corpAll.pricing, corpAll.pro, corpAll.player, corpAll.demo];
      case 'demo':
        return [corpAll.pricing, corpAll.pro, corpAll.domotica, corpAll.player];
      case 'player':
        return [playerAll.player_pricing, playerAll.player_club, playerAll.player_stats, corpAll.demo];
      case 'player_pricing':
        return [playerAll.player_club, playerAll.player_stats, playerAll.player_signup, corpAll.pricing];
      case 'player_club':
        return [playerAll.player_stats, playerAll.player_pricing, playerAll.player_signup, corpAll.demo];
      case 'player_stats':
        return [playerAll.player_club, playerAll.player_pricing, playerAll.player_signup, corpAll.demo];
      case 'player_signup':
        return [playerAll.player_pricing, playerAll.player_club, corpAll.pricing, corpAll.demo];
      default:
        return [corpAll.pricing, corpAll.pro, corpAll.domotica, corpAll.demo];
    }
  };

  const contextualPrompts = getContextualPrompts();

  useEffect(() => {
    if (!isOpen || !isPublicCorporate || !showQuickPrompts) return;
    const rafId = window.requestAnimationFrame(updatePromptOverflow);
    const el = promptsScrollRef.current;
    let observer: ResizeObserver | undefined;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updatePromptOverflow);
      observer.observe(el);
    }
    window.addEventListener('resize', updatePromptOverflow);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updatePromptOverflow);
    };
  }, [
    isOpen,
    isPublicCorporate,
    showQuickPrompts,
    aiContext,
    activeTopic,
    isFullscreen,
    language,
    updatePromptOverflow,
  ]);

  const isRtl =
    typeof document !== 'undefined' &&
    (document.documentElement.dir === 'rtl' || language === 'ar');
  const fadeLeftEdge = isRtl ? promptOverflow.end : promptOverflow.start;
  const fadeRightEdge = isRtl ? promptOverflow.start : promptOverflow.end;
  const promptsMaskImage =
    fadeLeftEdge && fadeRightEdge
      ? 'linear-gradient(to right, transparent 0px, black 28px, black calc(100% - 44px), transparent 100%)'
      : fadeRightEdge
      ? 'linear-gradient(to right, black 0px, black calc(100% - 44px), transparent 100%)'
      : fadeLeftEdge
      ? 'linear-gradient(to right, transparent 0px, black 28px, black 100%)'
      : undefined;

  const scrollPromptsBy = (direction: 'start' | 'end') => {
    const el = promptsScrollRef.current;
    if (!el) return;
    const step = Math.max(140, Math.round(el.clientWidth * 0.65));
    const delta =
      direction === 'end' ? (isRtl ? -step : step) : isRtl ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <>
      {!isOpen ? (
        isPublicCorporate ? null : (
          // Minimized floating bubble (non-corporate / client white-label & player views)
          <div
            style={{
              ...getClubThemeCssVars(currentTenant.branding),
              position: 'fixed',
              right: `${effectivePos.x}px`,
              bottom: `calc(${effectivePos.y}px + env(safe-area-inset-bottom, 0px))`,
              zIndex: 40,
            }}
            className="touch-none select-none transition-shadow"
          >
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onClick={() => {
              if (!isDragging) setIsOpen(true);
            }}
            className={`group relative flex items-center cursor-grab active:cursor-grabbing rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-white shadow-[0_12px_28px_rgba(11,26,45,0.38)] hover:scale-[1.03] transition-all touch-none ${
              isWhiteLabelPublic
                ? 'w-11 h-11 p-0 justify-center sm:w-auto sm:h-auto sm:gap-2 sm:px-4 sm:py-2.5'
                : 'gap-2 p-3 sm:px-4'
            }`}
            title="Arrastra para mover o haz clic para abrir el asistente"
            aria-label="Abrir asistente del club"
          >
            <Sparkles
              className="w-5 h-5 shrink-0 text-[var(--club-emphasis-dark)]"
            />
            <span className="hidden sm:inline text-xs font-bold tracking-tight pr-0.5">
              Asistente {currentTenant.shortName}
            </span>
            <div className={`${isWhiteLabelPublic ? 'hidden sm:block' : ''} opacity-40 group-hover:opacity-100 transition-opacity`}>
              <Move className="w-3.5 h-3.5 text-slate-300" />
            </div>
          </div>
        </div>
        )
      ) : isPublicCorporate ? (
        // Public Corporate AI Modal: follows site light/dark theme automatically (official 6 colors only, no own switch)
        <div
          role="dialog"
          aria-modal="true"
          aria-label={aiModalCopy.title}
          onClick={() => {
            setIsOpen(false);
            setIsFullscreen(false);
          }}
          className="fixed inset-0 z-[80] flex items-stretch sm:items-center justify-center sm:bg-[#0B1A2D]/70 sm:backdrop-blur-xs sm:p-6 animate-backdrop-enter motion-reduce:animate-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={
              isFullscreen
                ? 'w-full h-[100dvh] sm:h-[calc(100dvh-3rem)] sm:max-w-[960px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_5%,#0B1A2D)] sm:border sm:border-[#E5E7EB] sm:dark:border-white/[0.20] sm:rounded-3xl shadow-[0_24px_64px_rgba(11,26,45,0.28)] dark:shadow-[0_24px_64px_rgba(3,9,20,0.72)] flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] animate-dialog-enter motion-reduce:animate-none'
                : 'w-full h-[100dvh] sm:h-auto sm:max-h-[82vh] sm:min-h-[540px] sm:w-[520px] sm:max-w-[calc(100vw-3rem)] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_5%,#0B1A2D)] sm:border sm:border-[#E5E7EB] sm:dark:border-white/[0.20] rounded-none sm:rounded-3xl shadow-[0_24px_64px_rgba(11,26,45,0.28)] dark:shadow-[0_24px_64px_rgba(3,9,20,0.72)] flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] animate-dialog-enter motion-reduce:animate-none'
            }
          >
            {/* Cabecera agente con icono violeta destellos + Asistente IA + Setmio + Estado En línea lima */}
            <div className="px-5 py-3.5 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_9%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.15] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="text-sm font-bold text-[#0B1A2D] dark:text-white tracking-tight leading-tight">
                      {headerInfo.title}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300 truncate">
                      · {headerInfo.subtitle}
                    </span>
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B1A2D]/85 dark:text-[#B7F229] leading-tight">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full bg-[#B7F229] ring-1 ring-[#0B1A2D]/25 dark:ring-0 shrink-0"
                    />
                    <span className="truncate">{aiModalCopy.statusLabel}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="hidden sm:flex w-9 h-9 rounded-full text-[#64748B] dark:text-slate-200 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#E5E7EB]/70 dark:hover:bg-white/[0.10] items-center justify-center transition cursor-pointer"
                  aria-label={isFullscreen ? aiModalCopy.closeAria : aiModalCopy.title}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsFullscreen(false);
                    setIsInputFocused(false);
                    setIsVirtualKeyboardOpen(false);
                  }}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full text-[#0B1A2D] dark:text-white bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] hover:bg-[#E5E7EB]/70 dark:hover:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] flex items-center justify-center transition cursor-pointer"
                  title={aiModalCopy.closeAria}
                  aria-label={aiModalCopy.closeAria}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Fila única de canales sin salto ni texto introductorio: Web · WhatsApp · Instagram · Facebook */}
            <div className="px-4 sm:px-5 py-2 bg-[#F5F7F8]/60 dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.14] flex flex-nowrap items-center justify-between sm:justify-start gap-2 sm:gap-3 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden whitespace-nowrap text-[11px] text-[#64748B] dark:text-slate-200 shrink-0">
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85 shrink-0 whitespace-nowrap">
                <Globe className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Web</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-[#64748B]/55 dark:text-white/35">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85 shrink-0 whitespace-nowrap">
                <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-[#64748B]/55 dark:text-white/35">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85 shrink-0 whitespace-nowrap">
                <Instagram className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Instagram</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-[#64748B]/55 dark:text-white/35">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85 shrink-0 whitespace-nowrap">
                <Facebook className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Facebook</span>
              </span>
            </div>

            {/* Área de mensajes adaptada a tema claro/oscuro */}
            <div
              ref={corpMessagesScrollRef}
              className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3 text-[13px] tabular-nums bg-white dark:bg-[#0B1A2D]"
            >
              {activePublicMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#B7F229] text-[#0B1A2D] font-medium px-4 py-2.5 rounded-br-sm shadow-xs'
                        : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/[0.18] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] px-4 py-3 rounded-bl-sm space-y-2.5'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.cta && (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            setIsFullscreen(false);
                            navigateCorporateRoute(msg.cta!.path, msg.cta!.page, setPublicPage);
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] text-xs font-bold transition cursor-pointer"
                        >
                          <span>{msg.cta.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Opciones rápidas horizontales siempre visibles sobre input (sin X, contextual tras respuesta, fade + indicador de desborde) */}
            {showQuickPrompts && (
              <div className="relative bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border-t border-[#E5E7EB] dark:border-white/[0.15] pt-2.5 pb-1.5 shrink-0">
                <div
                  ref={promptsScrollRef}
                  onScroll={updatePromptOverflow}
                  style={
                    promptsMaskImage
                      ? {
                          maskImage: promptsMaskImage,
                          WebkitMaskImage: promptsMaskImage,
                        }
                      : undefined
                  }
                  className={`flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-0.5 ${
                    promptOverflow.start ? 'ps-10' : 'ps-4'
                  } ${promptOverflow.end ? 'pe-11' : 'pe-4'}`}
                >
                  {contextualPrompts.map(({ label, hint, Icon }) => (
                    <button
                      key={`${activeTopic}-${hint}`}
                      type="button"
                      onClick={() => sendCorporateAiMessage(label, hint)}
                      className="shrink-0 whitespace-nowrap min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] hover:border-[#8B5CF6] dark:hover:border-[#B7F229] hover:bg-[#8B5CF6]/10 dark:hover:bg-[#B7F229]/18 text-[11px] font-semibold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#B7F229] shrink-0" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                {promptOverflow.start && (
                  <button
                    type="button"
                    onClick={() => scrollPromptsBy('start')}
                    aria-label="Desplazar sugerencias hacia atrás"
                    className="absolute start-1.5 top-[calc(50%+2px)] -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/95 dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] text-[#0B1A2D] dark:text-white shadow-xs flex items-center justify-center hover:border-[#8B5CF6] dark:hover:border-[#B7F229] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                )}

                {promptOverflow.end && (
                  <button
                    type="button"
                    onClick={() => scrollPromptsBy('end')}
                    aria-label="Ver más sugerencias"
                    className="absolute end-1.5 top-[calc(50%+2px)] -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/95 dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] text-[#0B1A2D] dark:text-white shadow-xs flex items-center justify-center hover:border-[#8B5CF6] dark:hover:border-[#B7F229] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                )}
              </div>
            )}

            {/* Formulario inferior con input, enviar lima y microcopy de privacidad debajo */}
            <form
              onSubmit={handleSubmit}
              className={`px-4 pb-3.5 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] shrink-0 ${
                showQuickPrompts ? 'pt-1.5' : 'pt-3 border-t border-[#E5E7EB] dark:border-white/[0.15]'
              }`}
            >
              <div className="flex items-center gap-2 rounded-full bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] hover:dark:border-white/[0.36] focus-within:border-[#8B5CF6] dark:focus-within:border-[#B7F229] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] ps-4 pe-1.5 py-1.5 transition-colors">
                <input
                  ref={corpInputRef}
                  type="text"
                  value={inputText}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={aiModalCopy.placeholder}
                  className="flex-1 min-w-0 bg-transparent py-1 text-xs text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-white/60 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 disabled:opacity-45 disabled:hover:bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  title={aiModalCopy.sendAria}
                  aria-label={aiModalCopy.sendAria}
                >
                  <Send className="w-4 h-4 sm:w-3.5 sm:h-3.5 rtl:rotate-180" />
                </button>
              </div>
              <p className="mt-1.5 px-2 text-[10px] leading-snug text-[#64748B] dark:text-slate-300 text-center">
                {aiModalCopy.privacyNote}
              </p>
            </form>
          </div>
        </div>
      ) : (
        // Expanded Chat Window (non-corporate white-label / player views)
        <div
          style={
            isFullscreen || (typeof window !== 'undefined' && window.innerWidth < 640)
              ? getClubThemeCssVars(currentTenant.branding)
              : {
                  ...getClubThemeCssVars(currentTenant.branding),
                  position: 'fixed',
                  right: `${Math.min(position.x, typeof window !== 'undefined' ? window.innerWidth - 400 : 20)}px`,
                  bottom: `${Math.min(position.y, typeof window !== 'undefined' ? window.innerHeight - 540 : 20)}px`,
                  zIndex: 50,
                }
          }
          className={
            isFullscreen
              ? 'fixed inset-2 sm:inset-6 z-[70] bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] rounded-3xl shadow-[0_24px_64px_rgba(3,9,20,0.65)] flex flex-col overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150'
              : 'fixed inset-x-3 bottom-20 top-12 z-50 sm:inset-auto sm:w-[380px] sm:h-[520px] sm:max-h-[82vh] bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] rounded-3xl shadow-[0_24px_64px_rgba(3,9,20,0.65)] flex flex-col overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150'
          }
        >
          {/* Header & Drag Handle */}
          <div
            onPointerDown={isFullscreen || (typeof window !== 'undefined' && window.innerWidth < 640) ? undefined : handlePointerDown}
            onPointerMove={isFullscreen || (typeof window !== 'undefined' && window.innerWidth < 640) ? undefined : handlePointerMove}
            onPointerUp={isFullscreen || (typeof window !== 'undefined' && window.innerWidth < 640) ? undefined : handlePointerUp}
            className={`${
              isFullscreen || (typeof window !== 'undefined' && window.innerWidth < 640)
                ? 'cursor-default'
                : 'cursor-grab active:cursor-grabbing'
            } px-5 pt-4 pb-2.5 flex items-center justify-between gap-2 shrink-0 border-b border-white/10`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[var(--club-emphasis-dark)] shrink-0" />
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-sm font-bold text-white tracking-tight shrink-0">
                  {headerInfo.title}
                </span>
                <span className="text-[11px] font-medium text-slate-300/75 truncate">
                  {currentTenant.shortName}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {widgetMode === 'both' && (
                <a
                  href={whatsappDivertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:border-[var(--club-emphasis-dark)] border border-white/12 text-slate-200 hover:text-white text-[11px] font-medium transition mr-0.5"
                  title="Desviar conversación a WhatsApp oficial"
                >
                  <MessageCircle className="w-3 h-3 text-[var(--club-emphasis-dark)]" />
                  <span>WhatsApp</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="w-9 h-9 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition cursor-pointer"
                title={isFullscreen ? 'Reducir tamaño' : 'Pantalla completa'}
                aria-label={isFullscreen ? 'Reducir tamaño' : 'Pantalla completa'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsFullscreen(false);
                }}
                className="w-9 h-9 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition cursor-pointer"
                title="Cerrar"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3 text-[13px] tabular-nums">
            {aiMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] font-medium px-4 py-2.5 rounded-br-sm shadow-xs'
                      : 'bg-white/[0.06] text-slate-100 border border-white/[0.08] px-4 py-3 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isAiThinking && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-slate-300 text-xs">
                <Sparkles className="w-3.5 h-3.5 text-[var(--club-emphasis-dark)] animate-pulse shrink-0" />
                <span>Analizando datos del club...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Suggestions */}
          <div className="px-4 pt-2 pb-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <button
              type="button"
              onClick={() => sendAIMessage('¿Qué pistas y horarios tenéis libres hoy?')}
              className="whitespace-nowrap min-h-[34px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 hover:border-[var(--club-emphasis-dark)] hover:bg-white/[0.1] text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <CalendarCheck className="w-3 h-3 text-[var(--club-emphasis-dark)] shrink-0" />
              <span>Pistas libres hoy</span>
            </button>
            <button
              type="button"
              onClick={() => sendAIMessage('Información de la escuela y clases')}
              className="whitespace-nowrap min-h-[34px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 hover:border-[var(--club-emphasis-dark)] hover:bg-white/[0.1] text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <GraduationCap className="w-3 h-3 text-[var(--club-emphasis-dark)] shrink-0" />
              <span>Escuela y tarifas</span>
            </button>
            <button
              type="button"
              onClick={() => sendAIMessage(`¿Dónde está ubicado el club en ${currentTenant.city}?`)}
              className="whitespace-nowrap min-h-[34px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 hover:border-[var(--club-emphasis-dark)] hover:bg-white/[0.1] text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-[var(--club-emphasis-dark)] shrink-0" />
              <span>Cómo llegar</span>
            </button>
          </div>

          {/* Message Input Form */}
          <form onSubmit={handleSubmit} className="px-4 pt-2 pb-4 shrink-0">
            <div className="flex items-center gap-2 rounded-full bg-black/25 border border-white/15 focus-within:border-[var(--club-emphasis-dark)] pl-4 pr-1.5 py-1.5 transition-colors">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Pregunta a la IA sobre pistas, escuela..."
                className="flex-1 min-w-0 bg-transparent py-1 text-xs text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isAiThinking}
                className="w-8 h-8 rounded-full bg-[var(--club-accent)] hover:opacity-90 disabled:opacity-35 text-[var(--club-accent-ink)] flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                title="Enviar mensaje"
                aria-label="Enviar mensaje"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
