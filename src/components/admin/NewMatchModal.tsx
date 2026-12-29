import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OpenMatch } from '../../types/database';
import { cleanCourtDisplayName, cleanVenueShortName, localizeVenueName } from '../../lib/bookingStatus';
import { findScheduleOverlaps, getAdminMemberRoleLabel } from '../../lib/demoMetrics';
import {
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminLevel,
  formatAdminTime,
} from '../../lib/adminI18n';
import {
  Users,
  Shield,
  UserCheck,
  Check,
} from 'lucide-react';
import {
  ADMIN_FORM_CHOICE_SUB_CLASS,
  ADMIN_FORM_CHOICE_TITLE_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  AdminCheckbox,
  AdminFormFooter,
  AdminFormHeader,
  AdminFormSheet,
  useScrollResetOnOpen,
} from './AdminUI';

export interface NewMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: 'page' | 'modal' | 'sheet';
  editingMatch?: OpenMatch | null;
  defaultDate?: string;
  defaultCourtId?: string;
  defaultVenueId?: string;
}

export const NewMatchModal: React.FC<NewMatchModalProps> = ({
  isOpen,
  onClose,
  variant = 'sheet',
  editingMatch = null,
  defaultDate,
  defaultCourtId,
  defaultVenueId,
}) => {
  const {
    courts,
    bookings,
    openMatches,
    venues: allVenues,
    getAccessibleVenues,
    isMultiVenue,
    selectedVenueId,
    operationalVenueId,
    createOpenMatch,
    updateOpenMatch,
    customers,
    currentTenant,
    currentUser,
    triggerDemoToast,
    adminLanguage,
  } = useApp();

  const mt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';
  const venues = getAccessibleVenues();

  const todayStr = useMemo(() => {
    if (defaultDate) return defaultDate;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [defaultDate]);

  // Form State
  const [modalVenueId, setModalVenueId] = useState<string>(
    defaultVenueId ||
      (selectedVenueId !== 'all'
        ? selectedVenueId
        : operationalVenueId !== 'all'
        ? operationalVenueId
        : venues.find((v) => v.id !== 'all')?.id || allVenues[1]?.id || allVenues[0]?.id || 'venue-san-mateo')
  );
  const [selectedCourtId, setSelectedCourtId] = useState<string>(defaultCourtId || courts[0]?.id || 'court-1');
  const [matchDate, setMatchDate] = useState<string>(todayStr);
  const [matchTime, setMatchTime] = useState<string>('19:30');
  const [matchDuration, setMatchDuration] = useState<60 | 90 | 120>(90);
  const [isClubCreator, setIsClubCreator] = useState(true);
  const [adminCreationMode, setAdminCreationMode] = useState<'empty' | 'assign_titular'>('empty');
  const [titularCustomerId, setTitularCustomerId] = useState<string>(customers[0]?.id || 'c-1');
  const [titularPaymentChoice, setTitularPaymentChoice] = useState<'split' | 'full'>('split');

  const [creatorName, setCreatorName] = useState(`${mt('matches.defaultClubLabel')} ${currentTenant?.name || 'Pádel'}`);
  const [creatorLevel, setCreatorLevel] = useState(4.0);
  const [creatorPosition, setCreatorPosition] = useState<'drive' | 'reves' | 'both'>('drive');

  const [minLevel, setMinLevel] = useState(3.0);
  const [maxLevel, setMaxLevel] = useState(4.5);
  const [pricePerPlayer, setPricePerPlayer] = useState(7.5);
  const [memberPricePerPlayer, setMemberPricePerPlayer] = useState(6.0);
  const [matchMode, setMatchMode] = useState<'competitive' | 'friendly'>('competitive');
  const [gender, setGender] = useState<'male' | 'female' | 'mixed'>('mixed');
  const [visibility, setVisibility] = useState<'public' | 'group'>('public');

  const isPage = variant === 'page';
  const isEditing = Boolean(editingMatch);

  // Prevenir scroll de fondo solo en variante modal
  useEffect(() => {
    if (isOpen && !isPage) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, isPage]);

  useScrollResetOnOpen(isOpen && isPage);

  // Filter courts by venue
  const availableCourts = useMemo(() => {
    if ((isReception || isMultiVenue) && modalVenueId) {
      const filtered = courts.filter(
        (c) => c.venueId === modalVenueId || (!c.venueId && modalVenueId === 'venue-san-mateo')
      );
      return filtered.length > 0 ? filtered : courts;
    }
    return courts;
  }, [courts, isMultiVenue, isReception, modalVenueId]);

  const scopedCustomers = useMemo(() => {
    if (!isReception) return customers;
    const targetVenue = modalVenueId || venues.find((v) => v.id !== 'all')?.id || 'venue-san-mateo';
    return customers.filter((c) => (c.venueId || 'venue-san-mateo') === targetVenue);
  }, [customers, isReception, modalVenueId, venues]);

  // Synchronize court selection if current is not in available
  React.useEffect(() => {
    if (availableCourts.length > 0 && !availableCourts.some((c) => c.id === selectedCourtId)) {
      setSelectedCourtId(availableCourts[0].id);
    }
  }, [availableCourts, selectedCourtId]);

  // Sync editingMatch or default props when modal opens
  React.useEffect(() => {
    if (!isOpen) return;
    if (editingMatch) {
      const matchCourt = courts.find((c) => c.id === editingMatch.courtId);
      const resolvedVenue = editingMatch.venueId || matchCourt?.venueId;
      if (resolvedVenue && resolvedVenue !== 'all') {
        setModalVenueId(resolvedVenue);
      }
      setSelectedCourtId(editingMatch.courtId || courts[0]?.id || 'court-1');
      const rawStart = editingMatch.startTime || '';
      const dPart = rawStart.split('T')[0];
      const tPart = rawStart.includes('T') ? rawStart.replace('Z', '').split('T')[1]?.slice(0, 5) : '19:30';
      if (dPart) setMatchDate(dPart);
      if (tPart) setMatchTime(tPart);
      const dur = editingMatch.durationMinutes;
      setMatchDuration(dur === 60 || dur === 120 ? dur : 90);
      setMinLevel(editingMatch.minLevel ?? 3.0);
      setMaxLevel(editingMatch.maxLevel ?? 4.5);
      setPricePerPlayer(editingMatch.pricePerPlayer ?? 7.5);
      setMemberPricePerPlayer(
        editingMatch.memberPricePerPlayer !== undefined && editingMatch.memberPricePerPlayer > 0
          ? editingMatch.memberPricePerPlayer
          : Math.max(0, (editingMatch.pricePerPlayer ?? 7.5) - 1.5)
      );
      setMatchMode(editingMatch.mode === 'friendly' ? 'friendly' : 'competitive');
      setGender(editingMatch.gender || 'mixed');
      setVisibility(editingMatch.visibility === 'group' ? 'group' : 'public');
      setIsClubCreator(editingMatch.isClubCreated !== false);
      if (editingMatch.creatorName) setCreatorName(editingMatch.creatorName);
      if (editingMatch.creatorLevel) setCreatorLevel(editingMatch.creatorLevel);
      return;
    }
    if (defaultDate) setMatchDate(defaultDate);
    if (defaultCourtId) setSelectedCourtId(defaultCourtId);
    if (defaultVenueId && defaultVenueId !== 'all') setModalVenueId(defaultVenueId);
  }, [isOpen, editingMatch, courts, defaultDate, defaultCourtId, defaultVenueId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const court = courts.find((c) => c.id === selectedCourtId) || availableCourts[0] || courts[0];
    const chosenVenue = isMultiVenue
      ? (venues.find((v) => v.id === modalVenueId) || venues[1] || venues[0])
      : (court?.venueId ? venues.find((v) => v.id === court.venueId) : venues[0]);

    if (isEditing && editingMatch) {
      const startISO = `${matchDate}T${matchTime}:00`;
      const targetCourtId = court?.id || editingMatch.courtId;
      const overlapCheck = findScheduleOverlaps({
        date: matchDate,
        startHm: matchTime,
        durationMinutes: matchDuration,
        courtId: targetCourtId,
        participantNames: editingMatch.players.map((p) => p.name),
        excludeMatchId: editingMatch.id,
        bookings,
        openMatches,
        courts,
        lang: adminLanguage,
      });
      if (overlapCheck.hasOverlap) {
        triggerDemoToast(mt('matches.conflictTitle'), overlapCheck.message, 'warning');
        return;
      }

      updateOpenMatch(editingMatch.id, {
        courtId: targetCourtId,
        courtName: court?.name || editingMatch.courtName,
        venueId: isMultiVenue ? chosenVenue?.id : court?.venueId,
        venueName: isMultiVenue ? chosenVenue?.name : court?.venueName,
        venueShortName: isMultiVenue ? chosenVenue?.shortName : undefined,
        startTime: startISO,
        durationMinutes: matchDuration,
        minLevel: Number(minLevel),
        maxLevel: Number(maxLevel),
        pricePerPlayer: Number(pricePerPlayer),
        memberPricePerPlayer: Number(memberPricePerPlayer),
        mode: matchMode,
        visibility,
        gender,
      });

      triggerDemoToast(
        mt('nm.toastUpdatedTitle'),
        mt('nm.toastUpdatedDesc', {
          court: cleanCourtDisplayName(court?.name || editingMatch.courtName, adminLanguage),
          date: formatAdminDate(adminLanguage, matchDate),
          time: formatAdminTime(adminLanguage, matchTime),
          duration: matchDuration,
        }),
        'success'
      );

      onClose();
      return;
    }

    const startISO = `${matchDate}T${matchTime}:00`;
    const finalCreatorName = isClubCreator
      ? `${currentTenant?.name || mt('matches.defaultClubLabel')} ${mt('matches.officialClubSuffix')}`
      : creatorName.trim() || mt('matches.organizerFallback');

    const initialPlayers: OpenMatch['players'] = [];

    if (isClubCreator) {
      if (adminCreationMode === 'assign_titular') {
        const titularCust = customers.find((c) => c.id === titularCustomerId) || customers[0];
        const titularPrice = titularCust?.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-titular`,
          name: titularCust?.name || mt('matches.titularPlayerFallback'),
          level: titularCust?.level || 4.0,
          position: 'drive',
          paid: true,
          customPrice: titularPaymentChoice === 'full' ? titularPrice * 4 : titularPrice,
          pair: 1,
        });
      }
    } else {
      initialPlayers.push({
        id: `p-${Date.now()}-creator`,
        name: finalCreatorName,
        level: Number(creatorLevel) || 4.0,
        position: creatorPosition,
        paid: true,
        pair: 1,
      });
    }

    const targetCourtId = court?.id || 'court-1';
    const overlapCheck = findScheduleOverlaps({
      date: matchDate,
      startHm: matchTime,
      durationMinutes: matchDuration,
      courtId: targetCourtId,
      participantNames: initialPlayers.map((p) => p.name),
      bookings,
      openMatches,
      courts,
      lang: adminLanguage,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast(mt('matches.conflictTitle'), overlapCheck.message, 'warning');
      return;
    }

    createOpenMatch({
      courtId: targetCourtId,
      courtName: court?.name || mt('matches.mainCourtFallback'),
      venueId: isMultiVenue ? chosenVenue?.id : court?.venueId,
      venueName: isMultiVenue ? chosenVenue?.name : court?.venueName,
      venueShortName: isMultiVenue ? chosenVenue?.shortName : undefined,
      creatorName: finalCreatorName,
      creatorLevel: Number(creatorLevel) || 4.0,
      startTime: startISO,
      durationMinutes: matchDuration,
      minLevel: Number(minLevel),
      maxLevel: Number(maxLevel),
      pricePerPlayer: Number(pricePerPlayer),
      memberPricePerPlayer: Number(memberPricePerPlayer),
      status: initialPlayers.length >= 4 ? 'full' : 'open',
      mode: matchMode,
      visibility,
      gender,
      isClubCreated: isClubCreator,
      paymentMode: isClubCreator && adminCreationMode === 'assign_titular' && titularPaymentChoice === 'full' ? 'single' : 'split',
      paymentPolicy: 'both',
      players: initialPlayers,
    });

    triggerDemoToast(
      mt('nm.toastCreatedTitle'),
      mt('nm.toastCreatedDesc', {
        court: court?.name || mt('matches.courtFallback'),
        duration: matchDuration,
        date: formatAdminDate(adminLanguage, matchDate),
        time: formatAdminTime(adminLanguage, matchTime),
      }),
      'success'
    );

    onClose();
  };

  if (!isOpen) return null;

  const activeVenues = venues.filter((v) => v.id !== 'all');
  const currentCourtObj = courts.find((c) => c.id === selectedCourtId) || availableCourts[0] || courts[0];
  const currentVenueObj =
    activeVenues.find((v) => v.id === (modalVenueId || currentCourtObj?.venueId)) || activeVenues[0];
  const venueLabel = cleanVenueShortName(currentVenueObj?.shortName || currentVenueObj?.name, currentVenueObj?.id);
  const courtLabel = cleanCourtDisplayName(currentCourtObj?.name, adminLanguage);

  const formBody = (
      <form
        id="new-match-form"
        onSubmit={handleSubmit}
        className={`space-y-5 text-slate-900 dark:text-slate-100 ${isPage ? 'pb-40 sm:pb-36' : 'pb-2'}`}
      >
        {/* 1. Modalidad de Apertura: Creado por Club vs Socio (solo en creación) */}
        {!isEditing && (
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <div className="flex items-center justify-between gap-2">
            <h2 className={`${ADMIN_FORM_SECTION_TITLE_CLASS} flex items-center gap-2`}>
              <Shield className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>{mt('nm.organizer')}</span>
            </h2>
            <label className="flex items-center gap-2 cursor-pointer select-none min-h-[40px]">
              <AdminCheckbox
                checked={isClubCreator}
                onChange={(e) => setIsClubCreator(e.target.checked)}
                size="sm"
              />
              <span className="text-[13px] font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                {mt('nm.createdByClub')}
              </span>
            </label>
          </div>

          {isClubCreator ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAdminCreationMode('empty')}
                className={`min-h-[54px] p-3.5 rounded-[16px] border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                  adminCreationMode === 'empty'
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className={`flex items-center gap-1.5 ${ADMIN_FORM_CHOICE_TITLE_CLASS}`}>
                    <Users className={`w-4 h-4 shrink-0 ${adminCreationMode === 'empty' ? 'text-[#B7F229] dark:text-[#0B1A2D]' : 'text-[#64748B] dark:text-[#B7F229]'}`} />
                    <span>{mt('nm.openMatchZero')}</span>
                  </div>
                  <div className={`${ADMIN_FORM_CHOICE_SUB_CLASS} mt-0.5 ${adminCreationMode === 'empty' ? 'text-slate-300 dark:text-[#0B1A2D]/75' : 'text-[#64748B] dark:text-slate-400'}`}>
                    {gender === 'female' ? mt('nm.fourSlotsFemale') : mt('nm.fourSlotsMale')}
                  </div>
                </div>
                {adminCreationMode === 'empty' && <Check className="w-4 h-4 text-[#B7F229] dark:text-[#0B1A2D] shrink-0 stroke-[2.5]" />}
              </button>

              <button
                type="button"
                onClick={() => setAdminCreationMode('assign_titular')}
                className={`min-h-[54px] p-3.5 rounded-[16px] border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                  adminCreationMode === 'assign_titular'
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className={`flex items-center gap-1.5 ${ADMIN_FORM_CHOICE_TITLE_CLASS}`}>
                    <UserCheck className={`w-4 h-4 shrink-0 ${adminCreationMode === 'assign_titular' ? 'text-[#B7F229] dark:text-[#0B1A2D]' : 'text-[#64748B] dark:text-[#B7F229]'}`} />
                    <span>{mt('nm.withTitularOne')}</span>
                  </div>
                  <div className={`${ADMIN_FORM_CHOICE_SUB_CLASS} mt-0.5 ${adminCreationMode === 'assign_titular' ? 'text-slate-300 dark:text-[#0B1A2D]/75' : 'text-[#64748B] dark:text-slate-400'}`}>
                    {mt('nm.assignInitialCaptain')}
                  </div>
                </div>
                {adminCreationMode === 'assign_titular' && <Check className="w-4 h-4 text-[#B7F229] dark:text-[#0B1A2D] shrink-0 stroke-[2.5]" />}
              </button>
            </div>
          ) : (
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.organizerNameLabel')}
              </label>
              <input
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
                placeholder={mt('nm.organizerNamePlaceholder')}
              />
            </div>
          )}

          {isClubCreator && adminCreationMode === 'assign_titular' && (
            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nm.initialTitularLabel')}
                </label>
                <select
                  value={titularCustomerId}
                  onChange={(e) => setTitularCustomerId(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {scopedCustomers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.isMember ? getAdminMemberRoleLabel(c.name, adminLanguage) : mt('nm.clientLabel')}) · {mt('nm.levelLabel', { level: formatAdminLevel(adminLanguage, c.level ?? 4.0) })}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'split' as const, label: mt('nm.paySplitOption') },
                  { id: 'full' as const, label: mt('nm.payFullOption') },
                ].map((opt) => {
                  const active = titularPaymentChoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTitularPaymentChoice(opt.id)}
                      className={`min-h-[44px] px-3 rounded-full border text-[13px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
        )}

        {/* 2. Sede, Pista, Fecha, Hora y Duración */}
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>
            {mt('nm.courtAndSchedule')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {isMultiVenue && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nm.venue')}
                </label>
                <select
                  value={modalVenueId}
                  onChange={(e) => setModalVenueId(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {venues
                    .filter((v) => v.id !== 'all')
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {localizeVenueName(v.name, adminLanguage)}
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className={isMultiVenue ? '' : 'sm:col-span-2'}>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.assignedCourt')}
              </label>
              <select
                value={selectedCourtId}
                onChange={(e) => setSelectedCourtId(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                {availableCourts.map((c) => {
                  const cv = activeVenues.find((v) => v.id === (c.venueId || modalVenueId));
                  const cvShort = cleanVenueShortName(cv?.shortName || cv?.name, c.venueId);
                  return (
                    <option key={c.id} value={c.id}>
                      {cvShort} · {cleanCourtDisplayName(c.name, adminLanguage)} ({c.courtType || 'indoor'})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.date')}
              </label>
              <input
                type="date"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.startTime')}
              </label>
              <input
                type="time"
                value={matchTime}
                onChange={(e) => setMatchTime(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} font-semibold tabular-nums`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.duration')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {([60, 90, 120] as const).map((dur) => {
                  const active = matchDuration === dur;
                  return (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setMatchDuration(dur)}
                      className={`min-h-[46px] rounded-full text-[13px] font-bold tabular-nums transition cursor-pointer inline-flex items-center justify-center gap-1 border ${
                        active
                          ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                      <span>{dur}&apos;</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Modo, Visibilidad, Nivel y Tarifas */}
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>
            {mt('nm.levelFormatPrices')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.gameMode')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-[#071220] rounded-full border border-[#E5E7EB] dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setMatchMode('competitive')}
                  className={`min-h-[42px] rounded-full text-[13px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 border ${
                    matchMode === 'competitive'
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                      : 'border-transparent text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {matchMode === 'competitive' && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                  <span>{mt('matches.modeFem.competitive')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMatchMode('friendly')}
                  className={`min-h-[42px] rounded-full text-[13px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 border ${
                    matchMode === 'friendly'
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                      : 'border-transparent text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {matchMode === 'friendly' && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                  <span>{mt('matches.modeFem.friendly')}</span>
                </button>
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.visibility')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-[#071220] rounded-full border border-[#E5E7EB] dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  className={`min-h-[42px] rounded-full text-[13px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 border ${
                    visibility === 'public'
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                      : 'border-transparent text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {visibility === 'public' && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                  <span>{mt('matches.vis.public')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('group')}
                  className={`min-h-[42px] rounded-full text-[13px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 border ${
                    visibility === 'group'
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                      : 'border-transparent text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {visibility === 'group' && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                  <span>{mt('matches.vis.group')}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.levelRange')}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.25"
                  min="1"
                  max="7"
                  value={minLevel}
                  onChange={(e) => setMinLevel(parseFloat(e.target.value) || 1)}
                  className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
                />
                <span className="text-slate-400 font-bold">–</span>
                <input
                  type="number"
                  step="0.25"
                  min="1"
                  max="7"
                  value={maxLevel}
                  onChange={(e) => setMaxLevel(parseFloat(e.target.value) || 7)}
                  className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.modalityGender')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['mixed', 'male', 'female'] as const).map((g) => {
                  const active = gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`min-h-[46px] rounded-full text-[13px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1 border ${
                        active
                          ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />}
                      <span>{mt(`matches.genderShort.${g}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.pricePerSlot')}
              </label>
              {isReception ? (
                <div className={`${ADMIN_INPUT_CLASS} flex items-center justify-between font-bold tabular-nums`}>
                  <span>{formatAdminCurrency(adminLanguage, pricePerPlayer)}</span>
                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Tarifa</span>
                </div>
              ) : (
                <input
                  type="number"
                  step="0.50"
                  value={pricePerPlayer}
                  onChange={(e) => setPricePerPlayer(parseFloat(e.target.value) || 0)}
                  className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
                />
              )}
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nm.memberPrice')}
              </label>
              {isReception ? (
                <div className={`${ADMIN_INPUT_CLASS} flex items-center justify-between font-bold tabular-nums`}>
                  <span>{formatAdminCurrency(adminLanguage, memberPricePerPlayer)}</span>
                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Socio</span>
                </div>
              ) : (
                <input
                  type="number"
                  step="0.50"
                  value={memberPricePerPlayer}
                  onChange={(e) => setMemberPricePerPlayer(parseFloat(e.target.value) || 0)}
                  className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
                />
              )}
            </div>
          </div>
        </section>
      </form>
  );

  const sheetTitle = isEditing ? mt('matches.editMatchTitle') : mt('matches.newMatch');
  const submitLabel = isEditing ? mt('matches.saveChanges') : mt('matches.publishMatch');
  const summaryLeft = `${venueLabel} · ${courtLabel} · ${formatAdminDate(adminLanguage, matchDate)} · ${formatAdminTime(adminLanguage, matchTime)} (${matchDuration}')`;
  const summaryRight = mt('matches.perSlot', { price: formatAdminCurrency(adminLanguage, pricePerPlayer) });

  if (isPage) {
    return (
      <div className="max-w-3xl mx-auto w-full">
        <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100">
          <AdminFormHeader
            title={sheetTitle}
            eyebrow={venueLabel}
            onBack={onClose}
          />
          {formBody}
          <AdminFormFooter
            summaryLeft={summaryLeft}
            summaryRight={summaryRight}
            onCancel={onClose}
            submitLabel={submitLabel}
            formId="new-match-form"
          />
        </div>
      </div>
    );
  }

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={onClose}
      title={sheetTitle}
      eyebrow={venueLabel}
      summaryLeft={summaryLeft}
      summaryRight={summaryRight}
      submitLabel={submitLabel}
      formId="new-match-form"
    >
      {formBody}
    </AdminFormSheet>
  );
};

export default NewMatchModal;
