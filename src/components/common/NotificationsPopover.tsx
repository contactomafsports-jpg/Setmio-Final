import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { NotificationItem } from '../../types/database';
import { adminT, localizeAdminDemoText } from '../../lib/adminI18n';
import { getClubThemeCssVars } from '../../lib/clubTheme';
import { canAccessAdminTab, getAdminNavConfig } from '../../lib/adminNavigation';
import { cleanVenueShortName } from '../../lib/bookingStatus';
import {
  buildLiveClubNotifications,
  filterVerifiedDynamicNotifications,
} from '../../lib/clubNotifications';
import {
  Bell,
  CheckCheck,
  Calendar,
  Trophy,
  Info,
  Clock,
  Settings,
  X,
  ExternalLink,
  ArrowRight,
  CreditCard,
  Layers,
  ChevronLeft,
} from 'lucide-react';

interface NotificationsPopoverProps {
  variant?: 'admin' | 'coach' | 'player';
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({ variant = 'admin' }) => {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationsAsRead,
    markSingleNotificationAsRead,
    setCurrentView,
    setAdminTab,
    openBookingDetail,
    openMatchDetail,
    openTournamentDetail,
    setSelectedVenueId,
    adminLanguage,
    currentTenant,
    currentUser,
    isMultiVenue,
    getAccessibleVenues,
    isWhiteLabelPlayerPreview,
    bookings,
    openMatches,
    posTransactions,
    tournaments,
    courts,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
  } = useApp();

  const isWlPlayer = variant === 'player' && isWhiteLabelPlayerPreview;
  const isStandalonePlayer = variant === 'player' && !isWhiteLabelPlayerPreview;
  const navConfig = getAdminNavConfig(
    currentTenant,
    currentUser,
    isMultiVenue,
    getAccessibleVenues(),
    variant === 'admin' || isWlPlayer ? adminLanguage : undefined
  );
  const isClubStaffCoach = variant === 'coach' && currentTenant.type === 'PADEL_CLUB';
  const isIndependentCoach = variant === 'coach' && currentTenant.type === 'COACH';
  const isProAthlete = variant === 'coach' && currentTenant.type === 'PRO_PLAYER';
  const isOrganizer = variant === 'coach' && currentTenant.type === 'TOURNAMENT_ORGANIZER';
  const useAdminChromeSize = variant === 'admin' || isClubStaffCoach || isIndependentCoach || isProAthlete || isOrganizer;
  const useModernChrome = useAdminChromeSize || isWlPlayer || isStandalonePlayer;
  const isClubReception = variant === 'admin' && navConfig.isReception;
  const canOpenSettings =
    variant === 'player' ||
    isIndependentCoach ||
    isProAthlete ||
    isOrganizer ||
    (!isClubStaffCoach && canAccessAdminTab('settings', navConfig));
  const resolveNotifOrigin = (notif: NotificationItem) =>
    (notif.originSection || (
      notif.type === 'booking' ? 'agenda' :
      notif.type === 'match' ? 'matches' :
      notif.type === 'tournament' ? 'tournaments' :
      notif.type === 'payment' ? 'pos_cafe' :
      'agenda'
    )) as any;
  const canJumpToNotification = (notif: NotificationItem) => {
    if (isClubStaffCoach || isIndependentCoach || isProAthlete || isOrganizer || variant === 'player') return false;
    return canAccessAdminTab(resolveNotifOrigin(notif), navConfig);
  };
  const ECONOMIC_METADATA_KEY_RE =
    /tarifa|precio|importe|premio|inscripci|coste|cuota|ingreso|factur|saldo|monedero/i;
  const COACH_HIDDEN_TEXT_RE =
    /cobro|tpv|caja|factur|suscripci|premio|bolsa\s+premios|inscripci[oó]n|\b\d[\d.,]*\s*€|\beur\b/i;
  const PLAYER_HIDDEN_TEXT_RE =
    /arqueo|caja|factur|suscripci|kpi|verifactu|aeat|tpv|proveedor|nómina|nomina|dom[oó]tica|shelly|iot/i;
  const isTodayTimestamp = (ts?: string) => {
    const clean = (ts || '').trim().toLowerCase();
    if (!clean) return false;
    return (
      clean.startsWith('hoy') ||
      clean.startsWith('ahora') ||
      /^hace\s+\d+\s*(min|h)/i.test(clean)
    );
  };
  const getVisibleMetadataEntries = (notif: NotificationItem) => {
    if (!notif.metadata) return [];
    const entries = Object.entries(notif.metadata);
    if (!isClubStaffCoach) return entries;
    return entries.filter(([key, val]) => {
      if (ECONOMIC_METADATA_KEY_RE.test(key)) return false;
      if (/€|\beur\b/i.test(String(val))) return false;
      return true;
    });
  };

  const nt = (key: string, params?: Record<string, string | number>, fallback?: string) =>
    variant === 'admin' || isWlPlayer
      ? adminT(adminLanguage, key, params, fallback)
      : adminT('es', key, params, fallback);
  const normalizePlayerPriceText = (text: string): string => {
    if (!isWlPlayer || !text) return text;
    return text
      .replace(/(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{1,2}))?\s*€/g, (_m, intPart: string, decPart?: string) => {
        const decimals = (decPart || '').padEnd(2, '0');
        return `${intPart},${decimals}\u00A0€`;
      })
      .replace(/€\s*\/\s*(?:jugador|jug\.?)/gi, '€\u00A0/\u00A0jug.')
      .replace(/€\s*\/\s*mes\b/gi, '€\u00A0/\u00A0mes')
      .replace(/€\s*\/\s*h\b/gi, '€\u00A0/\u00A0h');
  };
  const locDemo = (text?: string) => {
    const localized =
      variant === 'admin' || isWlPlayer ? localizeAdminDemoText(text, adminLanguage) : text || '';
    return isWlPlayer ? normalizePlayerPriceText(localized) : localized;
  };

  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'booking' | 'match' | 'system'>('all');
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const [readLiveIds, setReadLiveIds] = useState<Record<string, boolean>>({});
  const [standaloneNotifications, setStandaloneNotifications] = useState<NotificationItem[]>([
    {
      id: 'sp-notif-1',
      title: 'Reserva confirmada en Club Norte Indoor',
      message: 'Pista 3 cubierta reservada para el viernes a las 19:00 (90 min).',
      type: 'booking',
      timestamp: 'Hoy, 10:15',
      read: false,
      originLabel: 'Mis reservas',
      metadata: {
        Club: 'Club Norte Indoor',
        Pista: 'Pista 3 — Panorámica cubierta',
        Horario: 'Viernes, 19:00 – 20:30 (90 min)',
      },
    },
    {
      id: 'sp-notif-2',
      title: 'Resultado validado · +0,04 de nivel',
      message: 'Tu victoria en Atlantic Pádel Club frente a Diego Pardo y Hugo Castro ya figura en tu análisis.',
      type: 'match',
      timestamp: 'Ayer, 21:40',
      read: false,
      originLabel: 'Datos y partidos',
      metadata: {
        Club: 'Atlantic Pádel Club',
        Marcador: '6-4, 7-5',
        Compañero: 'Sofía Vidal',
      },
    },
    {
      id: 'sp-notif-3',
      title: 'Sesión técnica registrada',
      message: 'Entrenamiento de bandeja y salida de pared completado en Ría Sport Center.',
      type: 'match',
      timestamp: 'Hace 2 días',
      read: true,
      originLabel: 'Entrenamientos',
      metadata: {
        Club: 'Ría Sport Center',
        Duración: '60 min',
        Foco: 'Bandeja y salida de pared',
      },
    },
  ]);
  const [independentCoachNotifications, setIndependentCoachNotifications] = useState<NotificationItem[]>([
    {
      id: 'indep-notif-1',
      title: 'Clase confirmada · Mateo Álvarez',
      message: 'Sesión de volea ofensiva hoy a las 17:30 en Pista central · Centro Atlántico.',
      type: 'booking',
      timestamp: 'Hoy, 09:40',
      read: false,
      originLabel: 'Clases',
      metadata: {
        Alumno: 'Mateo Álvarez',
        Modalidad: 'Individual · 60 min',
        Ubicación: 'Pista central · Centro Atlántico',
      },
    },
    {
      id: 'indep-notif-2',
      title: 'Bono pendiente de cobro',
      message: 'Sofía Castro tiene pendiente el Bizum del Bono 5 clases base (190 €).',
      type: 'payment',
      timestamp: 'Hoy, 08:15',
      read: false,
      originLabel: 'Bonos y pagos',
      metadata: {
        Alumno: 'Sofía Castro',
        Importe: '190 €',
        Método: 'Bizum',
      },
    },
    {
      id: 'indep-notif-3',
      title: 'Renovación sugerida de bono',
      message: 'Diego Pardo ha agotado su Bono 4 sesiones pareja.',
      type: 'system',
      timestamp: 'Ayer, 20:10',
      read: true,
      originLabel: 'Bonos y pagos',
      metadata: {
        Alumno: 'Diego Pardo',
        Estado: '0 sesiones restantes',
      },
    },
  ]);
  const [athleteNotifications, setAthleteNotifications] = useState<NotificationItem[]>([
    {
      id: 'ath-notif-1',
      title: 'Convocatoria confirmada · FIP Platinum Milano',
      message: 'Cuadro principal publicado para la gira europea. Debut confirmado en pista central.',
      type: 'tournament',
      timestamp: 'Hoy, 10:20',
      read: false,
      originLabel: 'Calendario',
      metadata: {
        Torneo: 'FIP Platinum Milano',
        Fase: 'Cuadro principal',
      },
    },
    {
      id: 'ath-notif-2',
      title: 'Bloque físico y víbora de ataque',
      message: 'Sesión técnica programada con Héctor Salgado para preparar Premier Padel P2 Lisboa.',
      type: 'booking',
      timestamp: 'Hoy, 08:50',
      read: false,
      originLabel: 'Calendario',
      metadata: {
        Entrenador: 'Héctor Salgado',
        Objetivo: 'Potencia en remate y víbora',
      },
    },
    {
      id: 'ath-notif-3',
      title: 'Entrega de patrocinador próxima',
      message: 'Bullpadel solicita el material audiovisual de pretemporada antes de cierre de mes.',
      type: 'system',
      timestamp: 'Ayer, 18:30',
      read: true,
      originLabel: 'Patrocinadores',
      metadata: {
        Marca: 'Bullpadel',
        Acción: 'Reels y sesión fotográfica',
      },
    },
  ]);
  const [organizerNotifications, setOrganizerNotifications] = useState<NotificationItem[]>([
    {
      id: 'org-notif-1',
      title: 'Nueva inscripción confirmada',
      message: 'Nueva pareja inscrita en Open Rías Baixas 2027 (1ª Masculina).',
      type: 'tournament',
      timestamp: 'Hoy, 11:05',
      read: false,
      originLabel: 'Inscripciones',
      metadata: {
        Prueba: 'Open Rías Baixas 2027',
        Categoría: '1ª Masculina',
        Estado: 'Confirmada',
      },
    },
    {
      id: 'org-notif-2',
      title: 'Cuotas pendientes de revisión',
      message: 'Revisa los comprobantes pendientes de Prueba Ciudad de A Coruña antes del cierre de cuadro.',
      type: 'payment',
      timestamp: 'Hoy, 09:10',
      read: false,
      originLabel: 'Inscripciones',
      metadata: {
        Prueba: 'Prueba Ciudad de A Coruña',
        Acción: 'Validar transferencias',
      },
    },
    {
      id: 'org-notif-3',
      title: 'Patrocinio en negociación',
      message: 'Banca Norte ha revisado la propuesta de presencia principal en el circuito.',
      type: 'system',
      timestamp: 'Ayer, 17:45',
      read: true,
      originLabel: 'Patrocinadores',
      metadata: {
        Marca: 'Banca Norte',
        Circuito: 'Circuito Galego Pádel Tour',
      },
    },
  ]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const scopedVenueKey =
    variant === 'admin' || isClubStaffCoach
      ? isConsolidatedView
        ? 'all'
        : selectedVenueId || 'all'
      : 'all';
  const activeVenueLabel = isConsolidatedView
    ? nt('notif.allVenues', undefined, 'Todas las sedes')
    : cleanVenueShortName(selectedVenue?.shortName || selectedVenue?.name, selectedVenueId);

  const usesLiveClubFeed = variant === 'admin' || isClubStaffCoach || isWlPlayer;

  const liveClubNotifications = React.useMemo(() => {
    if (!usesLiveClubFeed) return [];
    const generated = buildLiveClubNotifications({
      tenantId: currentTenant.id,
      bookings,
      openMatches,
      posTransactions,
      tournaments,
      courts,
      venues,
      scopedVenueKey,
    });
    const verifiedDynamic = filterVerifiedDynamicNotifications(notifications, {
      bookings,
      openMatches,
      posTransactions,
      tournaments,
      scopedVenueKey,
    });
    const dynamicTargetIds = new Set(
      verifiedDynamic.map((n) => n.targetId).filter(Boolean)
    );
    const dedupedGenerated = generated.filter(
      (n) => !n.targetId || !dynamicTargetIds.has(n.targetId)
    );
    return [...verifiedDynamic, ...dedupedGenerated].map((n) => ({
      ...n,
      read: n.read || Boolean(readLiveIds[n.id]),
    }));
  }, [
    usesLiveClubFeed,
    currentTenant.id,
    bookings,
    openMatches,
    posTransactions,
    tournaments,
    courts,
    venues,
    scopedVenueKey,
    notifications,
    readLiveIds,
  ]);

  const sourceNotifications = isStandalonePlayer
    ? standaloneNotifications
    : isIndependentCoach
    ? independentCoachNotifications
    : isProAthlete
    ? athleteNotifications
    : isOrganizer
    ? organizerNotifications
    : liveClubNotifications;

  const visibleNotifications = sourceNotifications
    .filter((item, index, self) => self.findIndex((n) => n.id === item.id) === index)
    .filter((item) => {
      const combinedText = `${item.title} ${item.message} ${item.originLabel || ''}`;
      if (
        item.type === 'system' &&
        /dom[oó]tica|shelly|iot|rel[eé]/i.test(combinedText)
      ) {
        return false;
      }

      if (isClubStaffCoach) {
        const origin = resolveNotifOrigin(item);
        if (item.type === 'payment') return false;
        if (
          origin === 'pos_cafe' ||
          origin === 'invoicing' ||
          origin === 'subscription' ||
          origin === 'settings' ||
          origin === 'shop'
        ) {
          return false;
        }
        if (COACH_HIDDEN_TEXT_RE.test(combinedText)) return false;
        if (item.type === 'tournament') {
          const metaText = Object.entries(item.metadata || {})
            .map(([k, v]) => `${k} ${v}`)
            .join(' ');
          if (/premio|€|eur|inscripci/i.test(metaText)) return false;
        }
      }

      if (isWlPlayer) {
        if (PLAYER_HIDDEN_TEXT_RE.test(combinedText)) return false;
        const origin = resolveNotifOrigin(item);
        if (origin === 'invoicing' || origin === 'subscription' || origin === 'settings' || origin === 'staff' || origin === 'pos_cafe') {
          return false;
        }
      }

      if (isClubReception) {
        const origin = resolveNotifOrigin(item);
        if (!isTodayTimestamp(item.timestamp)) return false;
        const allowedReceptionOrigins = new Set([
          'agenda',
          'all_bookings',
          'matches',
          'pos_cafe',
          'customers',
        ]);
        if (!allowedReceptionOrigins.has(origin)) return false;
        if (item.type === 'tournament') return false;
      }

      return true;
    });

  const visibleUnreadCount = visibleNotifications.filter((n) => !n.read).length;

  const filteredNotifications = visibleNotifications.filter((item) => {
    if (filterType === 'all') return true;
    if (filterType === 'booking') return item.type === 'booking';
    if (filterType === 'match') return item.type === 'match' || item.type === 'tournament';
    if (filterType === 'system') return item.type === 'system';
    return true;
  });

  const handleOpenPreferences = () => {
    setIsOpen(false);
    if (variant === 'player') {
      setCurrentView('player');
      if (typeof window !== 'undefined') {
        const target = isWlPlayer
          ? '/jugador/perfil/notificaciones'
          : '/app/mas/notificaciones';
        window.history.pushState(null, '', target);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    } else if (isIndependentCoach) {
      setCurrentView('coach');
      if (typeof window !== 'undefined') {
        const base = window.location.pathname.startsWith('/p/')
          ? `/p/${currentTenant.slug}/profesor/ajustes`
          : `/club/${currentTenant.slug}/profesor/ajustes`;
        window.history.pushState(null, '', base);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    } else if (isProAthlete || isOrganizer) {
      setCurrentView('admin');
      if (typeof window !== 'undefined') {
        const base = window.location.pathname.startsWith('/p/')
          ? `/p/${currentTenant.slug}/gestion/perfil`
          : `/club/${currentTenant.slug}/gestion/perfil`;
        window.history.pushState(null, '', base);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    } else {
      setCurrentView('admin');
      setAdminTab('settings');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/admin/ajustes/notificaciones');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
  };

  useEffect(() => {
    if (!selectedNotification) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedNotification(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNotification]);

  const getIconForType = (type: NotificationItem['type']) => {
    if (isWlPlayer) {
      switch (type) {
        case 'booking':
          return <Calendar className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />;
        case 'match':
        case 'tournament':
          return <Trophy className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />;
        case 'payment':
          return <CreditCard className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />;
        case 'system':
        default:
          return <Info className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />;
      }
    }
    if (isStandalonePlayer) {
      switch (type) {
        case 'booking':
          return <Calendar className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD]" />;
        case 'match':
        case 'tournament':
          return <Trophy className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229]" />;
        case 'payment':
          return <CreditCard className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD]" />;
        case 'system':
        default:
          return <Info className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD]" />;
      }
    }
    switch (type) {
      case 'booking':
        return <Calendar className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />;
      case 'match':
      case 'tournament':
        return <Trophy className="w-4 h-4 text-[#8B5CF6]" />;
      case 'payment':
        return <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-sky-400" />;
      case 'system':
      default:
        return <Info className="w-4 h-4 text-[#8B5CF6]" />;
    }
  };

  const getTypeLabel = (type: NotificationItem['type']) => {
    if (isProAthlete) {
      switch (type) {
        case 'booking':
          return 'Entrenamiento';
        case 'match':
          return 'Partido';
        case 'tournament':
          return 'Torneo';
        case 'payment':
          return 'Patrocinio';
        case 'system':
        default:
          return 'Patrocinio';
      }
    }
    if (isOrganizer) {
      switch (type) {
        case 'booking':
          return 'Agenda';
        case 'match':
          return 'Cuadro';
        case 'tournament':
          return 'Inscripción';
        case 'payment':
          return 'Cuotas';
        case 'system':
        default:
          return 'Patrocinio';
      }
    }
    switch (type) {
      case 'booking':
        return nt('notif.type.booking');
      case 'match':
        return nt('notif.type.match');
      case 'tournament':
        return nt('notif.type.tournament');
      case 'payment':
        return nt('notif.type.payment');
      case 'system':
      default:
        return nt('notif.type.system');
    }
  };

  const getTypeBadgeClasses = (type: NotificationItem['type']) => {
    if (isWlPlayer) {
      return 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] border border-[var(--club-emphasis-light)]/20 dark:border-[var(--club-emphasis-dark)]/30';
    }
    switch (type) {
      case 'booking':
        return 'bg-[#F0FCCF] dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/40';
      case 'match':
      case 'tournament':
      case 'system':
        return 'bg-[#EDE9FE] dark:bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#C4B5FD] border border-[#8B5CF6]/30';
      case 'payment':
      default:
        return 'bg-slate-100 dark:bg-white/[0.08] text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-white/10';
    }
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    if (isStandalonePlayer) {
      setStandaloneNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
    } else if (isIndependentCoach) {
      setIndependentCoachNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
    } else if (isProAthlete) {
      setAthleteNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
    } else if (isOrganizer) {
      setOrganizerNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
    } else {
      setReadLiveIds((prev) => ({ ...prev, [notif.id]: true }));
      if (markSingleNotificationAsRead && !notif.id.startsWith('live-')) {
        markSingleNotificationAsRead(notif.id);
      }
      if (variant === 'admin' && canJumpToNotification(notif) && notif.targetId) {
        setIsOpen(false);
        handleDirectAction(notif);
        return;
      }
    }
    setSelectedNotification({ ...notif, read: true });
    setIsOpen(false);
  };

  const handleMarkAllRead = () => {
    if (isStandalonePlayer) {
      setStandaloneNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } else if (isIndependentCoach) {
      setIndependentCoachNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } else if (isProAthlete) {
      setAthleteNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } else if (isOrganizer) {
      setOrganizerNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } else {
      setReadLiveIds((prev) => {
        const next = { ...prev };
        visibleNotifications.forEach((n) => {
          next[n.id] = true;
        });
        return next;
      });
      markNotificationsAsRead();
    }
  };

  const handleDirectAction = (notif: NotificationItem) => {
    setSelectedNotification(null);
    setCurrentView('admin');

    // Switch venue filter if the target item belongs to a different venue
    if (
      notif.venueId &&
      !isConsolidatedView &&
      selectedVenueId !== 'all' &&
      notif.venueId !== selectedVenueId &&
      setSelectedVenueId
    ) {
      setSelectedVenueId(notif.venueId);
    }

    const origin = resolveNotifOrigin(notif);
    const targetId = notif.targetId;
    const isPRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/p/');
    const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;

    if (targetId) {
      if ((origin === 'agenda' || origin === 'all_bookings' || notif.type === 'booking') && bookings.some((b) => b.id === targetId)) {
        openBookingDetail(targetId, origin === 'all_bookings' ? 'all_bookings' : 'agenda');
        return;
      }
      if ((origin === 'matches' || notif.type === 'match') && openMatches.some((m) => m.id === targetId)) {
        openMatchDetail(targetId, 'matches');
        return;
      }
      if ((origin === 'tournaments' || notif.type === 'tournament') && tournaments.some((t) => t.id === targetId)) {
        openTournamentDetail(targetId, { returnTab: 'tournaments' });
        return;
      }
      if (origin === 'pos_cafe' || notif.type === 'payment') {
        setAdminTab('pos_cafe');
        if (typeof window !== 'undefined') {
          window.history.pushState(null, '', `${prefix}/gestion/tpv/pagos?tx=${encodeURIComponent(targetId)}`);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
        return;
      }
    }

    const tabPathMap: Record<string, string> = {
      agenda: `${prefix}/gestion/reservas`,
      all_bookings: `${prefix}/gestion/reservas/todas`,
      matches: `${prefix}/gestion/partidas`,
      pos_cafe: `${prefix}/gestion/tpv`,
      tournaments: `${prefix}/gestion/competiciones`,
      courts_management: `${prefix}/gestion/pistas`,
      customers: `${prefix}/gestion/clientes`,
      academy: `${prefix}/gestion/escuela`,
      settings: `${prefix}/gestion/ajustes`,
      staff: `${prefix}/gestion/profesores`,
    };

    setAdminTab(origin);

    if (typeof window !== 'undefined' && tabPathMap[origin]) {
      window.history.pushState(null, '', tabPathMap[origin]);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const getActionInfo = (notif: NotificationItem) => {
    const origin = notif.originSection || (
      notif.type === 'booking' ? 'agenda' :
      notif.type === 'match' ? 'matches' :
      notif.type === 'tournament' ? 'tournaments' :
      notif.type === 'payment' ? 'pos_cafe' :
      'agenda'
    );

    switch (origin) {
      case 'agenda':
        return { label: nt('notif.action.agenda'), sectionName: nt('notif.section.agenda') };
      case 'all_bookings':
        return { label: nt('notif.action.all_bookings'), sectionName: nt('notif.section.all_bookings') };
      case 'matches':
        return { label: nt('notif.action.matches'), sectionName: nt('notif.section.matches') };
      case 'pos_cafe':
        return { label: nt('notif.action.pos_cafe'), sectionName: nt('notif.section.pos_cafe') };
      case 'tournaments':
        return { label: nt('notif.action.tournaments'), sectionName: nt('notif.section.tournaments') };
      case 'courts_management':
        return { label: nt('notif.action.courts_management'), sectionName: nt('notif.section.courts_management') };
      case 'customers':
        return { label: nt('notif.action.customers'), sectionName: nt('notif.section.customers') };
      case 'academy':
        return { label: nt('notif.action.academy'), sectionName: nt('notif.section.academy') };
      case 'settings':
        return { label: nt('notif.action.settings'), sectionName: nt('notif.section.settings') };
      case 'staff':
        return { label: nt('notif.action.staff'), sectionName: nt('notif.section.staff') };
      default:
        return { label: nt('notif.action.default'), sectionName: nt('notif.section.default') };
    }
  };

  return (
    <>
      <div className="relative shrink-0 overflow-visible" ref={dropdownRef}>
        {/* Botón Campana con Badge siempre visible sin recorte al hacer scroll */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`relative overflow-visible ${
            useAdminChromeSize ? 'w-11 h-11' : isWlPlayer || isStandalonePlayer ? 'w-10 h-10' : 'w-8 h-8 sm:w-8.5 sm:h-8.5'
          } flex items-center justify-center shrink-0 rounded-full text-[#0B1A2D] dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer`}
          title={nt('notif.centerTitle')}
          aria-label={nt('notif.openAria')}
          aria-expanded={isOpen}
        >
          <Bell className={`${useModernChrome ? 'w-[18px] h-[18px]' : 'w-4 h-4'} shrink-0 text-[#0B1A2D] dark:text-slate-200`} />
          {visibleUnreadCount > 0 && (
            <span
              className={`absolute ${
                useAdminChromeSize ? 'top-1 right-1 min-w-[18px] h-[18px] text-[10px]' : '-top-0.5 -right-0.5 min-w-[17px] h-4 text-[9px]'
              } px-1 rounded-full font-black flex items-center justify-center leading-none tabular-nums ring-2 ${
                useAdminChromeSize
                  ? 'ring-[#F5F7F8] dark:ring-[#0B1A2D]'
                  : 'ring-white dark:ring-[#0B1A2D]'
              } shadow-2xs pointer-events-none ${
                isWlPlayer
                  ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                  : isStandalonePlayer
                    ? 'bg-[#7C3AED] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'bg-[#B7F229] text-[#0B1A2D]'
              }`}
            >
              {visibleUnreadCount > 9 ? '9+' : visibleUnreadCount}
            </span>
          )}
        </button>

        {/* Desplegable de Avisos Recientes (Ajustado para no cortarse en móvil) */}
        {isOpen && (
          <>
            {/* Mobile Backdrop Overlay para cerrar y evitar desbordamiento */}
            <div
              className="sm:hidden fixed inset-0 bg-slate-950/40 z-40 backdrop-blur-2xs animate-in fade-in duration-100"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            <div className={`fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-96 max-w-sm sm:max-w-none max-h-[calc(100dvh-5.5rem)] ${useModernChrome ? 'rounded-[22px]' : 'rounded-2xl'} bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl p-0 z-50 animate-in fade-in-50 zoom-in-95 duration-100 text-xs overflow-hidden flex flex-col`}>
            {/* Header */}
            <div className="p-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between bg-[#F5F7F8]/80 dark:bg-[#071220]/60 shrink-0">
              <div className="flex items-center gap-2">
                <div
                  className={`p-1.5 rounded-lg ${
                    isWlPlayer
                      ? 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                      : isStandalonePlayer
                        ? 'bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#C4B5FD]'
                        : 'bg-[#F0FCCF] dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#0B1A2D] dark:text-white leading-none">
                    {nt('notif.title')}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {visibleUnreadCount > 0
                      ? nt(visibleUnreadCount === 1 ? 'notif.unreadOne' : 'notif.unreadMany', {
                          count: visibleUnreadCount,
                        })
                      : nt('notif.allCaughtUp')}
                    {variant === 'admin' && activeVenueLabel ? ` · ${activeVenueLabel}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {visibleUnreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className={`px-2.5 py-1 ${useModernChrome ? 'rounded-full min-h-[36px]' : 'rounded-lg'} text-[10px] font-bold ${
                      isWlPlayer
                        ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                        : isStandalonePlayer
                          ? 'text-[#7C3AED] dark:text-[#B7F229]'
                          : 'text-[#0B1A2D] dark:text-[#B7F229]'
                    } hover:bg-slate-100 dark:hover:bg-white/[0.06] transition flex items-center gap-1 cursor-pointer`}
                    title={nt('notif.markAllReadTitle')}
                  >
                    <CheckCheck className="w-3 h-3" />
                    <span className="hidden sm:inline">{nt('notif.markAllRead')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={nt('notif.closeAria')}
                  className={`${useModernChrome ? 'w-10 h-10 rounded-full flex items-center justify-center' : 'p-1 rounded-lg'} text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filtros rápidos */}
            <div className="px-3 py-2 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-1.5 overflow-x-auto bg-white dark:bg-[#0E2239] shrink-0">
              {[
                { id: 'all', label: nt('notif.filter.all') },
                { id: 'booking', label: nt('notif.filter.booking') },
                { id: 'match', label: nt('notif.filter.match') },
                ...(!isClubStaffCoach && !isClubReception && !isWlPlayer && !isStandalonePlayer
                  ? [{ id: 'system', label: nt('notif.filter.system') }]
                  : []),
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterType(f.id as any)}
                  className={`px-3 py-1 ${useModernChrome ? 'min-h-[36px] rounded-full' : 'rounded-lg'} text-[11px] font-bold transition shrink-0 cursor-pointer ${
                    filterType === f.id
                      ? isWlPlayer
                        ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                        : isStandalonePlayer
                          ? 'bg-[#7C3AED] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Listado de Notificaciones interactivo con Click */}
            <div className="flex-1 max-h-72 overflow-y-auto divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
              {filteredNotifications.length === 0 ? (
                <div className="py-8 text-center text-slate-400 space-y-1">
                  <Bell className="w-6 h-6 mx-auto opacity-30" />
                  <p className="text-xs font-semibold">{nt('notif.empty')}</p>
                </div>
              ) : (
                filteredNotifications.map((notif, index) => (
                  <button
                    key={`${notif.id}-${index}`}
                    type="button"
                    onClick={() => handleNotificationClick(notif)}
                    className={`w-full text-left p-3 transition flex items-start gap-3 hover:bg-slate-100/80 dark:hover:bg-white/[0.06] cursor-pointer ${
                      !notif.read
                        ? isWlPlayer
                          ? 'bg-[var(--club-tint)]/70 dark:bg-[var(--club-accent-tint)]/40'
                          : isStandalonePlayer
                            ? 'bg-[#7C3AED]/[0.05] dark:bg-[#7C3AED]/[0.12]'
                            : 'bg-[#F0FCCF]/40 dark:bg-[#B7F229]/[0.06]'
                        : ''
                    }`}
                  >
                    <div className="mt-0.5 p-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] shrink-0">
                      {getIconForType(notif.type)}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {getTypeLabel(notif.type)}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0">
                          <Clock className="w-2.5 h-2.5" />
                          {notif.timestamp}
                        </span>
                      </div>
                      <h5 className="font-bold text-xs text-[#0B1A2D] dark:text-white leading-tight">
                        {locDemo(notif.title)}
                      </h5>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {locDemo(notif.message)}
                      </p>
                    </div>
                    {!notif.read && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                          isWlPlayer
                            ? 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)]'
                            : isStandalonePlayer
                              ? 'bg-[#7C3AED] dark:bg-[#B7F229]'
                              : 'bg-[#B7F229] ring-2 ring-[#B7F229]/30'
                        }`}
                      />
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Footer: Acceso a Preferencias de Notificación (solo roles autorizados) */}
            {canOpenSettings && (
              <div className="p-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8]/80 dark:bg-[#071220]/60 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={handleOpenPreferences}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 ${useModernChrome ? 'min-h-[44px] rounded-full' : 'rounded-xl'} bg-white dark:bg-white/[0.06] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 ${
                    isWlPlayer
                      ? 'hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] dark:hover:text-[var(--club-emphasis-dark)]'
                      : isStandalonePlayer
                        ? 'hover:border-[#7C3AED] dark:hover:border-[#B7F229] dark:hover:text-[#B7F229]'
                        : 'hover:border-[#B7F229] dark:hover:text-[#B7F229]'
                  } transition text-xs font-bold cursor-pointer shadow-2xs`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>
                    {variant === 'player'
                      ? nt('notif.configurePlayer')
                      : isProAthlete || isOrganizer
                        ? 'Configurar perfil y avisos'
                        : isIndependentCoach
                          ? 'Configurar ajustes'
                          : nt('notif.configureClub')}
                  </span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
      </div>

      {/* ======================================================================
          VISTA / MODAL DETALLE DE NOTIFICACIÓN (PORTAL FULL-VIEWPORT SEGURO)
          ====================================================================== */}
      {selectedNotification &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={isWlPlayer ? getClubThemeCssVars(currentTenant.branding) : undefined}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] bg-slate-950/75 dark:bg-black/80 backdrop-blur-sm overflow-hidden animate-in fade-in duration-150"
            onClick={() => setSelectedNotification(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-detail-title"
          >
            <div
              className="w-full max-w-lg max-h-[calc(100dvh-2rem)] rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Cabecera limpia de Tercer Nivel: Botón < Volver, Título de Sección y Fecha/Estado */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2 bg-white dark:bg-[#0E2239] shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 ${useModernChrome ? 'min-h-[44px] rounded-full' : 'rounded-xl'} bg-[#F5F7F8] hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white transition cursor-pointer shrink-0`}
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>{nt('dialog.back')}</span>
                </button>

                <div className="min-w-0 flex-1 text-center px-1">
                  <div className="text-xs sm:text-sm font-extrabold text-[#0B1A2D] dark:text-white truncate">
                    {nt('notif.detail.title')}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5 truncate">
                    <span>{selectedNotification.timestamp}</span>
                    <span>·</span>
                    <span className={`font-bold ${isWlPlayer ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]' : isStandalonePlayer ? 'text-[#7C3AED] dark:text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'}`}>{nt('notif.detail.read')}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  className={`${useModernChrome ? 'w-11 h-11 rounded-full flex items-center justify-center' : 'p-1.5 rounded-xl'} text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer shrink-0`}
                  title={nt('notif.detail.closeAria')}
                  aria-label={nt('notif.detail.closeAria')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cuerpo con scroll interno seguro */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5 space-y-4">
                {/* Bloque de Título y Categoría */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-white/[0.06] border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                    {getIconForType(selectedNotification.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${getTypeBadgeClasses(
                          selectedNotification.type
                        )}`}
                      >
                        {getTypeLabel(selectedNotification.type)}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{selectedNotification.timestamp}</span>
                      </span>
                    </div>
                    <h3
                      id="notification-detail-title"
                      className="text-base font-black text-[#0B1A2D] dark:text-white mt-1.5 leading-snug break-words"
                    >
                      {locDemo(selectedNotification.title)}
                    </h3>
                  </div>
                </div>

                {/* Mensaje principal */}
                <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed break-words">
                  {locDemo(selectedNotification.message)}
                </div>

                {/* Sección de Origen */}
                <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1.5 shrink-0">
                    <Layers className={`w-3.5 h-3.5 ${isWlPlayer ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]' : 'text-[#8B5CF6]'}`} />
                    <span>{nt('notif.detail.originLabel')}</span>
                  </span>
                  <span className="font-extrabold text-[#0B1A2D] dark:text-white text-right truncate">
                    {selectedNotification.originLabel || getActionInfo(selectedNotification).sectionName}
                  </span>
                </div>

                {/* Metadatos relevantes en cuadrícula */}
                {getVisibleMetadataEntries(selectedNotification).length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                      {nt('notif.detail.metadataTitle')}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {getVisibleMetadataEntries(selectedNotification).map(([key, val]) => (
                        <div
                          key={key}
                          className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col justify-between"
                        >
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">{key}</span>
                          <span className="font-bold text-[#0B1A2D] dark:text-white mt-0.5 break-words tabular-nums">
                            {isWlPlayer ? normalizePlayerPriceText(String(val)) : val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Botones de acción directa */}
              <div className="px-4 sm:px-6 py-3.5 border-t border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] shrink-0 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  className={`w-full sm:w-auto px-5 py-2.5 ${useModernChrome ? 'min-h-[44px] rounded-full' : 'rounded-xl'} bg-[#F5F7F8] hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer text-center`}
                >
                  {nt('dialog.close')}
                </button>

                {canJumpToNotification(selectedNotification) && (
                  <button
                    type="button"
                    onClick={() => handleDirectAction(selectedNotification)}
                    className={`w-full sm:w-auto px-6 py-2.5 ${useAdminChromeSize ? 'min-h-[48px] rounded-full' : 'rounded-xl'} bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-black text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer active:scale-95`}
                  >
                    <span>{getActionInfo(selectedNotification).label}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default NotificationsPopover;
