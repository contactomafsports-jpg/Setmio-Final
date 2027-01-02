import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkPermission } from '../../lib/permissions';
import { getTodayIso } from '../../lib/format';
import { cleanVenueShortName, localizeCourtName } from '../../lib/bookingStatus';
import { adminT, formatAdminCurrency } from '../../lib/adminI18n';
import { computeCourtPricing } from '../../lib/clubCoherence';
import {
  computeLiveCourtOccupancy,
  computeTodayBookingMetrics,
} from '../../lib/demoMetrics';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  AdminHorizontalScroll,
} from './AdminUI';
import {
  AiChannelId,
  AiConversacion,
  AiConversationStatus,
  AiKnowledgeCategory,
  AiPeriodFilter,
} from '../../types/aiAgent';
import {
  buildDemoDatasetForClub,
  ClubAiAgentDataset,
} from '../../data/aiAgentDemoData';
import { buildLocalOutboundMessage } from '../../services/aiChannelsConnector';
import { AiSummaryTab } from './ai-agent/AiSummaryTab';
import { AiConversationsTab } from './ai-agent/AiConversationsTab';
import { AiSettingsTab } from './ai-agent/AiSettingsTab';
import {
  AiPrivacyTab,
  AiQualityTab,
} from './ai-agent/AiQualityPrivacyTabs';

type AgentSectionTab =
  | 'resumen'
  | 'conversaciones'
  | 'ajustes'
  | 'calidad'
  | 'privacidad';

export function AdminAIAgent() {
  const {
    currentTenant,
    currentUser,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
    courts,
    bookings,
    openMatches,
    academyGroups,
    tournaments,
    products,
    createBooking,
    openNewBookingSheet,
    navigateToPlayerProfile,
    triggerDemoToast,
    aiAgentSubTabTarget,
    clearAiAgentSubTabTarget,
    aiSettingsFromChat,
    returnFromAdminAiSettingsToChat,
    adminLanguage,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtCurrency = (val: number) =>
    formatAdminCurrency(adminLanguage, val, currentTenant.currency || 'EUR');

  const [activeSubTab, setActiveSubTab] = useState<AgentSectionTab>('resumen');

  useEffect(() => {
    if (aiAgentSubTabTarget) {
      setActiveSubTab(aiAgentSubTabTarget);
      clearAiAgentSubTabTarget();
    }
  }, [aiAgentSubTabTarget, clearAiAgentSubTabTarget]);
  const [period, setPeriod] = useState<AiPeriodFilter>('today');
  const [channelFilter, setChannelFilter] = useState<AiChannelId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AiConversationStatus | 'all'>('all');
  const [inboxVenueFilter, setInboxVenueFilter] = useState<string>(
    isConsolidatedView ? 'all' : selectedVenueId || 'all'
  );
  const [inboxDateFilter, setInboxDateFilter] = useState<AiPeriodFilter | 'all'>('today');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  // Estado aislado estrictamente por club_id (seguridad multi-club)
  const [datasetsByClub, setDatasetsByClub] = useState<
    Record<string, ClubAiAgentDataset>
  >({});

  const clubId = currentTenant.id;
  const primaryVenueId =
    venues.find((v) => v.id !== 'all')?.id || 'venue-san-mateo';

  const currentDataset: ClubAiAgentDataset = useMemo(() => {
    if (datasetsByClub[clubId]) {
      return datasetsByClub[clubId];
    }
    return buildDemoDatasetForClub(
      clubId,
      currentTenant.name,
      currentTenant.shortName,
      primaryVenueId
    );
  }, [datasetsByClub, clubId, currentTenant.name, currentTenant.shortName, primaryVenueId]);

  useEffect(() => {
    setDatasetsByClub((prev) => {
      if (prev[clubId]) return prev;
      return {
        ...prev,
        [clubId]: buildDemoDatasetForClub(
          clubId,
          currentTenant.name,
          currentTenant.shortName,
          primaryVenueId
        ),
      };
    });
    setActiveConversationId(null);
    setChannelFilter('all');
    setStatusFilter('all');
    setInboxVenueFilter(isConsolidatedView ? 'all' : selectedVenueId || 'all');
  }, [clubId, currentTenant.name, currentTenant.shortName, primaryVenueId]);

  const updateClubDataset = (
    updater: (prev: ClubAiAgentDataset) => ClubAiAgentDataset
  ) => {
    setDatasetsByClub((prev) => {
      const base =
        prev[clubId] ||
        buildDemoDatasetForClub(
          clubId,
          currentTenant.name,
          currentTenant.shortName,
          primaryVenueId
        );
      return {
        ...prev,
        [clubId]: updater(base),
      };
    });
  };

  // Control de permisos por rol
  const canViewConversations = checkPermission(
    currentUser.role,
    'view_ai_conversations',
    currentTenant.type,
    currentTenant.planId
  ).allowed;

  const canManageSettings = checkPermission(
    currentUser.role,
    'manage_ai_agent',
    currentTenant.type,
    currentTenant.planId
  ).allowed;

  const allClubConversations = useMemo(
    () => currentDataset.conversaciones.filter((c) => c.club_id === clubId),
    [currentDataset.conversaciones, clubId]
  );

  const scopedVenueKey = isConsolidatedView ? 'all' : selectedVenueId || 'all';
  const activeVenueLabel = isConsolidatedView
    ? tt('ai.allVenues')
    : cleanVenueShortName(selectedVenue?.shortName || selectedVenue?.name, selectedVenueId);

  useEffect(() => {
    setInboxVenueFilter(scopedVenueKey);
  }, [scopedVenueKey]);

  const handleChangePeriod = (nextPeriod: AiPeriodFilter) => {
    setPeriod(nextPeriod);
    setInboxDateFilter(nextPeriod);
  };

  const venueScopedConversations = useMemo(
    () =>
      scopedVenueKey === 'all'
        ? allClubConversations
        : allClubConversations.filter(
            (c) => !c.sede_id || c.sede_id === scopedVenueKey
          ),
    [allClubConversations, scopedVenueKey]
  );

  const venueScopedConvIds = useMemo(
    () => new Set(venueScopedConversations.map((c) => c.id)),
    [venueScopedConversations]
  );

  const matchesPeriodBucket = (conv: AiConversacion, p: AiPeriodFilter) => {
    if (p === 'today') return conv.fecha_bucket === 'today';
    if (p === '7d') return conv.fecha_bucket === 'today' || conv.fecha_bucket === '7d';
    return true;
  };

  const summaryScopedConversations = useMemo(
    () =>
      venueScopedConversations.filter((c) => {
        if (!matchesPeriodBucket(c, period)) return false;
        if (channelFilter !== 'all' && c.canal !== channelFilter) return false;
        return true;
      }),
    [venueScopedConversations, period, channelFilter]
  );

  const waitingForHumanCount = useMemo(
    () =>
      venueScopedConversations.filter((c) => c.estado === 'esperando_persona')
        .length,
    [venueScopedConversations]
  );

  const clubCourts = useMemo(
    () =>
      courts.filter((c) => {
        if (scopedVenueKey !== 'all' && (c.venueId || 'venue-san-mateo') !== scopedVenueKey) {
          return false;
        }
        return true;
      }),
    [courts, scopedVenueKey]
  );

  const todayIso = getTodayIso();
  const liveContext = useMemo(() => {
    const now = new Date();
    const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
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
    const openMatchesCount = openMatches.filter((m) => {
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
      if (scopedVenueKey !== 'all') {
        const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
        const vId = m.venueId || court?.venueId || 'venue-san-mateo';
        if (vId !== scopedVenueKey) return false;
      }
      return true;
    }).length;
    const matchesVenue = (vId?: string) =>
      scopedVenueKey === 'all' || !vId || vId === scopedVenueKey;

    return {
      venueLabel: activeVenueLabel,
      occupancyPercent: occupancy.occupancyPercent,
      occupiedCourtsCount: occupancy.occupiedCourts,
      courtsCount: occupancy.totalCourts,
      todayBookingsCount: todayMetrics.bookingsCount,
      todayBookingsAmount: todayMetrics.totalTodayAmount,
      paidFullCount: todayMetrics.paidFullCount,
      paidTodaySum: todayMetrics.paidTodaySum,
      pendingTodayCount: todayMetrics.pendingTodayCount,
      pendingTodaySum: todayMetrics.pendingTodaySum,
      openMatchesCount,
      academyGroupsCount: academyGroups.filter((g) => matchesVenue(g.venueId)).length,
      tournamentsCount: tournaments.filter((t) => matchesVenue(t.venueId)).length,
      productsCount: products.filter((p) => matchesVenue(p.venueId)).length,
    };
  }, [
    activeVenueLabel,
    courts,
    bookings,
    openMatches,
    scopedVenueKey,
    todayIso,
    academyGroups,
    tournaments,
    products,
  ]);

  const venueScopedPendingReviews = useMemo(
    () =>
      currentDataset.para_revisar.filter(
        (r) =>
          r.club_id === clubId &&
          r.estado === 'pendiente' &&
          venueScopedConvIds.has(r.conversacion_id)
      ),
    [currentDataset.para_revisar, clubId, venueScopedConvIds]
  );

  const pendingReviewCount = venueScopedPendingReviews.length;

  const venueScopedPendingActions = useMemo(
    () =>
      currentDataset.acciones_pendientes.filter(
        (a) =>
          a.club_id === clubId &&
          venueScopedConvIds.has(a.conversacion_id)
      ),
    [currentDataset.acciones_pendientes, clubId, venueScopedConvIds]
  );

  const derivedKnowledge = useMemo(() => {
    const baseItems = currentDataset.conocimiento.filter((k) => k.club_id === clubId);
    if (clubCourts.length === 0) return baseItems;

    const doubles90 = clubCourts
      .filter((c) => !c.isSingle)
      .map((c) => computeCourtPricing(c, 90));
    const singles90 = clubCourts
      .filter((c) => c.isSingle)
      .map((c) => computeCourtPricing(c, 90));
    const all90 = clubCourts.map((c) => computeCourtPricing(c, 90));

    const formatRange = (values: number[]) => {
      const min = Math.min(...values);
      const max = Math.max(...values);
      return min === max ? fmtCurrency(min) : `${fmtCurrency(min)} – ${fmtCurrency(max)}`;
    };

    const parts: string[] = [];
    parts.push(`${activeVenueLabel} (${clubCourts.length} ${clubCourts.length === 1 ? 'pista' : 'pistas'}).`);
    if (doubles90.length > 0) {
      parts.push(
        `Dobles 90 min: ${formatRange(doubles90.map((p) => p.totalPrice))} (${formatRange(
          doubles90.map((p) => p.pricePerPlayer)
        )} / jugador).`
      );
    }
    if (singles90.length > 0) {
      parts.push(
        `Individual 90 min: ${formatRange(singles90.map((p) => p.totalPrice))} (${formatRange(
          singles90.map((p) => p.pricePerPlayer)
        )} / jugador).`
      );
    }
    if (all90.length > 0) {
      const hourlyRates = clubCourts.map((c) => c.hourlyRate);
      parts.push(`Tarifa por hora: ${formatRange(hourlyRates)}.`);
    }

    const dynamicTariffText = parts.join(' ');
    return baseItems.map((k) =>
      k.id === `know-${clubId}-2` || (k.categoria === 'tarifas' && k.isDemo)
        ? {
            ...k,
            titulo: `Tarifas reales de pista · ${activeVenueLabel}`,
            contenido: dynamicTariffText,
          }
        : k
    );
  }, [currentDataset.conocimiento, clubId, clubCourts, activeVenueLabel, adminLanguage, currentTenant.currency]);

  const effectiveAjustes = useMemo(() => {
    const base = currentDataset.ajustes_del_agente;
    const defaultGreeting = `Hola, soy el asistente virtual con inteligencia artificial de ${currentTenant.name}. ¿En qué puedo ayudarte hoy con pistas, horarios o clases?`;
    const isDefaultGreeting =
      !base.saludo_inicial || base.saludo_inicial.trim() === defaultGreeting;
    const venueGreeting = `Hola, soy el asistente virtual con inteligencia artificial de ${currentTenant.name} (${activeVenueLabel}). ¿En qué puedo ayudarte hoy con pistas, horarios o clases?`;
    return {
      ...base,
      saludo_inicial: isDefaultGreeting ? venueGreeting : base.saludo_inicial,
    };
  }, [currentDataset.ajustes_del_agente, currentTenant.name, activeVenueLabel]);

  const nowTimeLabel = () => {
    const d = new Date();
    const hm = `${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
    return tt('ai.todayAt', { time: hm });
  };

  const appendLog = (
    dataset: ClubAiAgentDataset,
    accion: string,
    detalle: string
  ): ClubAiAgentDataset['registro_actividad'] => [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      club_id: clubId,
      usuario: currentUser.name,
      rol: currentUser.role === 'RECEPTION' ? tt('ai.roleReception') : tt('ai.roleAdmin'),
      accion,
      detalle,
      fecha_hora: nowTimeLabel(),
    },
    ...dataset.registro_actividad,
  ];

  // Acciones de Bandeja de Conversaciones
  const handleTakeOver = (convId: string) => {
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              ia_pausada: true,
              estado: 'esperando_persona',
              asignado_a: currentUser.name,
            }
          : c
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.log.took'),
        tt('ai.log.tookDetail', { id: convId })
      ),
    }));
    triggerDemoToast(
      tt('ai.toast.takenTitle'),
      tt('ai.toast.takenDesc'),
      'info'
    );
  };

  const handleReturnToAi = (convId: string) => {
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              ia_pausada: false,
              estado: 'ia_atendiendo',
            }
          : c
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.log.returned'),
        tt('ai.log.returnedDetail', { id: convId })
      ),
    }));
    triggerDemoToast(
      tt('ai.toast.returnedTitle'),
      tt('ai.toast.returnedDesc'),
      'success'
    );
  };

  const handleMarkResolved = (convId: string) => {
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId ? { ...c, estado: 'resuelta' } : c
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.log.resolved'),
        tt('ai.log.resolvedDetail', { id: convId })
      ),
    }));
    triggerDemoToast(tt('ai.toast.resolvedTitle'), tt('ai.toast.resolvedDesc'), 'success');
  };

  const handleConfirmPendingAction = (actionId: string) => {
    const targetAction = currentDataset.acciones_pendientes.find((a) => a.id === actionId);
    if (!targetAction || targetAction.status !== 'pendiente') return;
    const conv = currentDataset.conversaciones.find((c) => c.id === targetAction.conversacion_id);

    let createdBookingId: string | undefined;
    if (targetAction.tipo === 'crear_reserva') {
      const candidateCourts = conv?.sede_id
        ? courts.filter((c) => (c.venueId || primaryVenueId) === conv.sede_id)
        : clubCourts;
      const pool = candidateCourts.length > 0 ? candidateCourts : clubCourts;
      const matchedCourt =
        pool.find((c) => c.id === targetAction.courtId) ||
        pool.find((c) => c.name.toLowerCase().includes((targetAction.courtName || '').toLowerCase())) ||
        pool[0];

      if (matchedCourt) {
        const bookingDate = targetAction.fecha || todayIso;
        const startHour = targetAction.horaInicio || '19:00';
        const [hStr, mStr] = startHour.split(':');
        const startMinTotal = Number(hStr) * 60 + Number(mStr);
        const endMinTotal = startMinTotal + (targetAction.duracionMin || 90);
        const endHour = `${String(Math.floor(endMinTotal / 60)).padStart(2, '0')}:${String(endMinTotal % 60).padStart(2, '0')}`;
        const playerName = conv?.cliente?.nombre || 'Cliente IA';
        const price = targetAction.importe ?? matchedCourt.hourlyRate;

        const createdBooking = createBooking({
          courtId: matchedCourt.id,
          courtName: matchedCourt.name,
          venueId: conv?.sede_id || matchedCourt.venueId || primaryVenueId,
          creatorId: conv?.cliente?.id || 'ai-guest',
          creatorName: playerName,
          startTime: `${bookingDate}T${startHour}:00`,
          endTime: `${bookingDate}T${endHour}:00`,
          totalPrice: price,
          paymentStatus: 'pending',
          isSplitPayment: false,
          participants: [{ name: playerName, paid: false, amount: price }],
          category: 'private',
          status: 'confirmed',
          notes: `Confirmada desde bandeja Agente IA (${conv?.canal || 'web'})${conv?.cliente?.telefono ? ` · ${conv.cliente.telefono}` : ''}`,
        });
        createdBookingId = createdBooking.id;
      }
    }

    const d = new Date();
    const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

    updateClubDataset((ds) => ({
      ...ds,
      acciones_pendientes: ds.acciones_pendientes.map((a) =>
        a.id === actionId ? { ...a, status: 'confirmada' } : a
      ),
      acciones_del_agente: [
        {
          id: `act-${Date.now()}`,
          conversacion_id: targetAction.conversacion_id,
          club_id: clubId,
          tipo: targetAction.tipo === 'crear_reserva' ? 'creo_reserva' : 'pidio_confirmacion',
          etiqueta: `Confirmado: ${targetAction.titulo}`,
          detalle: targetAction.resumen,
          hora,
        },
        ...ds.acciones_del_agente,
      ],
      conversaciones: ds.conversaciones.map((c) =>
        c.id === targetAction.conversacion_id
          ? {
              ...c,
              reserva_conseguida:
                targetAction.tipo === 'crear_reserva' && Boolean(createdBookingId)
                  ? true
                  : c.reserva_conseguida,
              booking_id: createdBookingId ?? c.booking_id,
              ultima_actividad_label: tt('ai.now'),
              ultimo_mensaje: `${tt('ai.toast.actionConfirmedTitle')}: ${targetAction.titulo}`,
            }
          : c
      ),
      mensajes: [
        ...ds.mensajes,
        {
          id: `msg-conf-${Date.now()}`,
          conversacion_id: targetAction.conversacion_id,
          club_id: clubId,
          autor: 'IA',
          autor_nombre: currentDataset.ajustes_del_agente.nombre_agente,
          texto: `${tt('ai.toast.actionConfirmedTitle')}: ${targetAction.titulo}.`,
          hora,
          canal: conv?.canal || 'whatsapp',
          created_at: new Date().toISOString(),
        },
      ],
      registro_actividad: appendLog(ds, tt('ai.log.confirmed'), targetAction.titulo),
    }));
    triggerDemoToast(
      tt('ai.toast.actionConfirmedTitle'),
      tt('ai.toast.actionConfirmedDesc', { title: targetAction.titulo }),
      'success'
    );
  };

  const handleDiscardPendingAction = (actionId: string) => {
    const targetAction = currentDataset.acciones_pendientes.find((a) => a.id === actionId);
    if (!targetAction) return;
    updateClubDataset((ds) => ({
      ...ds,
      acciones_pendientes: ds.acciones_pendientes.map((a) =>
        a.id === actionId ? { ...a, status: 'descartada' } : a
      ),
      registro_actividad: appendLog(ds, tt('ai.log.discarded'), targetAction.titulo),
    }));
    triggerDemoToast(
      tt('ai.toast.actionDiscardedTitle'),
      tt('ai.toast.actionDiscardedDesc'),
      'info'
    );
  };

  const handleCreateInboxThread = (payload: {
    canal: AiChannelId;
    nombre: string;
    consulta: string;
  }) => {
    const convId = `conv-${clubId}-${Date.now()}`;
    const d = new Date();
    const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const firstCourt = clubCourts[0];
    const courtLabel = firstCourt ? localizeCourtName(firstCourt.name, adminLanguage) : '';
    const pricing90 = firstCourt ? computeCourtPricing(firstCourt, 90) : null;
    const rateLabel = pricing90 ? fmtCurrency(pricing90.totalPrice) : '';
    const qLower = payload.consulta.toLowerCase();

    let aiReply = firstCourt
      ? tt('ai.reply.courtAvail', {
          count: liveContext.courtsCount,
          venue: activeVenueLabel,
          court: courtLabel,
          rate: rateLabel,
        })
      : tt('ai.reply.courtGeneric', {
          count: liveContext.courtsCount,
          venue: activeVenueLabel,
        });
    if (qLower.includes('escuela') || qLower.includes('clase') || qLower.includes('school') || qLower.includes('escola') || qLower.includes('scuola') || qLower.includes('skola')) {
      const grp = academyGroups.find(
        (g) => scopedVenueKey === 'all' || !g.venueId || g.venueId === scopedVenueKey
      );
      aiReply = grp
        ? tt('ai.reply.schoolGroup', {
            count: liveContext.academyGroupsCount,
            name: grp.name,
            schedule: grp.schedule,
          })
        : tt('ai.reply.schoolGeneric', {
            count: liveContext.academyGroupsCount,
            venue: activeVenueLabel,
          });
    } else if (qLower.includes('tienda') || qLower.includes('pala') || qLower.includes('shop') || qLower.includes('loja') || qLower.includes('tenda') || qLower.includes('negozio') || qLower.includes('butik')) {
      const prod = products.find(
        (p) => scopedVenueKey === 'all' || !p.venueId || p.venueId === scopedVenueKey
      );
      aiReply = prod
        ? tt('ai.reply.shopProduct', {
            count: liveContext.productsCount,
            name: prod.name,
            price: fmtCurrency(prod.price),
          })
        : tt('ai.reply.shopGeneric', {
            count: liveContext.productsCount,
          });
    }

    const newConv: AiConversacion = {
      id: convId,
      club_id: clubId,
      sede_id: scopedVenueKey !== 'all' ? scopedVenueKey : primaryVenueId,
      canal: payload.canal,
      id_externo: payload.canal === 'whatsapp' ? '+34 611 22 33 44' : `@${payload.nombre.toLowerCase().replace(/\s+/g, '')}`,
      cliente: {
        nombre: payload.nombre.trim() || 'Cliente',
        esSocio: false,
      },
      estado: 'ia_atendiendo',
      ia_pausada: false,
      ultima_actividad: new Date().toISOString(),
      ultima_actividad_label: tt('ai.now'),
      fecha_bucket: 'today',
      ultimo_mensaje: aiReply,
      reserva_conseguida: false,
      tiempo_respuesta_seg: 2,
      isDemo: false,
    };

    const newPendingId = `pend-${Date.now()}`;
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: [newConv, ...ds.conversaciones],
      mensajes: [
        ...ds.mensajes,
        {
          id: `msg-in-${Date.now()}`,
          conversacion_id: convId,
          club_id: clubId,
          autor: 'cliente',
          autor_nombre: newConv.cliente?.nombre,
          texto: payload.consulta,
          hora,
          canal: payload.canal,
          created_at: new Date().toISOString(),
        },
        {
          id: `msg-out-${Date.now() + 1}`,
          conversacion_id: convId,
          club_id: clubId,
          autor: 'IA',
          autor_nombre: ds.ajustes_del_agente.nombre_agente,
          texto: aiReply,
          hora,
          canal: payload.canal,
          created_at: new Date().toISOString(),
        },
      ],
      acciones_pendientes: [
        {
          id: newPendingId,
          conversacion_id: convId,
          club_id: clubId,
          tipo: 'crear_reserva',
          titulo: `Pre-reserva · ${courtLabel}`,
          resumen: `Bloquear ${courtLabel} hoy a las 20:00 (90 min${rateLabel ? ` · ${rateLabel}` : ''}) para ${newConv.cliente?.nombre}.`,
          courtId: firstCourt?.id,
          courtName: courtLabel,
          fecha: todayIso,
          horaInicio: '20:00',
          duracionMin: 90,
          importe: pricing90?.totalPrice,
          status: 'pendiente',
        },
        ...ds.acciones_pendientes,
      ],
      registro_actividad: appendLog(ds, tt('ai.log.newThread'), `${newConv.cliente?.nombre} · ${payload.canal}`),
    }));
    setActiveConversationId(convId);
    triggerDemoToast(tt('ai.toast.threadAddedTitle'), tt('ai.toast.threadAddedDesc'), 'success');
  };

  const handleSendStaffReply = (convId: string, text: string) => {
    const conv = currentDataset.conversaciones.find((c) => c.id === convId);
    if (!conv) return;
    const msg = buildLocalOutboundMessage(
      convId,
      {
        club_id: clubId,
        canal: conv.canal,
        id_externo: conv.id_externo,
        texto: text,
        autor: 'persona',
      },
      currentUser.name
    );
    updateClubDataset((ds) => ({
      ...ds,
      mensajes: [...ds.mensajes, msg],
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              ia_pausada: true,
              ultimo_mensaje: text,
              ultima_actividad_label: tt('ai.now'),
              ultima_actividad: new Date().toISOString(),
            }
          : c
      ),
    }));
  };

  const handleCreateBookingFromConv = (conv: AiConversacion) => {
    openNewBookingSheet(
      {
        venueId: conv.sede_id,
        customerId: conv.cliente?.id,
        customerName: conv.anonimizada ? undefined : conv.cliente?.nombre,
      },
      { syncAgendaDate: false }
    );
  };

  const handleViewCustomerProfile = (customerId: string) => {
    navigateToPlayerProfile(customerId, 'ai_agent');
  };

  // Acciones de Ajustes y Conocimiento
  const handleToggleChannelActive = (canal: AiChannelId) => {
    if (!canManageSettings) return;
    const currentChannel = currentDataset.canales.find((ch) => ch.canal === canal);
    if (!currentChannel || currentChannel.estado !== 'conectado') {
      triggerDemoToast(
        tt('ai.set.chDisconnected'),
        tt('ai.set.guideStatus'),
        'info'
      );
      return;
    }
    updateClubDataset((ds) => {
      const target = ds.canales.find((ch) => ch.canal === canal);
      if (!target || target.estado !== 'conectado') return ds;
      const nextActive = !target.activo;
      return {
        ...ds,
        canales: ds.canales.map((ch) =>
          ch.canal === canal ? { ...ch, activo: nextActive } : ch
        ),
        registro_actividad: appendLog(
          ds,
          `${nextActive ? 'Activó' : 'Pausó'} canal ${target.nombre || canal}`,
          'Cambio en disponibilidad del canal (Demo).'
        ),
      };
    });
  };

  const handleUpdateAjustes = (
    updates: Partial<ClubAiAgentDataset['ajustes_del_agente']>,
    logLabel: string
  ) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      ajustes_del_agente: {
        ...ds.ajustes_del_agente,
        ...updates,
        updated_at: nowTimeLabel(),
        updated_by: currentUser.name,
      },
      registro_actividad: appendLog(ds, logLabel, tt('ai.log.settingsUpdated')),
    }));
    triggerDemoToast(tt('ai.toast.settingsSaved'), logLabel, 'success');
  };

  const handleAddKnowledge = (item: {
    categoria: AiKnowledgeCategory;
    titulo: string;
    contenido: string;
  }) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conocimiento: [
        {
          id: `know-${Date.now()}`,
          club_id: clubId,
          categoria: item.categoria,
          titulo: item.titulo,
          contenido: item.contenido,
          updated_at: nowTimeLabel(),
          updated_by: currentUser.name,
          isDemo: true,
        },
        ...ds.conocimiento,
      ],
      registro_actividad: appendLog(
        ds,
        tt('ai.toast.kbAddedTitle'),
        `"${item.titulo}" (${item.categoria}).`
      ),
    }));
    triggerDemoToast(tt('ai.toast.kbAddedTitle'), tt('ai.toast.kbAddedDesc'), 'success');
  };

  const handleUpdateKnowledge = (
    id: string,
    updates: { categoria: AiKnowledgeCategory; titulo: string; contenido: string }
  ) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conocimiento: ds.conocimiento.map((k) =>
        k.id === id
          ? {
              ...k,
              ...updates,
              updated_at: nowTimeLabel(),
              updated_by: currentUser.name,
            }
          : k
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.toast.kbUpdatedTitle'),
        updates.titulo
      ),
    }));
    triggerDemoToast(tt('ai.toast.kbUpdatedTitle'), tt('ai.toast.kbUpdatedDesc'), 'success');
  };

  const handleDeleteKnowledge = (id: string) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => {
      const target = ds.conocimiento.find((k) => k.id === id);
      return {
        ...ds,
        conocimiento: ds.conocimiento.filter((k) => k.id !== id),
        registro_actividad: appendLog(
          ds,
          tt('ai.set.kbDeleteAria'),
          target ? target.titulo : id
        ),
      };
    });
  };

  // Revisión y calidad -> Corregir respuesta y guardar en conocimiento
  const handleCorrectResponse = (
    reviewId: string,
    categoria: AiKnowledgeCategory,
    titulo: string,
    contenido: string
  ) => {
    if (!canManageSettings) return;
    const newKnowledgeId = `know-${Date.now()}`;
    updateClubDataset((ds) => ({
      ...ds,
      conocimiento: [
        {
          id: newKnowledgeId,
          club_id: clubId,
          categoria,
          titulo,
          contenido,
          updated_at: nowTimeLabel(),
          updated_by: currentUser.name,
          isDemo: true,
        },
        ...ds.conocimiento,
      ],
      para_revisar: ds.para_revisar.map((item) =>
        item.id === reviewId
          ? {
              ...item,
              estado: 'corregida',
              correccion_aplicada: contenido,
              conocimiento_id: newKnowledgeId,
            }
          : item
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.toast.correctedTitle'),
        titulo
      ),
    }));
    triggerDemoToast(
      tt('ai.toast.correctedTitle'),
      tt('ai.toast.correctedDesc'),
      'success'
    );
  };

  // Privacidad -> aviso, anonimizar o borrar conversación
  const handleUpdatePrivacyNotice = (enabled: boolean, text: string) => {
    handleUpdateAjustes(
      {
        mostrar_aviso_privacidad: enabled,
        aviso_privacidad_primer_mensaje: text,
      },
      tt('ai.toast.settingsSaved')
    );
  };

  const handleAnonymizeConversation = (convId: string) => {
    if (!canManageSettings) return;
    const anonName = tt('ai.anonUser');
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              anonimizada: true,
              id_externo: 'anonimizado',
              cliente: {
                nombre: anonName,
                esSocio: false,
              },
            }
          : c
      ),
      mensajes: ds.mensajes.map((m) =>
        m.conversacion_id === convId && m.autor === 'cliente'
          ? { ...m, autor_nombre: anonName }
          : m
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.toast.anonTitle'),
        convId
      ),
    }));
    triggerDemoToast(
      tt('ai.toast.anonTitle'),
      tt('ai.toast.anonDesc'),
      'info'
    );
  };

  const handleDeleteConversation = (convId: string) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.filter((c) => c.id !== convId),
      mensajes: ds.mensajes.filter((m) => m.conversacion_id !== convId),
      acciones_del_agente: ds.acciones_del_agente.filter(
        (a) => a.conversacion_id !== convId
      ),
      para_revisar: ds.para_revisar.filter(
        (r) => r.conversacion_id !== convId
      ),
      registro_actividad: appendLog(
        ds,
        tt('ai.toast.deletedTitle'),
        convId
      ),
    }));
    if (activeConversationId === convId) {
      setActiveConversationId(null);
    }
    triggerDemoToast(
      tt('ai.toast.deletedTitle'),
      tt('ai.toast.deletedDesc'),
      'info'
    );
  };

  const subTabs: Array<{ id: AgentSectionTab; label: string; count?: number }> = [
    { id: 'resumen', label: tt('ai.tab.summary') },
    {
      id: 'conversaciones',
      label: tt('ai.tab.conversations'),
      count: summaryScopedConversations.length,
    },
    { id: 'ajustes', label: tt('ai.tab.settings') },
    {
      id: 'calidad',
      label: tt('ai.tab.quality'),
      count: pendingReviewCount > 0 ? pendingReviewCount : undefined,
    },
    { id: 'privacidad', label: tt('ai.tab.privacy') },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* Cabecera unificada */}
      <AdminSectionHeader
        title={tt('ai.title')}
        showVenueChip={false}
        rightSlot={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] shrink-0" />
            <span>
              {currentDataset.ajustes_del_agente.motor_ia === 'ia_propia'
                ? tt('ai.engine.own')
                : tt('ai.engine.setmio')}
            </span>
            <span className="text-[#64748B]">{' '}·{' '}</span>
            <span className="tabular-nums text-[#64748B] dark:text-slate-300">
              {tt(
                liveContext.courtsCount === 1
                  ? 'ai.courtsLiveOne'
                  : 'ai.courtsLiveMany',
                { count: liveContext.courtsCount }
              )}
            </span>
          </span>
        }
      />

      {/* Navegación interna estilo global */}
      <nav aria-label={tt('ai.navAria')}>
        <AdminHorizontalScroll fadeSurface="page" bleedOnMobile activeKey={activeSubTab} trackClassName="flex items-center gap-2">
          {subTabs.map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSubTab(tab.id)}
                className={`${ADMIN_CHIP_BASE} ${
                  isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      isActive
                        ? 'bg-white/20 text-white dark:bg-[#0B1A2D]/15 dark:text-[#0B1A2D]'
                        : 'bg-[#8B5CF6] text-white'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </AdminHorizontalScroll>
      </nav>

      {/* Contenido activo */}
      {activeSubTab === 'resumen' && (
        <AiSummaryTab
          conversaciones={venueScopedConversations}
          activeBookingIds={
            new Set(
              bookings
                .filter((b) => b.status !== 'canceled' && (!b.tenantId || b.tenantId === clubId))
                .map((b) => b.id)
            )
          }
          period={period}
          onChangePeriod={handleChangePeriod}
          selectedChannel={channelFilter}
          onSelectChannel={setChannelFilter}
          waitingCount={waitingForHumanCount}
          liveContext={liveContext}
          onOpenWaitingInbox={() => {
            setStatusFilter('esperando_persona');
            setChannelFilter('all');
            setInboxVenueFilter(scopedVenueKey);
            setInboxDateFilter(period);
            setActiveSubTab('conversaciones');
          }}
          onOpenChannelInInbox={(canal) => {
            setChannelFilter(canal);
            setStatusFilter('all');
            setInboxVenueFilter(scopedVenueKey);
            setInboxDateFilter(period);
            setActiveSubTab('conversaciones');
          }}
        />
      )}

      {activeSubTab === 'conversaciones' && (
        <AiConversationsTab
          canViewConversations={canViewConversations}
          conversaciones={allClubConversations}
          mensajes={currentDataset.mensajes.filter((m) => m.club_id === clubId)}
          acciones={currentDataset.acciones_del_agente.filter(
            (a) => a.club_id === clubId
          )}
          pendingActions={venueScopedPendingActions}
          venues={venues}
          selectedChannelFilter={channelFilter}
          onChangeChannelFilter={setChannelFilter}
          selectedStatusFilter={statusFilter}
          onChangeStatusFilter={setStatusFilter}
          selectedVenueFilter={inboxVenueFilter}
          onChangeVenueFilter={setInboxVenueFilter}
          selectedDateFilter={inboxDateFilter}
          onChangeDateFilter={setInboxDateFilter}
          activeConversationId={activeConversationId}
          onSelectConversation={setActiveConversationId}
          onTakeOver={handleTakeOver}
          onReturnToAi={handleReturnToAi}
          onMarkResolved={handleMarkResolved}
          onSendStaffReply={handleSendStaffReply}
          onCreateBookingFromConv={handleCreateBookingFromConv}
          onViewCustomerProfile={handleViewCustomerProfile}
          onConfirmPendingAction={handleConfirmPendingAction}
          onDiscardPendingAction={handleDiscardPendingAction}
          onCreateInboxThread={handleCreateInboxThread}
        />
      )}

      {activeSubTab === 'ajustes' && (
        <div className="space-y-4">
          {aiSettingsFromChat && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={returnFromAdminAiSettingsToChat}
                className="min-h-[40px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold inline-flex items-center gap-2 transition active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>{tt('ai.backToChat')}</span>
              </button>
            </div>
          )}
          <AiSettingsTab
            canManageSettings={canManageSettings}
            canales={currentDataset.canales.filter((c) => c.club_id === clubId)}
            ajustes={effectiveAjustes}
            conocimiento={derivedKnowledge}
            onToggleChannelActive={handleToggleChannelActive}
            onUpdateAjustes={handleUpdateAjustes}
            onAddKnowledge={handleAddKnowledge}
            onUpdateKnowledge={handleUpdateKnowledge}
            onDeleteKnowledge={handleDeleteKnowledge}
          />
        </div>
      )}

      {activeSubTab === 'calidad' && (
        <AiQualityTab
          canManageSettings={canManageSettings}
          paraRevisar={currentDataset.para_revisar.filter(
            (r) => r.club_id === clubId && venueScopedConvIds.has(r.conversacion_id)
          )}
          registroActividad={currentDataset.registro_actividad.filter(
            (l) => l.club_id === clubId
          )}
          onCorrectResponse={handleCorrectResponse}
        />
      )}

      {activeSubTab === 'privacidad' && (
        <AiPrivacyTab
          canManageSettings={canManageSettings}
          canViewConversations={canViewConversations}
          ajustes={effectiveAjustes}
          conversaciones={allClubConversations}
          onUpdatePrivacyNotice={handleUpdatePrivacyNotice}
          onAnonymizeConversation={handleAnonymizeConversation}
          onDeleteConversation={handleDeleteConversation}
        />
      )}
    </div>
  );
}

export default AdminAIAgent;
