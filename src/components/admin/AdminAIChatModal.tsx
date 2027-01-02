import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarCheck,
  Check,
  CreditCard,
  MessageSquare,
  Send,
  Settings,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { buildDemoDatasetForClub } from '../../data/aiAgentDemoData';
import { getTodayIso } from '../../lib/format';
import { cleanVenueShortName, localizeCourtName, resolvePaymentStatus } from '../../lib/bookingStatus';
import { adminT, formatAdminCurrency, getAdminLocaleTag } from '../../lib/adminI18n';
import {
  buildLocalEndHm,
  computeLiveCourtOccupancy,
  computeTodayBookingMetrics,
  findScheduleOverlaps,
} from '../../lib/demoMetrics';
import { ADMIN_CHIP_BASE, ADMIN_CHIP_INACTIVE, AdminHorizontalScroll } from './AdminUI';

interface ProposedAction {
  id: string;
  kind: 'reminder' | 'demo_booking' | 'mark_paid';
  title: string;
  detail: string;
  bookingId?: string;
  courtId?: string;
  courtName?: string;
  venueId?: string;
  startHm?: string;
  endHm?: string;
  price?: number;
  status: 'pending' | 'confirmed' | 'cancelled';
}

interface ChatEntry {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  proposedAction?: ProposedAction;
}

type QuickActionTopic = 'resumen' | 'partidas' | 'cobros' | 'conversaciones';

const QUICK_ACTIONS: Array<{ id: QuickActionTopic; labelKey: string; Icon: typeof CalendarCheck }> = [
  { id: 'resumen', labelKey: 'ai.chat.qa.summary', Icon: CalendarCheck },
  { id: 'partidas', labelKey: 'ai.chat.qa.matches', Icon: Trophy },
  { id: 'cobros', labelKey: 'ai.chat.qa.payments', Icon: CreditCard },
  { id: 'conversaciones', labelKey: 'ai.chat.qa.convs', Icon: MessageSquare },
];

export const AdminAIChatModal: React.FC = () => {
  const {
    isAdminAiChatOpen,
    closeAdminAiChat,
    openAdminAiSettingsFromChat,
    currentTenant,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
    isMultiVenue,
    courts,
    bookings,
    openMatches,
    createBooking,
    markBookingPaid,
    triggerDemoToast,
    adminLanguage,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtCurrency = (val: number) =>
    formatAdminCurrency(adminLanguage, val, currentTenant.currency || 'EUR');
  const locale = getAdminLocaleTag(adminLanguage);

  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const savedScrollYRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  const scopedVenueKey = isConsolidatedView ? 'all' : selectedVenueId || 'all';

  const activeVenue = useMemo(
    () => selectedVenue || venues.find((v) => v.id === selectedVenueId) || venues[0],
    [selectedVenue, venues, selectedVenueId]
  );

  const activeVenueLabel = useMemo(() => {
    if (isConsolidatedView) return tt('ai.allVenues');
    if (!isMultiVenue) return cleanVenueShortName(activeVenue?.shortName || activeVenue?.name, selectedVenueId) || currentTenant.city;
    return cleanVenueShortName(activeVenue?.shortName || activeVenue?.name, selectedVenueId);
  }, [isConsolidatedView, isMultiVenue, activeVenue, selectedVenueId, currentTenant.city, adminLanguage]);

  const primaryVenueId = useMemo(
    () => venues.find((v) => v.id !== 'all')?.id || 'venue-san-mateo',
    [venues]
  );

  const venueMap = useMemo(() => {
    const map = new Map<string, string>();
    venues.forEach((v) => map.set(v.id, cleanVenueShortName(v.shortName || v.name, v.id)));
    return map;
  }, [venues]);

  const liveSnapshot = useMemo(() => {
    const todayIso = getTodayIso();
    const now = new Date();
    const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const isAll = scopedVenueKey === 'all';

    const scopedCourts = isAll
      ? courts
      : courts.filter((c) => (c.venueId || 'venue-san-mateo') === scopedVenueKey);

    const occupancy = computeLiveCourtOccupancy(
      courts,
      bookings,
      scopedVenueKey,
      now,
      openMatches
    );
    const todayMetrics = computeTodayBookingMetrics(
      bookings,
      courts,
      scopedVenueKey,
      todayIso
    );

    const scopedBookings = bookings.filter((b) => {
      if (b.status === 'canceled') return false;
      if (!isAll) {
        const court = courts.find((c) => c.id === b.courtId);
        const resolvedVenue = b.venueId || court?.venueId || 'venue-san-mateo';
        return resolvedVenue === scopedVenueKey;
      }
      return true;
    });

    const pendingPayments = todayMetrics.todayBookings.filter(
      (b) => resolvePaymentStatus(b).pendingAmount > 0
    );
    const futurePendingPayments = scopedBookings.filter(
      (b) => !b.startTime.startsWith(todayIso) && resolvePaymentStatus(b).pendingAmount > 0
    );
    const futurePendingTotal = Number(
      futurePendingPayments
        .reduce((acc, b) => acc + resolvePaymentStatus(b).pendingAmount, 0)
        .toFixed(2)
    );

    const openFutureMatches = openMatches
      .filter((m) => {
        if (m.status === 'canceled' || m.status === 'full' || m.players.length >= 4) {
          return false;
        }
        const mDate = m.startTime.includes('T')
          ? m.startTime.split('T')[0]
          : m.startTime.slice(0, 10);
        if (mDate < todayIso) return false;
        if (mDate === todayIso && m.startTime.includes('T')) {
          const mHm = m.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || '23:59';
          if (mHm < nowHm) return false;
        }
        if (!isAll) {
          const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
          const vId = m.venueId || court?.venueId || 'venue-san-mateo';
          if (vId !== scopedVenueKey) return false;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const aiDataset = buildDemoDatasetForClub(
      currentTenant.id,
      currentTenant.name,
      currentTenant.shortName,
      primaryVenueId
    );
    const scopedConversations = isAll
      ? aiDataset.conversaciones
      : aiDataset.conversaciones.filter(
          (c) => !c.sede_id || c.sede_id === scopedVenueKey
        );
    const waitingConversations = scopedConversations.filter(
      (c) => c.estado === 'esperando_persona'
    );

    return {
      todayIso,
      scopedCourts,
      occupancyPercent: occupancy.occupancyPercent,
      occupiedCourtsCount: occupancy.occupiedCourts,
      totalCourtsCount: occupancy.totalCourts,
      todayBookings: todayMetrics.todayBookings,
      todayRevenue: todayMetrics.totalTodayAmount,
      todayCollected: todayMetrics.paidTodaySum,
      paidFullCount: todayMetrics.paidFullCount,
      pendingPayments,
      pendingTotal: todayMetrics.pendingTodaySum,
      pendingTodayCount: todayMetrics.pendingTodayCount,
      futurePendingPayments,
      futurePendingTotal,
      openFutureMatches,
      waitingConversations,
      totalConversations: scopedConversations.length,
    };
  }, [
    courts,
    bookings,
    openMatches,
    currentTenant.id,
    currentTenant.name,
    currentTenant.shortName,
    scopedVenueKey,
    primaryVenueId,
  ]);

  // Seed and keep welcome message synced with the active club, venue, and language
  useEffect(() => {
    if (!isAdminAiChatOpen) return;
    const welcomeText = tt('ai.chat.welcome', {
      club: currentTenant.shortName,
      venue: activeVenueLabel,
    });
    setMessages((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: 'admin-ai-welcome',
            sender: 'assistant',
            timestamp: tt('ai.now'),
            text: welcomeText,
          },
        ];
      }
      const welcomeIdx = prev.findIndex((m) => m.id === 'admin-ai-welcome');
      if (welcomeIdx === -1) return prev;
      if (prev[welcomeIdx].text === welcomeText) return prev;
      const next = [...prev];
      next[welcomeIdx] = { ...next[welcomeIdx], text: welcomeText };
      return next;
    });
  }, [isAdminAiChatOpen, currentTenant.shortName, activeVenueLabel, adminLanguage]);

  // Preserve underlying page scroll position cleanly on open/close
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isAdminAiChatOpen && !wasOpenRef.current) {
      savedScrollYRef.current = window.scrollY;
      wasOpenRef.current = true;
    } else if (!isAdminAiChatOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const targetY = savedScrollYRef.current;
      savedScrollYRef.current = null;
      if (targetY !== null) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        });
      }
    }
  }, [isAdminAiChatOpen]);

  useEffect(() => {
    if (!isAdminAiChatOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdminAiChat();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAdminAiChatOpen, closeAdminAiChat]);

  useEffect(() => {
    if (!isAdminAiChatOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAdminAiChatOpen]);

  const nowTimeLabel = () =>
    new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

  const buildReplyForPrompt = (rawText: string, topic?: QuickActionTopic): ChatEntry => {
    const q = rawText.toLowerCase();
    const {
      todayIso,
      todayBookings,
      scopedCourts,
      occupancyPercent,
      occupiedCourtsCount,
      totalCourtsCount,
      todayRevenue,
      todayCollected,
      paidFullCount,
      pendingPayments,
      pendingTotal,
      pendingTodayCount,
      futurePendingPayments,
      futurePendingTotal,
      openFutureMatches,
      waitingConversations,
      totalConversations,
    } = liveSnapshot;

    // 1. Cobros pendientes hoy / recordatorio (sin truncar)
    if (
      topic === 'cobros' ||
      (!topic && (q.includes('cobro') || q.includes('pendiente') || q.includes('pago') || q.includes('recordatorio') || q.includes('payment') || q.includes('betal')))
    ) {
      if (pendingPayments.length === 0) {
        const futureNote =
          futurePendingPayments.length > 0
            ? ` ${tt('ai.chat.futurePending', {
                count: futurePendingPayments.length,
                word: tt(
                  futurePendingPayments.length === 1
                    ? 'ai.chat.pendingOne'
                    : 'ai.chat.pendingMany'
                ),
                amount: fmtCurrency(futurePendingTotal),
              })}`
            : '';
        return {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowTimeLabel(),
          text: `${tt('ai.chat.noPendingToday', { venue: activeVenueLabel })}${futureNote}`,
        };
      }
      const firstPending = pendingPayments[0];
      const firstPendingAmount = resolvePaymentStatus(firstPending).pendingAmount;
      const previewList = pendingPayments
        .map((b) => {
          const hm = b.startTime.split('T')[1]?.slice(0, 5) || '';
          const courtShort = localizeCourtName(b.courtName.split('—')[0].trim(), adminLanguage);
          return `• ${b.creatorName} · ${courtShort}${hm ? ` (${hm})` : ''} — ${fmtCurrency(
            resolvePaymentStatus(b).pendingAmount
          )}`;
        })
        .join('\n');
      const futureLine =
        futurePendingPayments.length > 0
          ? `\n\n${tt('ai.chat.futurePendingBlock', {
              count: futurePendingPayments.length,
              word: tt(
                futurePendingPayments.length === 1
                  ? 'ai.chat.pendingOne'
                  : 'ai.chat.pendingMany'
              ),
              amount: fmtCurrency(futurePendingTotal),
            })}`
          : '';
      return {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: nowTimeLabel(),
        text: `${tt('ai.chat.pendingTodayHeader', {
          venue: activeVenueLabel,
          count: pendingPayments.length,
          word: tt(
            pendingPayments.length === 1 ? 'ai.chat.pendingOne' : 'ai.chat.pendingMany'
          ),
          amount: fmtCurrency(pendingTotal),
        })}\n${previewList}${futureLine}`,
        proposedAction: {
          id: `act-${Date.now()}`,
          kind: 'reminder',
          title: tt('ai.chat.reminderTitle'),
          detail: tt('ai.chat.reminderDetail', {
            name: firstPending.creatorName,
            amount: fmtCurrency(firstPendingAmount),
          }),
          bookingId: firstPending.id,
          price: firstPendingAmount,
          status: 'pending',
        },
      };
    }

    // 2. Partidas con plazas libres
    if (
      topic === 'partidas' ||
      (!topic && (q.includes('partida') || q.includes('plaza') || q.includes('match') || q.includes('spot') || q.includes('vaga')))
    ) {
      if (openFutureMatches.length === 0) {
        return {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowTimeLabel(),
          text: tt('ai.chat.noMatches', { venue: activeVenueLabel }),
        };
      }
      const lines = openFutureMatches.slice(0, 4).map((m) => {
        const dt = new Date(m.startTime);
        const dayStr = dt.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
        const timeStr = dt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
        const freeSpots = Math.max(0, 4 - m.players.length);
        const venueLabel =
          selectedVenueId === 'all' && m.venueId && venueMap.has(m.venueId)
            ? ` · ${venueMap.get(m.venueId)}`
            : '';
        const courtLoc = localizeCourtName(m.courtName, adminLanguage);
        return `• ${dayStr} ${timeStr} — ${courtLoc}${venueLabel} (${freeSpots} ${tt(
          freeSpots === 1 ? 'ai.chat.spotOne' : 'ai.chat.spotMany'
        )})`;
      });
      return {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: nowTimeLabel(),
        text: `${tt('ai.chat.matchesHeader', {
          count: openFutureMatches.length,
          venue: activeVenueLabel,
        })}\n${lines.join('\n')}`,
      };
    }

    // 3. Conversaciones sin leer / esperando persona
    if (
      topic === 'conversaciones' ||
      (!topic && (q.includes('conversacion') || q.includes('sin leer') || q.includes('persona') || q.includes('mensaje') || q.includes('unread') || q.includes('konvers')))
    ) {
      if (waitingConversations.length === 0) {
        return {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowTimeLabel(),
          text: tt('ai.chat.noWaiting', { total: totalConversations }),
        };
      }
      const list = waitingConversations
        .slice(0, 3)
        .map((c) => `• ${c.cliente?.nombre || 'Cliente'} (${c.ultima_actividad_label}): «${c.ultimo_mensaje}»`)
        .join('\n');
      return {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: nowTimeLabel(),
        text: `${tt('ai.chat.waitingHeader', {
          count: waitingConversations.length,
          word: tt(
            waitingConversations.length === 1 ? 'ai.chat.waitingOne' : 'ai.chat.waitingMany'
          ),
        })}\n${list}`,
      };
    }

    // 4. Acciones de reserva rápida propuestas por texto (solo cuando el usuario pide crear/bloquear, nunca ante preguntas de cifras)
    const isCreateBookingIntent =
      q.includes('crear reserva') ||
      q.includes('nueva reserva') ||
      q.includes('haz una reserva') ||
      q.includes('hacer una reserva') ||
      q.includes('quiero reservar') ||
      q.includes('reservar pista') ||
      q.includes('bloquear') ||
      q.includes('agendar');

    const isFigureQuestion =
      q.includes('ocupaci') ||
      q.includes('cuánt') ||
      q.includes('cuant') ||
      q.includes('cifra') ||
      q.includes('dato') ||
      q.includes('ingreso') ||
      q.includes('factur') ||
      q.includes('cobrad') ||
      q.includes('total') ||
      q.includes('resumen') ||
      q.includes('porcentaje') ||
      q.includes('%') ||
      q.includes('estadíst') ||
      q.includes('estadist') ||
      q.includes('cómo va') ||
      q.includes('como va');

    if (topic !== 'resumen' && isCreateBookingIntent && !isFigureQuestion && scopedCourts.length > 0) {
      const candidateSlots = ['19:30', '21:00', '16:30', '11:00', '18:00'];
      let chosenCourt = scopedCourts[0];
      let chosenStart = '19:30';
      let foundFree = false;

      outer: for (const slotHm of candidateSlots) {
        for (const court of scopedCourts) {
          const check = findScheduleOverlaps({
            date: todayIso,
            startHm: slotHm,
            durationMinutes: 90,
            courtId: court.id,
            bookings,
            openMatches,
            courts,
          });
          if (!check.hasOverlap) {
            chosenCourt = court;
            chosenStart = slotHm;
            foundFree = true;
            break outer;
          }
        }
      }

      if (!foundFree) {
        return {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowTimeLabel(),
          text: tt('ai.chat.allOccupied', { venue: activeVenueLabel }),
        };
      }

      const chosenEnd = buildLocalEndHm(chosenStart, 90);
      const chosenCourtLoc = localizeCourtName(chosenCourt.name, adminLanguage);
      return {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: nowTimeLabel(),
        text: tt('ai.chat.bookProposalText', {
          court: chosenCourtLoc,
          start: chosenStart,
          end: chosenEnd,
          price: fmtCurrency(chosenCourt.hourlyRate),
        }),
        proposedAction: {
          id: `act-${Date.now()}`,
          kind: 'demo_booking',
          title: tt('ai.chat.bookProposalTitle'),
          detail: tt('ai.chat.bookProposalDetail', {
            court: chosenCourtLoc,
            start: chosenStart,
            end: chosenEnd,
            price: fmtCurrency(chosenCourt.hourlyRate),
          }),
          courtId: chosenCourt.id,
          courtName: chosenCourt.name,
          venueId: chosenCourt.venueId || primaryVenueId,
          startHm: chosenStart,
          endHm: chosenEnd,
          price: chosenCourt.hourlyRate,
          status: 'pending',
        },
      };
    }

    // 5. Resumen del día y preguntas de cifras (reconciliado con Inicio)
    return {
      id: `ai-${Date.now()}`,
      sender: 'assistant',
      timestamp: nowTimeLabel(),
      text: tt('ai.chat.summaryText', {
        venue: activeVenueLabel,
        occPct: occupancyPercent,
        occCourts: occupiedCourtsCount,
        totalCourts: totalCourtsCount,
        rev: fmtCurrency(todayRevenue),
        bCount: todayBookings.length,
        bWord: tt(todayBookings.length === 1 ? 'ai.chat.bookingOne' : 'ai.chat.bookingMany'),
        collected: fmtCurrency(todayCollected),
        paidCount: paidFullCount,
        pending: fmtCurrency(pendingTotal),
        pendingCount: pendingTodayCount,
        matches: openFutureMatches.length,
        waiting: waitingConversations.length,
      }),
    };
  };

  const handleSendText = (raw: string, topic?: QuickActionTopic) => {
    const clean = raw.trim();
    if (!clean) return;

    const userMsg: ChatEntry = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: nowTimeLabel(),
    };
    const replyMsg = buildReplyForPrompt(clean, topic);
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputValue('');
  };

  const handleActionDecision = (msgId: string, decision: 'confirmed' | 'cancelled') => {
    let resolvedTitle = '';
    let resolvedAction: ProposedAction | undefined;

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.proposedAction || m.proposedAction.status !== 'pending') {
          return m;
        }
        resolvedTitle = m.proposedAction.title;
        resolvedAction = { ...m.proposedAction, status: decision };
        return { ...m, proposedAction: resolvedAction };
      })
    );

    if (!resolvedAction) return;

    if (decision === 'confirmed') {
      if (resolvedAction.kind === 'demo_booking' && resolvedAction.courtId) {
        const today = getTodayIso();
        const total = resolvedAction.price || 24;
        const startHm = resolvedAction.startHm || '19:30';
        const endHm = resolvedAction.endHm || buildLocalEndHm(startHm, 90);
        const check = findScheduleOverlaps({
          date: today,
          startHm,
          endHm,
          courtId: resolvedAction.courtId,
          bookings,
          openMatches,
          courts,
        });
        if (check.hasOverlap) {
          triggerDemoToast(tt('ai.chat.slotTaken'), check.message, 'info');
          return;
        }
        const creator = tt('ai.chat.quickBookingCreator');
        createBooking({
          courtId: resolvedAction.courtId,
          courtName: resolvedAction.courtName || 'Pista 1',
          venueId: resolvedAction.venueId,
          category: 'private',
          creatorId: 'admin-ai-demo',
          creatorName: creator,
          startTime: `${today}T${startHm}:00`,
          endTime: `${today}T${endHm}:00`,
          totalPrice: total,
          paymentStatus: 'pending',
          isSplitPayment: false,
          participants: [
            {
              name: creator,
              paid: false,
              amount: total,
            },
          ],
          status: 'confirmed',
        });
      } else if (resolvedAction.kind === 'mark_paid' && resolvedAction.bookingId) {
        markBookingPaid(resolvedAction.bookingId);
      } else {
        triggerDemoToast(
          tt('ai.chat.demoDoneTitle'),
          tt('ai.chat.demoDoneDesc', { title: resolvedTitle }),
          'success'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-conf-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowTimeLabel(),
          text: tt('ai.chat.confirmedMsg', { title: resolvedTitle }),
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-canc-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowTimeLabel(),
          text: tt('ai.chat.cancelledMsg'),
        },
      ]);
    }
  };

  if (!isAdminAiChatOpen) return null;

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tt('ai.chat.dialogAria')}
      onClick={closeAdminAiChat}
      className="fixed inset-0 z-[115] flex items-stretch sm:items-center justify-center sm:p-6 bg-[#071220]/70 sm:backdrop-blur-xs animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full h-[100dvh] sm:h-auto sm:min-h-[540px] sm:max-h-[85dvh] sm:max-w-2xl bg-[#F5F7F8] dark:bg-[#0B1A2D] sm:border sm:border-[#E5E7EB] sm:dark:border-[#1A314D] rounded-none sm:rounded-[24px] shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white pt-[env(safe-area-inset-top)]"
      >
        {/* Cabecera compacta */}
        <header className="px-4 sm:px-5 py-3 bg-white dark:bg-[#0E2239] border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-[#8B5CF6] text-white flex items-center justify-center shrink-0"
            >
              <Sparkles className="w-[18px] h-[18px]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-extrabold leading-tight tracking-tight text-[#0B1A2D] dark:text-white truncate">
                {tt('ai.title')}
              </h2>
              <p className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-300 truncate">
                {currentTenant.shortName} · {activeVenueLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={openAdminAiSettingsFromChat}
              className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer"
              title={tt('ai.chat.settingsAria')}
              aria-label={tt('ai.chat.settingsAria')}
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={closeAdminAiChat}
              className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer"
              title={tt('ai.chat.closeTitle')}
              aria-label={tt('ai.chat.closeAria')}
            >
              <X className="w-[18px] h-[18px]" />
            </button>
          </div>
        </header>

        {/* Área de mensajes desplazable */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-3.5 text-[13.5px] tabular-nums bg-[#F5F7F8] dark:bg-[#0B1A2D]">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full bg-[#8B5CF6] text-white flex items-center justify-center shrink-0 mt-0.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl leading-relaxed ${
                    isUser
                      ? 'bg-[#0B1A2D] dark:bg-[#132A45] border border-[#0B1A2D] dark:border-[#1A314D] text-white font-medium px-4 py-2.5 rounded-br-sm shadow-2xs'
                      : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3 rounded-bl-sm shadow-2xs space-y-3'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>

                  {msg.proposedAction && (
                    <div className="rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3 space-y-2.5">
                      <div className="space-y-0.5">
                        <p className="text-[12px] font-bold text-[#0B1A2D] dark:text-white">
                          {msg.proposedAction.title}
                        </p>
                        <p className="text-[11.5px] text-[#64748B] dark:text-slate-300 leading-snug">
                          {msg.proposedAction.detail}
                        </p>
                        <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 pt-0.5">
                          {tt('ai.chat.confirmNote')}
                        </p>
                      </div>

                      {msg.proposedAction.status === 'pending' ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleActionDecision(msg.id, 'confirmed')}
                            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>{tt('ai.chat.confirm')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActionDecision(msg.id, 'cancelled')}
                            className="min-h-[38px] px-4 py-1.5 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold transition active:scale-[0.98] cursor-pointer"
                          >
                            {tt('ai.chat.cancel')}
                          </button>
                        </div>
                      ) : (
                        <div className="text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200">
                          {msg.proposedAction.status === 'confirmed'
                            ? tt('ai.chat.confirmedDemo')
                            : tt('ai.chat.cancelledNoChange')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Acciones rápidas + compositor fijo inferior */}
        <footer className="bg-white dark:bg-[#0E2239] border-t border-[#E5E7EB] dark:border-[#1A314D] shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="pt-2.5 pb-1.5 px-3.5 sm:px-4">
            <AdminHorizontalScroll fadeSurface="card" trackClassName="flex items-center gap-2">
              {QUICK_ACTIONS.map(({ id, labelKey, Icon }) => {
                const label = tt(labelKey);
                return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSendText(label, id)}
                  className={`${ADMIN_CHIP_BASE} ${ADMIN_CHIP_INACTIVE}`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                  <span>{label}</span>
                </button>
                );
              })}
            </AdminHorizontalScroll>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendText(inputValue);
            }}
            className="px-3.5 sm:px-4 pt-1"
          >
            <div className="flex items-center gap-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] focus-within:border-[#8B5CF6] ps-4 pe-1.5 py-1 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={tt('ai.chat.placeholder')}
                className="flex-1 min-w-0 bg-transparent py-1.5 text-[13.5px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                aria-label={tt('ai.chat.sendAria')}
                title={tt('ai.chat.sendTitle')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition shrink-0 ${
                  inputValue.trim()
                    ? 'bg-[#8B5CF6] text-white hover:opacity-90 active:scale-95 cursor-pointer'
                    : 'bg-[#E5E7EB] dark:bg-[#1A314D] text-[#64748B] dark:text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </form>
        </footer>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};

export default AdminAIChatModal;
