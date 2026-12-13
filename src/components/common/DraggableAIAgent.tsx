import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import { getCorporateCommon } from '../../locales/corporate';
import { SetmioSymbol } from './SetmioLogo';
import { navigateCorporateRoute } from '../public/corporate/CorporatePrimitives';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

const ENV_AI_BRAND_ICON_URL = String(import.meta.env.VITE_SETMIO_AI_ICON_URL || '').trim();

const isSafeBrandAssetUrl = (url: string): boolean => {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const DraggableAIAgent: React.FC = () => {
  const {
    currentTenant,
    aiMessages,
    sendAIMessage,
    isAiThinking,
    currentView,
    isCorporateLanding,
    language,
    setPublicPage,
  } = useApp();

  const isPublicCorporate = isCorporateLanding && currentView === 'public';
  const aiModalCopy = getCorporateCommon(language).aiModal;

  const [isOpen, setIsOpen] = useState(false);
  const [aiContext, setAiContext] = useState<'corporate' | 'player'>('corporate');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [promptsDismissed, setPromptsDismissed] = useState(false);
  const [aiBrandIconUrl, setAiBrandIconUrl] = useState<string>(() =>
    isSafeBrandAssetUrl(ENV_AI_BRAND_ICON_URL) ? ENV_AI_BRAND_ICON_URL : ''
  );
  const [aiBrandIconFailed, setAiBrandIconFailed] = useState(false);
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
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 24,
    posY: 88,
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const corpMessagesScrollRef = useRef<HTMLDivElement>(null);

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
          dragRef.current.posX = parsed.x;
          dragRef.current.posY = parsed.y;
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  // Load configurable official AI brand icon asset URL from Supabase when available
  useEffect(() => {
    const client = supabase;
    if (!isPublicCorporate || !isSupabaseConfigured || !client) return;
    let active = true;

    const loadOfficialAiIcon = async () => {
      try {
        const { data, error } = await client
          .from('site_content')
          .select('key, value, media_url')
          .eq('page', 'global')
          .eq('section', 'ai_agent');

        if (!active || error || !Array.isArray(data)) return;
        const iconRow = data.find((r) => r.key === 'icon_url');
        const nextUrl = String(iconRow?.media_url || iconRow?.value || '').trim();
        if (isSafeBrandAssetUrl(nextUrl)) {
          setAiBrandIconUrl(nextUrl);
          setAiBrandIconFailed(false);
        }
      } catch {
        // Keep provisional SetmioSymbol fallback
      }
    };

    void loadOfficialAiIcon();
    return () => {
      active = false;
    };
  }, [isPublicCorporate]);

  // Listen for top-bar AI toggle or contextual open events on public corporate pages
  useEffect(() => {
    const handleToggleCorporateAi = () => {
      setIsOpen((prev) => {
        if (!prev) {
          setAiContext('corporate');
        }
        return !prev;
      });
    };
    const handleOpenCorporateAi = (event: Event) => {
      const detail = (event as CustomEvent<{ context?: 'corporate' | 'player' }>).detail;
      const targetContext = detail?.context === 'player' ? 'player' : 'corporate';
      setAiContext(targetContext);
      setPromptsDismissed(false);
      setIsOpen(true);
    };
    window.addEventListener('setmio:toggle-corporate-ai', handleToggleCorporateAi);
    window.addEventListener('setmio:open-corporate-ai', handleOpenCorporateAi);
    return () => {
      window.removeEventListener('setmio:toggle-corporate-ai', handleToggleCorporateAi);
      window.removeEventListener('setmio:open-corporate-ai', handleOpenCorporateAi);
    };
  }, []);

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
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isPublicCorporate]);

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

  // Touch and Mouse Drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag from the drag handle or minimized button
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const deltaX = dragRef.current.startX - e.clientX;
    const deltaY = dragRef.current.startY - e.clientY;

    const newX = Math.max(12, Math.min(window.innerWidth - 70, dragRef.current.posX + deltaX));
    const newY = Math.max(12, Math.min(window.innerHeight - 70, dragRef.current.posY + deltaY));

    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);

    // Save to session storage
    sessionStorage.setItem('setmio_ai_agent_pos', JSON.stringify(position));
  };

  const sendCorporateAiMessage = (
    text: string,
    hint?:
      | 'pricing'
      | 'pro'
      | 'domotica'
      | 'demo'
      | 'player'
      | 'player_pricing'
      | 'player_club'
      | 'player_stats'
      | 'player_signup'
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const now = Date.now();

    if (aiContext === 'player') {
      let reply = aiModalCopy.playerDefaultResponse;
      let cta: { label: string; path: string; page: PublicPage } | undefined;

      if (
        hint === 'player_signup' ||
        /crear|cuenta|conta|account|regist|alta|sign|inscri|erstell|sortu|إنشاء/.test(lower)
      ) {
        reply = aiModalCopy.playerSignupResponse;
        cta = {
          label: aiModalCopy.playerSignupCtaLabel,
          path: '/registro/paso-1?track=player',
          page: 'register_step_1',
        };
      } else if (
        hint === 'player_pricing' ||
        /precio|prezo|preu|preço|prezzo|price|preis|tarif|gratis|plus|premium|coste|cuota|سعر|أسعار/.test(
          lower
        )
      ) {
        reply = aiModalCopy.playerPricingResponse;
        cta = {
          label: aiModalCopy.playerPricingCtaLabel,
          path: '/precios?producto=player',
          page: 'pricing',
        };
      } else if (
        hint === 'player_club' ||
        /club|vincular|pin|monedero|bono|reserva|associar|associer|verknüpf|collega|lotu|نادي|ربط/.test(
          lower
        )
      ) {
        reply = aiModalCopy.playerClubResponse;
        cta = {
          label: aiModalCopy.playerSignupCtaLabel,
          path: '/registro/paso-1?track=player',
          page: 'register_step_1',
        };
      } else if (
        hint === 'player_stats' ||
        /estad|estat|stat|nivel|level|pareja|dupla|rival|golpe|video|ia|coach|entren|إحصائ/.test(
          lower
        )
      ) {
        reply = aiModalCopy.playerStatsResponse;
        cta = {
          label: aiModalCopy.playerSignupCtaLabel,
          path: '/registro/paso-1?track=player',
          page: 'register_step_1',
        };
      }

      setPlayerMessages((prev) => [
        ...prev,
        { id: `pu-${now}`, sender: 'user', text: trimmed },
        { id: `pa-${now + 1}`, sender: 'assistant', text: reply, cta },
      ]);
      return;
    }

    let reply = aiModalCopy.defaultResponse;
    let cta: { label: string; path: string; page: PublicPage } | undefined;

    if (
      hint === 'demo' ||
      /demo|solicitar|pedir|agendar|prueba|démo|demander|anfragen|richiedi|eskatu|تجريبي/.test(lower)
    ) {
      reply = aiModalCopy.demoResponse;
      cta = { label: aiModalCopy.demoCtaLabel, path: '/demo', page: 'demo' };
    } else if (
      hint === 'pricing' ||
      /precio|prezo|preu|preço|prezzo|price|preis|tarif|plan|esencial|pro 360|سعر|أسعار|باقة/.test(
        lower
      )
    ) {
      reply = aiModalCopy.pricingResponse;
    } else if (
      hint === 'domotica' ||
      /domot|domòt|led|pin|luz|luce|luzes|llums|licht|smart|iot|acceso|acces|ضوء|أقفال|أتمتة/.test(
        lower
      )
    ) {
      reply = aiModalCopy.domoticaResponse;
    } else if (
      hint === 'player' ||
      /player|jugador|xogador|jogador|joueur|spieler|giocatore|jokalari|لاعب/.test(lower)
    ) {
      reply = aiModalCopy.playerResponse;
    } else if (
      hint === 'pro' ||
      /pro|marca|white|club|escuela|escola|academia|نادي|أندية/.test(lower)
    ) {
      reply = aiModalCopy.proResponse;
    }

    setCorpMessages((prev) => [
      ...prev,
      { id: `u-${now}`, sender: 'user', text: trimmed },
      { id: `a-${now + 1}`, sender: 'assistant', text: reply, cta },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    if (isPublicCorporate) {
      sendCorporateAiMessage(inputText);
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
  const hasUserSentCorporateMsg = activePublicMessages.some((msg) => msg.sender === 'user');
  const showQuickPrompts = !promptsDismissed && !hasUserSentCorporateMsg;

  return (
    <>
      {!isOpen ? (
        isPublicCorporate ? null : (
          // Minimized floating bubble (non-corporate / client white-label & player views)
          <div
            style={{
              position: 'fixed',
              right: `${position.x}px`,
              bottom: `${position.y}px`,
              zIndex: 50,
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
            style={
              !isPublicCorporate
                ? {
                    backgroundColor: currentTenant.branding?.primaryColor || '#0B1A2D',
                    borderColor: currentTenant.branding?.accentColor || '#B7F229',
                  }
                : undefined
            }
            className="group relative flex items-center gap-2 cursor-grab active:cursor-grabbing p-3 sm:px-4 rounded-full bg-[#0B1A2D] border border-white/15 text-white shadow-[0_14px_36px_rgba(11,26,45,0.45)] hover:scale-[1.03] transition-all touch-none"
            title="Arrastra para mover o haz clic para abrir el asistente"
            aria-label="Abrir asistente del club"
          >
            <Sparkles
              className="w-5 h-5 shrink-0"
              style={{ color: currentTenant.branding?.accentColor || '#B7F229' }}
            />
            <span className="hidden sm:inline text-xs font-bold tracking-tight pr-0.5">
              Asistente {currentTenant.shortName}
            </span>
            <div className="opacity-40 group-hover:opacity-100 transition-opacity">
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
                ? 'w-full h-[100dvh] sm:h-[calc(100dvh-3rem)] sm:max-w-[960px] bg-white dark:bg-[#0B1A2D] sm:border sm:border-[#E5E7EB] sm:dark:border-white/[0.14] sm:rounded-3xl shadow-[0_24px_64px_rgba(11,26,45,0.28)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] animate-dialog-enter motion-reduce:animate-none'
                : 'w-full h-[100dvh] sm:h-auto sm:max-h-[82vh] sm:min-h-[540px] sm:w-[520px] sm:max-w-[calc(100vw-3rem)] bg-white dark:bg-[#0B1A2D] sm:border sm:border-[#E5E7EB] sm:dark:border-white/[0.14] rounded-none sm:rounded-3xl shadow-[0_24px_64px_rgba(11,26,45,0.28)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] animate-dialog-enter motion-reduce:animate-none'
            }
          >
            {/* Cabecera marca + Asistente IA + Setmio + Estado En línea */}
            <div className="px-5 py-3.5 bg-[#F5F7F8] dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-white/[0.12] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.08] border border-[#0B1A2D]/15 dark:border-white/[0.16] flex items-center justify-center shrink-0 overflow-hidden">
                  {aiBrandIconUrl && !aiBrandIconFailed ? (
                    <img
                      src={aiBrandIconUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={() => setAiBrandIconFailed(true)}
                      className="w-5 h-5 object-contain"
                    />
                  ) : (
                    <SetmioSymbol size={20} theme="dark" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="text-sm font-bold text-[#0B1A2D] dark:text-white tracking-tight leading-tight">
                      {headerInfo.title}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-white/70 truncate">
                      · {headerInfo.subtitle}
                    </span>
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] dark:text-white/75 leading-tight">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-[#B7F229] ring-1 ring-[#0B1A2D]/30 dark:ring-0 shrink-0"
                    />
                    <span className="truncate">{aiModalCopy.statusLabel}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="hidden sm:flex w-9 h-9 rounded-full text-[#64748B] dark:text-white/75 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#E5E7EB]/70 dark:hover:bg-white/[0.08] items-center justify-center transition cursor-pointer"
                  aria-label={isFullscreen ? aiModalCopy.closeAria : aiModalCopy.title}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsFullscreen(false);
                  }}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full text-[#0B1A2D] dark:text-white bg-white dark:bg-white/[0.08] hover:bg-[#E5E7EB]/70 dark:hover:bg-white/[0.14] border border-[#E5E7EB] dark:border-white/[0.14] flex items-center justify-center transition cursor-pointer"
                  title={aiModalCopy.closeAria}
                  aria-label={aiModalCopy.closeAria}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Fila discreta omnicanal: Web · WhatsApp · Instagram · Facebook */}
            <div className="px-5 py-2 bg-[#F5F7F8]/60 dark:bg-white/[0.03] border-b border-[#E5E7EB] dark:border-white/[0.10] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#64748B] dark:text-white/70 shrink-0">
              <span className="font-medium shrink-0">{aiModalCopy.omnichannelLabel}:</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85">
                <Globe className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Web</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85">
                <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85">
                <Instagram className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Instagram</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B1A2D]/85 dark:text-white/85">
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
                        : 'bg-[#F5F7F8] dark:bg-white/[0.06] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/[0.12] px-4 py-3 rounded-bl-sm space-y-2.5'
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

            {/* Sugerencias cerrables sobre el input sin tapar la conversación */}
            {showQuickPrompts && (
              <div className="px-4 pt-2.5 pb-1.5 bg-[#F5F7F8] dark:bg-white/[0.04] border-t border-[#E5E7EB] dark:border-white/[0.12] flex items-center gap-2 shrink-0">
                <div className="flex-1 min-w-0 flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-0.5">
                  {aiContext === 'player'
                    ? aiModalCopy.playerPrompts.slice(0, 4).map((promptText, idx) => {
                        const hints: Array<
                          'player_pricing' | 'player_club' | 'player_stats' | 'player_signup'
                        > = ['player_pricing', 'player_club', 'player_stats', 'player_signup'];
                        const Icon =
                          idx === 0
                            ? Tag
                            : idx === 1
                            ? Link2
                            : idx === 2
                            ? BarChart3
                            : UserPlus;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => sendCorporateAiMessage(promptText, hints[idx])}
                            className="shrink-0 whitespace-nowrap min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-white/[0.06] border border-[#E5E7EB] dark:border-white/[0.14] hover:border-[#8B5CF6] dark:hover:border-[#B7F229] hover:bg-[#8B5CF6]/10 dark:hover:bg-[#B7F229]/15 text-[11px] font-semibold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Icon className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#B7F229] shrink-0" />
                            <span>{promptText}</span>
                          </button>
                        );
                      })
                    : aiModalCopy.prompts.slice(0, 4).map((promptText, idx) => {
                        const hints: Array<'pricing' | 'pro' | 'domotica' | 'demo'> = [
                          'pricing',
                          'pro',
                          'domotica',
                          'demo',
                        ];
                        const Icon =
                          idx === 0
                            ? Tag
                            : idx === 1
                            ? ShieldCheck
                            : idx === 2
                            ? Cpu
                            : CalendarCheck;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => sendCorporateAiMessage(promptText, hints[idx])}
                            className="shrink-0 whitespace-nowrap min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-white/[0.06] border border-[#E5E7EB] dark:border-white/[0.14] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] hover:bg-[#B7F229]/15 dark:hover:bg-[#B7F229]/15 text-[11px] font-semibold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Icon className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                            <span>{promptText}</span>
                          </button>
                        );
                      })}
                </div>
                <button
                  type="button"
                  onClick={() => setPromptsDismissed(true)}
                  aria-label={aiModalCopy.dismissPromptsAria}
                  title={aiModalCopy.dismissPromptsAria}
                  className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full bg-white dark:bg-white/[0.08] border border-[#E5E7EB] dark:border-white/[0.14] hover:border-[#0B1A2D]/40 dark:hover:border-white/30 text-[#64748B] dark:text-white/75 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Formulario inferior con input y microcopy de privacidad debajo */}
            <form
              onSubmit={handleSubmit}
              className={`px-4 pb-3.5 bg-[#F5F7F8] dark:bg-white/[0.04] shrink-0 ${
                showQuickPrompts ? 'pt-1.5' : 'pt-3 border-t border-[#E5E7EB] dark:border-white/[0.12]'
              }`}
            >
              <div className="flex items-center gap-2 rounded-full bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-white/[0.16] focus-within:border-[#0B1A2D] dark:focus-within:border-[#B7F229] ps-4 pe-1.5 py-1.5 transition-colors">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={aiModalCopy.placeholder}
                  className="flex-1 min-w-0 bg-transparent py-1 text-xs text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-white/55 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 disabled:opacity-35 disabled:hover:bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  title={aiModalCopy.sendAria}
                  aria-label={aiModalCopy.sendAria}
                >
                  <Send className="w-4 h-4 sm:w-3.5 sm:h-3.5 rtl:rotate-180" />
                </button>
              </div>
              <p className="mt-1.5 px-2 text-[10px] leading-snug text-[#64748B] dark:text-white/65 text-center">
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
              ? undefined
              : {
                  position: 'fixed',
                  right: `${Math.min(position.x, typeof window !== 'undefined' ? window.innerWidth - 400 : 20)}px`,
                  bottom: `${Math.min(position.y, typeof window !== 'undefined' ? window.innerHeight - 540 : 20)}px`,
                  zIndex: 50,
                }
          }
          className={
            isFullscreen
              ? 'fixed inset-2 sm:inset-6 z-[70] bg-[#0B1A2D] border border-white/12 rounded-3xl shadow-[0_24px_64px_rgba(3,9,20,0.65)] flex flex-col overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150'
              : 'fixed inset-x-3 bottom-20 top-12 z-50 sm:inset-auto sm:w-[380px] sm:h-[520px] sm:max-h-[82vh] bg-[#0B1A2D] border border-white/12 rounded-3xl shadow-[0_24px_64px_rgba(3,9,20,0.65)] flex flex-col overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150'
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
              <Sparkles className="w-4 h-4 text-[#B7F229] shrink-0" />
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
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:border-[#B7F229]/60 border border-white/12 text-slate-200 hover:text-white text-[11px] font-medium transition mr-0.5"
                  title="Desviar conversación a WhatsApp oficial"
                >
                  <MessageCircle className="w-3 h-3 text-[#B7F229]" />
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
                      ? 'bg-[#B7F229] text-[#0B1A2D] font-medium px-4 py-2.5 rounded-br-sm shadow-xs'
                      : 'bg-white/[0.06] text-slate-100 border border-white/[0.08] px-4 py-3 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isAiThinking && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-slate-300 text-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#B7F229] animate-pulse shrink-0" />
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
              className="whitespace-nowrap min-h-[34px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 hover:border-[#B7F229]/75 hover:bg-[#B7F229]/12 text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <CalendarCheck className="w-3 h-3 text-[#B7F229] shrink-0" />
              <span>Pistas libres hoy</span>
            </button>
            <button
              type="button"
              onClick={() => sendAIMessage('Información de la escuela y clases')}
              className="whitespace-nowrap min-h-[34px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 hover:border-[#B7F229]/75 hover:bg-[#B7F229]/12 text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <GraduationCap className="w-3 h-3 text-[#B7F229] shrink-0" />
              <span>Escuela y tarifas</span>
            </button>
            <button
              type="button"
              onClick={() => sendAIMessage('¿Dónde está ubicado el club en Narón?')}
              className="whitespace-nowrap min-h-[34px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 hover:border-[#B7F229]/75 hover:bg-[#B7F229]/12 text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-[#B7F229] shrink-0" />
              <span>Cómo llegar</span>
            </button>
          </div>

          {/* Message Input Form */}
          <form onSubmit={handleSubmit} className="px-4 pt-2 pb-4 shrink-0">
            <div className="flex items-center gap-2 rounded-full bg-[#071220] border border-white/15 focus-within:border-[#B7F229] pl-4 pr-1.5 py-1.5 transition-colors">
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
                className="w-8 h-8 rounded-full bg-[#B7F229] hover:bg-[#a6de1f] disabled:opacity-35 disabled:hover:bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer disabled:cursor-not-allowed"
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
