import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp, INITIAL_VENUES, AllBookingsDatePreset } from '../../context/AppContext';
import { Booking } from '../../types/database';
import { BookingListItem, BookingListItemData } from './BookingListItem';
import {
  Calendar,
  CalendarCheck,
  Clock,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Wallet,
  X,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_SECONDARY,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_SEARCH_INPUT_CLASS,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
} from './AdminUI';
import { getTodayIso } from '../../lib/format';
import {
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminMonthShort,
  formatAdminWeekdayShort,
  getAdminLocaleTag,
} from '../../lib/adminI18n';
import {
  UnifiedBookingStatusCode,
  UnifiedPaymentStatusCode,
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  getBookingStatusFilterOptions,
  getPaymentStatusFilterOptions,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';

interface AllBookingsPageProps {
  onBackToQuadrant?: () => void;
  onOpenNewBookingModal?: () => void;
  isModal?: boolean;
}

const DATE_CHIP_ACTIVE = 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]';

const getLocaleWeekdaysMonday = (lang: string): string[] => {
  const fmt = new Intl.DateTimeFormat(getAdminLocaleTag(lang), { weekday: 'short' });
  // 2026-01-05 is Monday
  return Array.from({ length: 7 }, (_, i) => {
    const raw = fmt.format(new Date(2026, 0, 5 + i, 12, 0, 0)).replace(/\.$/, '');
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  });
};

const addDaysIso = (baseIso: string, deltaDays: number): string => {
  const parts = baseIso.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const toIsoDate = (year: number, monthIndex: number, day: number): string => {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

const formatLocalizedShortDate = (iso: string, lang: string): string => {
  try {
    const parts = iso.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const capWeekday = formatAdminWeekdayShort(lang, d);
    const monthRaw = formatAdminMonthShort(lang, d);
    return `${capWeekday} ${d.getDate()} ${monthRaw}`;
  } catch {
    return formatAdminDate(lang, iso);
  }
};

const formatDayGroupHeader = (
  iso: string,
  todayStr: string,
  tomorrowStr: string,
  lang: string
): string => {
  try {
    const formatted = formatLocalizedShortDate(iso, lang);
    if (iso === todayStr) return `${adminT(lang, 'allBookings.preset.today')} · ${formatted}`;
    if (iso === tomorrowStr) return `${adminT(lang, 'allBookings.preset.tomorrow')} · ${formatted}`;
    return formatted;
  } catch {
    return formatAdminDate(lang, iso);
  }
};

interface BookingDatePickerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string | null;
  todayStr: string;
  initialFocusIso: string;
  onSelectDate: (iso: string) => void;
  lang: string;
}

const BookingDatePickerSheet: React.FC<BookingDatePickerSheetProps> = ({
  isOpen,
  onClose,
  selectedDate,
  todayStr,
  initialFocusIso,
  onSelectDate,
  lang,
}) => {
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const [y, m] = initialFocusIso.split('-').map(Number);
    return { year: y || 2026, month: (m || 1) - 1 };
  });
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const base = selectedDate || initialFocusIso || todayStr;
    const [y, m] = base.split('-').map(Number);
    if (y && m) {
      setViewMonth({ year: y, month: m - 1 });
    }
    setDragOffsetY(0);
  }, [isOpen, selectedDate, initialFocusIso, todayStr]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
    const totalDays = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    // Convert JS Sun=0..Sat=6 -> Mon=0..Sun=6
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push({
        day,
        iso: toIsoDate(viewMonth.year, viewMonth.month, day),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewMonth.year, viewMonth.month]);

  const monthYearLabel = useMemo(() => {
    const d = new Date(viewMonth.year, viewMonth.month, 1);
    return new Intl.DateTimeFormat(getAdminLocaleTag(lang), {
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [viewMonth.year, viewMonth.month, lang]);
  const weekdaysMonday = useMemo(() => getLocaleWeekdaysMonday(lang), [lang]);

  const goPrevMonth = () => {
    setViewMonth((prev) =>
      prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 }
    );
  };

  const goNextMonth = () => {
    setViewMonth((prev) =>
      prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 }
    );
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const delta = (e.touches[0]?.clientY ?? 0) - touchStartYRef.current;
    if (delta > 0) {
      setDragOffsetY(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffsetY > 72) {
      setDragOffsetY(0);
      touchStartYRef.current = null;
      onClose();
      return;
    }
    setDragOffsetY(0);
    touchStartYRef.current = null;
  };

  if (!isOpen) return null;

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={adminT(lang, 'allBookings.pickDate')}
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-[#0B1A2D]/60 dark:bg-[#071220]/75 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        style={dragOffsetY > 0 ? { transform: `translateY(${dragOffsetY}px)` } : undefined}
        className="w-full sm:max-w-[380px] bg-white dark:bg-[#0E2239] border-t sm:border border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] sm:rounded-[24px] shadow-2xl overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200 motion-reduce:animate-none transition-transform"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="cursor-grab active:cursor-grabbing"
        >
          <div className="sm:hidden w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />

          <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
            <h2 className="text-[17px] leading-snug font-bold text-[#0B1A2D] dark:text-white">
              {adminT(lang, 'allBookings.pickDate')}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#E5E7EB]/50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB] dark:hover:bg-[#1A314D] flex items-center justify-center transition cursor-pointer shrink-0"
              aria-label={adminT(lang, 'dialog.close')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label={adminT(lang, 'allBookings.prevMonth')}
              className="w-9 h-9 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#1A314D] inline-flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[14px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              {monthYearLabel}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label={adminT(lang, 'allBookings.nextMonth')}
              className="w-9 h-9 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#1A314D] inline-flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdaysMonday.map((dayName) => (
              <div
                key={dayName}
                className="py-1 text-[11px] font-bold uppercase tracking-wide text-[#64748B] dark:text-white/60"
              >
                {dayName}
              </div>
            ))}

            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-10" />;
              }
              const isToday = cell.iso === todayStr;
              const isSelected = selectedDate === cell.iso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => onSelectDate(cell.iso)}
                  aria-label={formatLocalizedShortDate(cell.iso, lang)}
                  aria-pressed={isSelected}
                  className={`relative h-10 rounded-[12px] text-[13px] tabular-nums inline-flex items-center justify-center transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#B7F229] text-[#0B1A2D] font-extrabold shadow-2xs'
                      : isToday
                        ? 'border border-[#0B1A2D]/45 dark:border-white/45 text-[#0B1A2D] dark:text-white font-bold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#1A314D]'
                        : 'text-[#0B1A2D] dark:text-white font-semibold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#1A314D]'
                  }`}
                >
                  <span>{cell.day}</span>
                  {isToday && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                        isSelected ? 'bg-[#0B1A2D]' : 'bg-[#0B1A2D] dark:bg-white'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};

export const AllBookingsPage: React.FC<AllBookingsPageProps> = ({
  onBackToQuadrant,
}) => {
  const {
    bookings,
    courts,
    customers,
    getAccessibleVenues,
    currentTenant,
    selectedVenueId,
    setSelectedVenueId,
    isConsolidatedView,
    setAdminTab,
    setShouldRestoreAgendaScroll,
    openNewBookingSheet,
    openBookingDetail,
    allBookingsFilters,
    setAllBookingsFilters,
    adminLanguage,
    currentUser,
  } = useApp();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';
  const currency = currentTenant?.currency || 'EUR';
  const bookingStatusOptions = useMemo(() => getBookingStatusFilterOptions(adminLanguage), [adminLanguage]);
  const paymentStatusOptions = useMemo(() => getPaymentStatusFilterOptions(adminLanguage), [adminLanguage]);

  const todayStr = useMemo(() => getTodayIso(), []);
  const tomorrowStr = useMemo(() => addDaysIso(todayStr, 1), [todayStr]);
  const weekEndStr = useMemo(() => addDaysIso(todayStr, 6), [todayStr]);

  const {
    searchTerm,
    courtFilter,
    statusFilter: rawStatusFilter,
    paymentFilter: rawPaymentFilter,
    datePreset,
    customDate,
  } = allBookingsFilters;

  const statusFilter = rawStatusFilter as 'all' | UnifiedBookingStatusCode;
  const paymentFilter = rawPaymentFilter as 'all' | UnifiedPaymentStatusCode;

  const setSearchTerm = (val: string) =>
    setAllBookingsFilters((prev) => ({ ...prev, searchTerm: val }));
  const setCourtFilter = (val: string) =>
    setAllBookingsFilters((prev) => ({ ...prev, courtFilter: val }));
  const setStatusFilter = (val: 'all' | UnifiedBookingStatusCode) =>
    setAllBookingsFilters((prev) => ({ ...prev, statusFilter: val }));
  const setPaymentFilter = (val: 'all' | UnifiedPaymentStatusCode) =>
    setAllBookingsFilters((prev) => ({ ...prev, paymentFilter: val }));
  const setDatePreset = (val: AllBookingsDatePreset) =>
    setAllBookingsFilters((prev) => ({ ...prev, datePreset: val }));
  const setCustomDate = (val: string) =>
    setAllBookingsFilters((prev) => ({ ...prev, customDate: val }));

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isFiltersSheetOpen, setIsFiltersSheetOpen] = useState(false);
  const [draftVenueId, setDraftVenueId] = useState<string>(selectedVenueId);
  const [draftCourtFilter, setDraftCourtFilter] = useState<string>('all');
  const [draftStatusFilter, setDraftStatusFilter] = useState<'all' | UnifiedBookingStatusCode>('all');
  const [draftPaymentFilter, setDraftPaymentFilter] = useState<'all' | UnifiedPaymentStatusCode>('all');
  const [draftDatePreset, setDraftDatePreset] = useState<AllBookingsDatePreset>(datePreset);
  const [draftCustomDate, setDraftCustomDate] = useState<string>(customDate);

  const availableVenues = useMemo(
    () => getAccessibleVenues().filter((v) => v.id !== 'all'),
    [getAccessibleVenues]
  );

  const scopedVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : availableVenues[0]?.id || 'venue-san-mateo';

  const effectiveDraftVenueId = isReception
    ? (draftVenueId && draftVenueId !== 'all' ? draftVenueId : scopedVenueId)
    : draftVenueId;

  const draftAvailableCourts = useMemo(() => {
    const ordered = [...courts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (!isReception && effectiveDraftVenueId === 'all') return ordered;
    return ordered.filter(
      (c) => c.venueId === effectiveDraftVenueId || (!c.venueId && effectiveDraftVenueId === 'venue-san-mateo')
    );
  }, [courts, effectiveDraftVenueId, isReception]);

  const availableCourts = useMemo(() => {
    const ordered = [...courts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (!isReception && (isConsolidatedView || selectedVenueId === 'all')) {
      return ordered;
    }
    const targetVenueId = isReception ? scopedVenueId : selectedVenueId;
    return ordered.filter(
      (c) => c.venueId === targetVenueId || (!c.venueId && targetVenueId === 'venue-san-mateo')
    );
  }, [courts, selectedVenueId, isConsolidatedView, isReception, scopedVenueId]);

  useEffect(() => {
    if (courtFilter !== 'all' && !availableCourts.some((c) => c.id === courtFilter)) {
      setAllBookingsFilters((prev) => ({ ...prev, courtFilter: 'all' }));
    }
  }, [selectedVenueId, availableCourts, courtFilter, setAllBookingsFilters]);

  useEffect(() => {
    if (draftCourtFilter !== 'all' && !draftAvailableCourts.some((c) => c.id === draftCourtFilter)) {
      setDraftCourtFilter('all');
    }
  }, [draftVenueId, draftAvailableCourts, draftCourtFilter]);

  useEffect(() => {
    if (!isFiltersSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFiltersSheetOpen(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEscape);
    };
  }, [isFiltersSheetOpen]);

  const openFiltersSheet = () => {
    setDraftVenueId(selectedVenueId);
    setDraftCourtFilter(courtFilter);
    setDraftStatusFilter(statusFilter);
    setDraftPaymentFilter(paymentFilter);
    setDraftDatePreset(datePreset);
    setDraftCustomDate(customDate);
    setIsFiltersSheetOpen(true);
  };

  const handleApplySheetFilters = () => {
    setSelectedVenueId(isReception ? scopedVenueId : draftVenueId);
    setAllBookingsFilters((prev) => ({
      ...prev,
      courtFilter: draftCourtFilter,
      statusFilter: draftStatusFilter,
      paymentFilter: draftPaymentFilter,
      datePreset: draftDatePreset,
      customDate: draftCustomDate,
    }));
    setIsFiltersSheetOpen(false);
  };

  const handleClearSheetFilters = () => {
    setDraftVenueId(isReception ? scopedVenueId : 'all');
    setDraftCourtFilter('all');
    setDraftStatusFilter('all');
    setDraftPaymentFilter('all');
    setDraftDatePreset('all');
    setDraftCustomDate(todayStr);
  };

  const handleGoToAgenda = () => {
    setShouldRestoreAgendaScroll(true);
    setAdminTab('agenda');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath('/gestion/reservas', currentTenant.slug));
    }
    onBackToQuadrant?.();
  };

  const handleOpenNewBooking = () => {
    openNewBookingSheet(
      {
        date:
          datePreset === 'tomorrow'
            ? tomorrowStr
            : datePreset === 'custom' && customDate
            ? customDate
            : todayStr,
        venueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
        courtId: courtFilter !== 'all' ? courtFilter : undefined,
      },
      { syncAgendaDate: false }
    );
  };

  const mapBookingToItemData = (b: Booking): BookingListItemData => {
    const startHm = b.startTime?.split('T')[1]?.slice(0, 5) || '';
    const endHm = b.endTime?.split('T')[1]?.slice(0, 5) || '';
    const timeSlot = endHm ? `${startHm}–${endHm}` : startHm;
    const court = courts.find((c) => c.id === b.courtId);
    const resolvedVenueId = b.venueId || court?.venueId || 'venue-san-mateo';
    const bStatus = resolveBookingStatus(b, Date.now(), adminLanguage);
    const pStatus = resolvePaymentStatus(b, adminLanguage);

    return {
      id: b.id,
      venueId: resolvedVenueId,
      venueName: b.venueName,
      venueShortName: cleanVenueShortName(b.venueShortName || b.venueName, resolvedVenueId),
      courtId: b.courtId,
      courtName: cleanCourtDisplayName(b.courtName || court?.name, adminLanguage),
      startTime: b.startTime,
      endTime: b.endTime,
      timeSlot,
      creatorName: b.creatorName,
      creatorPhone: '+34 611 22 33 44',
      creatorMemberNum: `${adminT(adminLanguage, 'dialog.member')} #SM-408`,
      totalPrice: b.totalPrice,
      status: bStatus.label,
      bookingStatusCode: b.status,
      paymentStatus: pStatus.code,
      category: b.category || (b.isSplitPayment ? 'match' : 'private'),
      title:
        b.title ||
        (b.isSplitPayment
          ? adminT(adminLanguage, 'dialog.category.match')
          : adminT(adminLanguage, 'agenda.drawer.defaultBookingTitle', {
              court: cleanCourtDisplayName(b.courtName || court?.name, adminLanguage),
            })),
      sport: adminT(adminLanguage, 'agenda.drawer.sportDefault'),
      mode: b.mode || 'competitive',
      gender: b.gender || 'mixed',
      participants: b.participants?.map((p) => {
        const pCustomer = customers.find((c) => c.name.toLowerCase() === p.name.toLowerCase());
        return {
          name: p.name,
          level: p.level ?? pCustomer?.level,
          paid: p.paid,
          amount: p.amount,
          statusText: p.paid
            ? adminT(adminLanguage, 'agenda.paid')
            : adminT(adminLanguage, 'agenda.drawer.paymentPending'),
        };
      }),
      notes: b.notes,
    };
  };

  const filteredBookings = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return bookings
      .filter((b) => {
        const bVenue = b.venueId || courts.find((c) => c.id === b.courtId)?.venueId || 'venue-san-mateo';
        const bCourtName = cleanCourtDisplayName(b.courtName, adminLanguage).toLowerCase();
        const bVenueShort = cleanVenueShortName(b.venueShortName || b.venueName, bVenue).toLowerCase();
        const matchesSearch =
          !term ||
          b.creatorName.toLowerCase().includes(term) ||
          bCourtName.includes(term) ||
          b.courtName.toLowerCase().includes(term) ||
          bVenueShort.includes(term) ||
          (b.venueName && b.venueName.toLowerCase().includes(term)) ||
          (b.title && b.title.toLowerCase().includes(term)) ||
          (b.notes && b.notes.toLowerCase().includes(term));

        const matchesVenue = isReception
          ? bVenue === scopedVenueId
          : isConsolidatedView || selectedVenueId === 'all' || bVenue === selectedVenueId;

        const matchesCourt = courtFilter === 'all' || b.courtId === courtFilter;

        const bDate = b.startTime?.slice(0, 10) || '';
        let matchesDate = true;
        if (datePreset === 'today') {
          matchesDate = bDate === todayStr;
        } else if (datePreset === 'tomorrow') {
          matchesDate = bDate === tomorrowStr;
        } else if (datePreset === 'week') {
          matchesDate = bDate >= todayStr && bDate <= weekEndStr;
        } else if (datePreset === 'custom' && customDate) {
          matchesDate = bDate === customDate;
        }

        const bStatus = resolveBookingStatus(b);
        const matchesStatus = statusFilter === 'all' || bStatus.code === statusFilter;

        const pStatus = resolvePaymentStatus(b);
        const matchesPayment = paymentFilter === 'all' || pStatus.code === paymentFilter;

        return matchesSearch && matchesVenue && matchesCourt && matchesDate && matchesStatus && matchesPayment;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [
    bookings,
    searchTerm,
    isConsolidatedView,
    selectedVenueId,
    courtFilter,
    datePreset,
    customDate,
    todayStr,
    tomorrowStr,
    weekEndStr,
    statusFilter,
    paymentFilter,
    courts,
  ]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const b of filteredBookings) {
      const dayIso = b.startTime?.slice(0, 10) || todayStr;
      const list = map.get(dayIso) || [];
      list.push(b);
      map.set(dayIso, list);
    }
    return Array.from(map.entries()).map(([dayIso, items]) => ({
      dayIso,
      label: formatDayGroupHeader(dayIso, todayStr, tomorrowStr, adminLanguage),
      items,
    }));
  }, [filteredBookings, todayStr, tomorrowStr, adminLanguage]);

  const metrics = useMemo(() => {
    let nonCanceledCount = 0;
    let activeCount = 0;
    let collectedSum = 0;
    let pendingSum = 0;
    let paidCount = 0;
    let partialCount = 0;
    let pendingCount = 0;

    filteredBookings.forEach((b) => {
      const bStatus = resolveBookingStatus(b);
      if (bStatus.code === 'canceled') return;
      nonCanceledCount += 1;

      if (bStatus.code === 'confirmed' || bStatus.code === 'in_progress') {
        activeCount += 1;
      }

      const pStatus = resolvePaymentStatus(b);
      collectedSum += pStatus.paidAmount;
      pendingSum += pStatus.pendingAmount;

      if (pStatus.code === 'paid') paidCount += 1;
      else if (pStatus.code === 'partially_paid') {
        partialCount += 1;
        if (pStatus.pendingAmount > 0) pendingCount += 1;
      } else if (pStatus.code === 'pending' && pStatus.pendingAmount > 0) {
        pendingCount += 1;
      }
    });

    return {
      totalCount: nonCanceledCount,
      activeCount,
      collectedSum: Math.round(collectedSum * 100) / 100,
      pendingSum: Math.round(pendingSum * 100) / 100,
      paidCount,
      partialCount,
      pendingCount,
    };
  }, [filteredBookings]);

  const activeVenuesCount = availableVenues.length;
  const activeVenueObj = availableVenues.find((v) => v.id === selectedVenueId);
  const venueScopeLabel =
    isConsolidatedView || selectedVenueId === 'all'
      ? adminT(adminLanguage, 'venue.allVenues')
      : cleanVenueShortName(activeVenueObj?.shortName || activeVenueObj?.name, selectedVenueId);

  const periodLabel =
    datePreset === 'all'
      ? adminT(adminLanguage, 'allBookings.period.all')
      : datePreset === 'today'
      ? adminT(adminLanguage, 'allBookings.preset.today')
      : datePreset === 'tomorrow'
      ? adminT(adminLanguage, 'allBookings.preset.tomorrow')
      : datePreset === 'week'
      ? adminT(adminLanguage, 'allBookings.period.week')
      : customDate
      ? formatLocalizedShortDate(customDate, adminLanguage)
      : adminT(adminLanguage, 'allBookings.period.all');

  const sheetFiltersActiveCount =
    (courtFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (paymentFilter !== 'all' ? 1 : 0);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    sheetFiltersActiveCount > 0 ||
    datePreset !== 'all';

  const handleSelectDatePreset = (preset: 'all' | 'today' | 'tomorrow' | 'week') => {
    setAllBookingsFilters((prev) => ({
      ...prev,
      datePreset: preset,
      customDate: todayStr,
    }));
  };

  const handleSelectCalendarDate = (iso: string) => {
    setAllBookingsFilters((prev) => ({
      ...prev,
      datePreset: 'custom',
      customDate: iso,
    }));
    setIsDatePickerOpen(false);
  };

  const handleClearCustomDate = () => {
    setAllBookingsFilters((prev) => ({
      ...prev,
      datePreset: 'all',
      customDate: todayStr,
    }));
  };

  const handleClearFilters = () => {
    setAllBookingsFilters((prev) => ({
      ...prev,
      searchTerm: '',
      courtFilter: 'all',
      statusFilter: 'all',
      paymentFilter: 'all',
      datePreset: 'all',
      customDate: todayStr,
    }));
  };

  const emptyStateMessage = (() => {
    const trimmedSearch = searchTerm.trim();
    const datePhrase =
      datePreset === 'all'
        ? ''
        : datePreset === 'custom' && customDate
        ? adminT(adminLanguage, 'allBookings.datePrefix', {
            date: formatLocalizedShortDate(customDate, adminLanguage),
          })
        : periodLabel.toLowerCase();
    if (trimmedSearch) {
      return datePhrase
        ? adminT(adminLanguage, 'allBookings.emptySearchWithDate', {
            query: trimmedSearch,
            date: datePhrase,
            venue: venueScopeLabel,
          })
        : adminT(adminLanguage, 'allBookings.emptySearch', {
            query: trimmedSearch,
            venue: venueScopeLabel,
          });
    }
    return datePhrase
      ? adminT(adminLanguage, 'allBookings.emptyWithDate', {
          date: datePhrase,
          venue: venueScopeLabel,
        })
      : adminT(adminLanguage, 'allBookings.emptyDefault', { venue: venueScopeLabel });
  })();

  const isCustomDateActive = datePreset === 'custom' && Boolean(customDate);

  return (
    <div className="space-y-7 sm:space-y-8 text-[#0B1A2D] dark:text-slate-100 max-w-7xl mx-auto pb-12 font-sans antialiased">
      <AdminSectionHeader
        variant="secondary"
        title={adminT(adminLanguage, 'allBookings.title')}
        allowAllVenues={true}
        onBack={handleGoToAgenda}
        rightDatum={
          <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
            {adminT(
              adminLanguage,
              filteredBookings.length === 1 ? 'allBookings.countOne' : 'allBookings.countMany',
              { count: filteredBookings.length }
            )}
          </span>
        }
        rightSlot={
          <button
            type="button"
            onClick={handleOpenNewBooking}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-xs transition cursor-pointer active:scale-95"
            title={adminT(adminLanguage, 'agenda.newBooking')}
            aria-label={adminT(adminLanguage, 'agenda.newBooking')}
          >
            <Plus className="w-5 h-5 stroke-2" />
          </button>
        }
      />

      <AdminKPIStrip
        mobileColumns={3}
        items={[
          {
            label: adminT(adminLanguage, 'allBookings.kpi.bookings'),
            value: metrics.totalCount,
            hint: adminT(adminLanguage, 'allBookings.kpi.bookingsHint', { count: metrics.activeCount }),
            icon: CalendarCheck,
          },
          {
            label: adminT(adminLanguage, 'allBookings.kpi.collected'),
            value: formatAdminCurrency(adminLanguage, metrics.collectedSum, currency),
            hint: adminT(adminLanguage, 'allBookings.kpi.collectedHint', {
              paid: metrics.paidCount,
              total: metrics.totalCount,
            }),
            icon: Wallet,
          },
          {
            label: adminT(adminLanguage, 'allBookings.kpi.pending'),
            value: formatAdminCurrency(adminLanguage, metrics.pendingSum, currency),
            hint:
              metrics.pendingCount > 0
                ? adminT(
                    adminLanguage,
                    metrics.pendingCount === 1
                      ? 'allBookings.kpi.pendingOne'
                      : 'allBookings.kpi.pendingMany',
                    { count: metrics.pendingCount }
                  )
                : adminT(adminLanguage, 'allBookings.kpi.upToDate'),
            icon: Clock,
            accent: true,
          },
        ]}
      />

      {/* ======================================================================
          3. BUSCADOR Y FILTROS DE FECHA SIN CONTENEDOR ENVOLVENTE
          ====================================================================== */}
      <div aria-label={adminT(adminLanguage, 'allBookings.searchAria')} className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={adminT(adminLanguage, 'allBookings.searchPlaceholder')}
              className={`${ADMIN_SEARCH_INPUT_CLASS} shadow-2xs text-[13px] sm:text-[13.5px] ${
                searchTerm ? 'pr-10' : 'pr-4'
              }`}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label={adminT(adminLanguage, 'allBookings.clearSearch')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openFiltersSheet}
            aria-label={
              sheetFiltersActiveCount > 0
                ? adminT(adminLanguage, 'allBookings.filtersCount', { count: sheetFiltersActiveCount })
                : adminT(adminLanguage, 'allBookings.filters')
            }
            className={`min-h-[44px] h-11 px-3 sm:px-4 rounded-full text-xs font-bold border inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition tabular-nums shadow-2xs ${
              sheetFiltersActiveCount > 0
                ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#64748B]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{adminT(adminLanguage, 'allBookings.filters')}</span>
            {sheetFiltersActiveCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#0B1A2D] text-white text-[11px] inline-flex items-center justify-center font-bold">
                {sheetFiltersActiveCount}
              </span>
            )}
          </button>
        </div>

        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={isCustomDateActive ? `custom:${customDate}` : datePreset}
          trackClassName="flex items-center gap-2"
        >
          {(
            [
              { id: 'all', label: adminT(adminLanguage, 'allBookings.preset.all') },
              { id: 'today', label: adminT(adminLanguage, 'allBookings.preset.today') },
              { id: 'tomorrow', label: adminT(adminLanguage, 'allBookings.preset.tomorrow') },
              { id: 'week', label: adminT(adminLanguage, 'allBookings.preset.week') },
            ] as const
          ).map((preset) => {
            const active = datePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectDatePreset(preset.id)}
                className={`${ADMIN_CHIP_BASE} ${
                  active ? DATE_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {preset.label}
              </button>
            );
          })}

          {isCustomDateActive ? (
            <div
              data-active="true"
              className={`min-h-[38px] pl-3.5 pr-1.5 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1 border select-none tabular-nums transition ${DATE_CHIP_ACTIVE}`}
            >
              <button
                type="button"
                onClick={() => setIsDatePickerOpen(true)}
                className="inline-flex items-center gap-1.5 cursor-pointer py-0.5"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>{formatLocalizedShortDate(customDate, adminLanguage)}</span>
              </button>
              <button
                type="button"
                onClick={handleClearCustomDate}
                aria-label={adminT(adminLanguage, 'allBookings.clearCustomDate')}
                className="w-6 h-6 rounded-full inline-flex items-center justify-center hover:bg-[#0B1A2D]/15 transition cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-pressed={false}
              onClick={() => setIsDatePickerOpen(true)}
              className={`${ADMIN_CHIP_BASE} ${ADMIN_CHIP_INACTIVE}`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>{adminT(adminLanguage, 'allBookings.pickDate')}</span>
            </button>
          )}
        </AdminHorizontalScroll>
      </div>

      {/* ======================================================================
          4. LISTADO AGRUPADO POR DÍA
          ====================================================================== */}
      <section className="space-y-5 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#64748B] dark:text-slate-300 px-1 tabular-nums">
          <span className="font-bold text-[#0B1A2D] dark:text-white">
            {adminT(
              adminLanguage,
              filteredBookings.length === 1 ? 'allBookings.countOne' : 'allBookings.countMany',
              { count: filteredBookings.length }
            )}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {`${venueScopeLabel} · ${periodLabel}`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
              >
                {adminT(adminLanguage, 'allBookings.clear')}
              </button>
            )}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-8 sm:p-10 text-center rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-3">
            <Calendar className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto" />
            <h3 className="font-bold text-[16px] text-[#0B1A2D] dark:text-white">
              {adminT(adminLanguage, 'allBookings.emptyTitle')}
            </h3>
            <p className="text-[13.5px] text-[#64748B] dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              {emptyStateMessage}
            </p>
            <div className="pt-1 flex items-center justify-center">
              <button
                type="button"
                onClick={handleClearFilters}
                className={ADMIN_BTN_SECONDARY}
              >
                {adminT(adminLanguage, 'allBookings.clearFilters')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedByDay.map((group) => (
              <div key={group.dayIso} className="space-y-3">
                <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-[14px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                    {group.label}
                  </h2>
                  <span className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {adminT(
                      adminLanguage,
                      group.items.length === 1 ? 'allBookings.countOne' : 'allBookings.countMany',
                      { count: group.items.length }
                    )}
                  </span>
                </div>

                <div className="space-y-3">
                  {group.items.map((b) => (
                    <BookingListItem
                      key={b.id}
                      booking={mapBookingToItemData(b)}
                      variant="detailed"
                      showDate={false}
                      showVenue={true}
                      showVenueBadge={isConsolidatedView || selectedVenueId === 'all'}
                      onClick={() => openBookingDetail(b.id, 'all_bookings')}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ======================================================================
          SELECTOR DE FECHA: HOJA INFERIOR EN MÓVIL / MODAL CENTRADO EN ESCRITORIO
          ====================================================================== */}
      <BookingDatePickerSheet
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        selectedDate={isCustomDateActive ? customDate : null}
        todayStr={todayStr}
        initialFocusIso={isCustomDateActive ? customDate : todayStr}
        onSelectDate={handleSelectCalendarDate}
        lang={adminLanguage}
      />

      {/* ======================================================================
          SHEET TAREA CORTA: FILTROS AVANZADOS
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isFiltersSheetOpen}
        onClose={() => setIsFiltersSheetOpen(false)}
        title={adminT(adminLanguage, 'allBookings.filters')}
        footer={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleClearSheetFilters}
              className="flex-1 min-h-[46px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-sm hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              {adminT(adminLanguage, 'allBookings.clear')}
            </button>
            <button
              type="button"
              onClick={handleApplySheetFilters}
              className="flex-[1.5] min-h-[46px] px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm shadow-xs transition cursor-pointer active:scale-95"
            >
              {adminT(adminLanguage, 'allBookings.apply')}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {activeVenuesCount > 1 && (
            <div className="space-y-1.5">
              <label
                htmlFor="sheet-filter-venue"
                className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
              >
                {adminT(adminLanguage, 'allBookings.filter.venue')}
              </label>
              <div className="relative">
                <select
                  id="sheet-filter-venue"
                  value={draftVenueId}
                  onChange={(e) => setDraftVenueId(e.target.value)}
                  className="w-full min-h-[48px] pl-3.5 pr-10 bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                >
                  <option value="all">
                    {adminT(adminLanguage, 'allBookings.filter.allVenuesCount', { count: activeVenuesCount })}
                  </option>
                  {availableVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {cleanVenueShortName(v.shortName || v.name, v.id)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="sheet-filter-court"
              className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
            >
              {adminT(adminLanguage, 'allBookings.filter.court')}
            </label>
            <div className="relative">
              <select
                id="sheet-filter-court"
                value={draftCourtFilter}
                onChange={(e) => setDraftCourtFilter(e.target.value)}
                className="w-full min-h-[48px] pl-3.5 pr-10 bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
              >
                <option value="all">{adminT(adminLanguage, 'allBookings.filter.allCourts')}</option>
                {draftAvailableCourts.map((court) => {
                  const venueName = cleanVenueShortName(undefined, court.venueId);
                  const courtShort = cleanCourtDisplayName(court.name, adminLanguage);
                  return (
                    <option key={court.id} value={court.id}>
                      {draftVenueId === 'all' ? `${venueName} · ${courtShort}` : courtShort}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="sheet-filter-status"
                className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
              >
                {adminT(adminLanguage, 'allBookings.filter.bookingStatus')}
              </label>
              <div className="relative">
                <select
                  id="sheet-filter-status"
                  value={draftStatusFilter}
                  onChange={(e) => setDraftStatusFilter(e.target.value as 'all' | UnifiedBookingStatusCode)}
                  className="w-full min-h-[48px] pl-3.5 pr-10 bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                >
                  {bookingStatusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sheet-filter-payment"
                className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
              >
                {adminT(adminLanguage, 'allBookings.filter.paymentStatus')}
              </label>
              <div className="relative">
                <select
                  id="sheet-filter-payment"
                  value={draftPaymentFilter}
                  onChange={(e) => setDraftPaymentFilter(e.target.value as 'all' | UnifiedPaymentStatusCode)}
                  className="w-full min-h-[48px] pl-3.5 pr-10 bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                >
                  {paymentStatusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sheet-filter-date"
              className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
            >
              {adminT(adminLanguage, 'allBookings.filter.specificDate')}
            </label>
            <input
              id="sheet-filter-date"
              type="date"
              value={
                draftDatePreset === 'custom'
                  ? draftCustomDate
                  : draftDatePreset === 'tomorrow'
                  ? tomorrowStr
                  : draftDatePreset === 'today'
                  ? todayStr
                  : ''
              }
              onChange={(e) => {
                const val = e.target.value;
                if (!val) {
                  setDraftDatePreset('all');
                  setDraftCustomDate(todayStr);
                } else {
                  setDraftCustomDate(val);
                  setDraftDatePreset('custom');
                }
              }}
              className="w-full min-h-[48px] px-3.5 bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer tabular-nums"
            />
          </div>
        </div>
      </AdminTaskSheet>
    </div>
  );
};

export default AllBookingsPage;
