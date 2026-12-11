import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OpenMatch } from '../../types/database';
import { formatDateDdMmYyyy, formatEuro } from '../../lib/format';
import { cleanCourtDisplayName, cleanVenueShortName } from '../../lib/bookingStatus';
import {
  ArrowLeft,
  X,
  Users,
  Shield,
  UserCheck,
  Building2,
  Calendar,
  Clock,
} from 'lucide-react';

export interface NewMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: 'page' | 'modal';
  defaultDate?: string;
  defaultCourtId?: string;
  defaultVenueId?: string;
}

export const NewMatchModal: React.FC<NewMatchModalProps> = ({
  isOpen,
  onClose,
  variant = 'page',
  defaultDate,
  defaultCourtId,
  defaultVenueId,
}) => {
  const {
    courts,
    venues,
    isMultiVenue,
    selectedVenueId,
    createOpenMatch,
    customers,
    currentTenant,
    triggerDemoToast,
  } = useApp();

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
    defaultVenueId || (selectedVenueId !== 'all' ? selectedVenueId : (venues[1]?.id || venues[0]?.id || 'venue-san-mateo'))
  );
  const [selectedCourtId, setSelectedCourtId] = useState<string>(defaultCourtId || courts[0]?.id || 'court-1');
  const [matchDate, setMatchDate] = useState<string>(todayStr);
  const [matchTime, setMatchTime] = useState<string>('19:30');
  const [matchDuration, setMatchDuration] = useState<60 | 90 | 120>(90);
  const [isClubCreator, setIsClubCreator] = useState(true);
  const [adminCreationMode, setAdminCreationMode] = useState<'empty' | 'assign_titular'>('empty');
  const [titularCustomerId, setTitularCustomerId] = useState<string>(customers[0]?.id || 'c-1');
  const [titularPaymentChoice, setTitularPaymentChoice] = useState<'split' | 'full'>('split');

  const [creatorName, setCreatorName] = useState('Club ' + (currentTenant?.name || 'Pádel'));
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

  // Filter courts by venue
  const availableCourts = useMemo(() => {
    if (isMultiVenue && modalVenueId) {
      const filtered = courts.filter((c) => c.venueId === modalVenueId);
      return filtered.length > 0 ? filtered : courts;
    }
    return courts;
  }, [courts, isMultiVenue, modalVenueId]);

  // Synchronize court selection if current is not in available
  React.useEffect(() => {
    if (availableCourts.length > 0 && !availableCourts.some((c) => c.id === selectedCourtId)) {
      setSelectedCourtId(availableCourts[0].id);
    }
  }, [availableCourts, selectedCourtId]);

  // Sync default props when modal opens
  React.useEffect(() => {
    if (isOpen) {
      if (defaultDate) setMatchDate(defaultDate);
      if (defaultCourtId) setSelectedCourtId(defaultCourtId);
      if (defaultVenueId && defaultVenueId !== 'all') setModalVenueId(defaultVenueId);
    }
  }, [isOpen, defaultDate, defaultCourtId, defaultVenueId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const court = courts.find((c) => c.id === selectedCourtId) || availableCourts[0] || courts[0];
    const startISO = `${matchDate}T${matchTime}:00Z`;
    const finalCreatorName = isClubCreator
      ? `${currentTenant?.name || 'Club'} (Oficial)`
      : creatorName.trim() || 'Organizador';

    const initialPlayers: OpenMatch['players'] = [];

    if (isClubCreator) {
      if (adminCreationMode === 'assign_titular') {
        const titularCust = customers.find((c) => c.id === titularCustomerId) || customers[0];
        const titularPrice = titularCust?.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-titular`,
          name: titularCust?.name || 'Jugador Titular',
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

    const chosenVenue = isMultiVenue
      ? (venues.find((v) => v.id === modalVenueId) || venues[1] || venues[0])
      : (court?.venueId ? venues.find((v) => v.id === court.venueId) : venues[0]);

    createOpenMatch({
      courtId: court?.id || 'court-1',
      courtName: court?.name || 'Pista Principal',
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
      'Partida Creada',
      `Partida programada en ${court?.name || 'Pista'} (${matchDuration} min) para el ${matchDate} a las ${matchTime} h.`,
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
  const courtLabel = cleanCourtDisplayName(currentCourtObj?.name);

  const formContent = (
    <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100">
      {isPage ? (
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] -ml-1.5 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
            title="Volver a Partidas"
            aria-label="Volver a Partidas"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
          <div className="min-w-0 flex-1">
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 block">
              {currentTenant?.name || 'Centro de Pádel San Mateo'}
            </span>
            <h1 className="text-[28px] leading-[34px] sm:text-[30px] sm:leading-[36px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Nueva partida
            </h1>
          </div>
        </header>
      ) : (
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1A314D] pb-3.5">
          <div>
            <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 block">
              {currentTenant?.name || 'Centro de Pádel San Mateo'}
            </span>
            <h2 className="text-[24px] leading-[30px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Nueva partida
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0E2239] inline-flex items-center justify-center transition cursor-pointer shrink-0"
            title="Cerrar"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <form
        id="new-match-form"
        onSubmit={handleSubmit}
        className={`space-y-5 text-xs text-slate-900 dark:text-slate-100 ${isPage ? 'pb-40 sm:pb-36' : 'pb-4'}`}
      >
          {/* Modalidad de Apertura: Creado por Club vs Socio */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220]/70 border border-slate-200/80 dark:border-[#1A314D] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#0B1A2D] dark:text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#8B5CF6]" />
                <span>Organizador Oficial</span>
              </span>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isClubCreator}
                  onChange={(e) => setIsClubCreator(e.target.checked)}
                  className="w-4 h-4 rounded text-[#0B1A2D] focus:ring-[#8B5CF6] cursor-pointer accent-[#0B1A2D] dark:accent-[#B7F229]"
                />
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  Creado por el Club
                </span>
              </label>
            </div>

            {isClubCreator ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setAdminCreationMode('empty')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    adminCreationMode === 'empty'
                      ? 'bg-white dark:bg-[#0E2239] border-[#8B5CF6] text-[#0B1A2D] dark:text-white font-bold shadow-xs'
                      : 'border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Users className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>Partida Abierta (0/4)</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">4 plazas libres para la comunidad</div>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminCreationMode('assign_titular')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    adminCreationMode === 'assign_titular'
                      ? 'bg-white dark:bg-[#0E2239] border-[#8B5CF6] text-[#0B1A2D] dark:text-white font-bold shadow-xs'
                      : 'border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <UserCheck className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>Con Titular Asignado (1/4)</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Asigna capitán inicial con reserva</div>
                </button>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Nombre del Socio / Organizador
                </label>
                <input
                  type="text"
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#B7F229]"
                  placeholder="Ej. Carlos Méndez"
                />
              </div>
            )}

            {isClubCreator && adminCreationMode === 'assign_titular' && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-[#1A314D] space-y-2">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Seleccionar Socio Titular:
                </label>
                <select
                  value={titularCustomerId}
                  onChange={(e) => setTitularCustomerId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.isMember ? '(Socio)' : '(Cliente)'} · Nivel {c.level?.toFixed(1) || '4.0'}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Sede y Pista */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isMultiVenue && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sede
                </label>
                <select
                  value={modalVenueId}
                  onChange={(e) => setModalVenueId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-white"
                >
                  {venues
                    .filter((v) => v.id !== 'all')
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className={isMultiVenue ? '' : 'sm:col-span-2'}>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Pista
              </label>
              <select
                value={selectedCourtId}
                onChange={(e) => setSelectedCourtId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-white"
              >
                {availableCourts.map((c) => {
                  const cv = activeVenues.find((v) => v.id === (c.venueId || modalVenueId));
                  const cvShort = cleanVenueShortName(cv?.shortName || cv?.name, c.venueId);
                  return (
                    <option key={c.id} value={c.id}>
                      {cvShort} · {cleanCourtDisplayName(c.name)} ({c.courtType || 'indoor'})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Fecha, Hora y Duración */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Fecha
              </label>
              <input
                type="date"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Hora de Inicio
              </label>
              <input
                type="time"
                value={matchTime}
                onChange={(e) => setMatchTime(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Duración
              </label>
              <div className="grid grid-cols-3 gap-1">
                {([60, 90, 120] as const).map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setMatchDuration(dur)}
                    className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      matchDuration === dur
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                        : 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {dur}'
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Modo de Juego & Visibilidad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Modo de Juego
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-[#071220] rounded-xl border border-slate-200/80 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setMatchMode('competitive')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                    matchMode === 'competitive'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Competitiva
                </button>
                <button
                  type="button"
                  onClick={() => setMatchMode('friendly')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                    matchMode === 'friendly'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Amistosa
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Visibilidad
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-[#071220] rounded-xl border border-slate-200/80 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                    visibility === 'public'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Pública
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('group')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                    visibility === 'group'
                      ? 'bg-[#8B5CF6] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Privada / Grupo
                </button>
              </div>
            </div>
          </div>

          {/* Rango de Nivel y Género */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Rango de Nivel (Min - Max)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.25"
                  min="1"
                  max="7"
                  value={minLevel}
                  onChange={(e) => setMinLevel(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold font-mono text-[#0B1A2D] dark:text-white"
                />
                <span className="text-slate-400 font-bold">-</span>
                <input
                  type="number"
                  step="0.25"
                  min="1"
                  max="7"
                  value={maxLevel}
                  onChange={(e) => setMaxLevel(parseFloat(e.target.value) || 7)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-bold font-mono text-[#0B1A2D] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Modalidad y Género
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(['mixed', 'male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-xl text-xs font-bold capitalize transition cursor-pointer ${
                      gender === g
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                        : 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {g === 'mixed' ? 'Mixta' : g === 'male' ? 'Masc' : 'Fem'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Precio por jugador */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Precio / Plaza (€)
              </label>
              <input
                type="number"
                step="0.50"
                value={pricePerPlayer}
                onChange={(e) => setPricePerPlayer(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-mono font-bold text-[#0B1A2D] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Precio Socio (€)
              </label>
              <input
                type="number"
                step="0.50"
                value={memberPricePerPlayer}
                onChange={(e) => setMemberPricePerPlayer(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs font-mono font-bold text-[#0B1A2D] dark:text-white"
              />
            </div>
          </div>
      </form>

      {/* Sticky Bottom Summary & Confirm Bar */}
      <div
        className={
          isPage
            ? 'fixed bottom-0 left-0 right-0 md:left-64 z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1A314D] px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)]'
            : 'sticky bottom-0 z-20 pt-3 border-t border-slate-200 dark:border-[#1A314D] bg-white/95 dark:bg-[#071220]/95'
        }
      >
        <div className="max-w-7xl mx-auto space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[13px] min-w-0">
            <span className="font-medium text-[#64748B] dark:text-slate-300 truncate">
              {venueLabel} · {courtLabel} · {formatDateDdMmYyyy(matchDate)} · {matchTime} ({matchDuration}&apos;)
            </span>
            <span className="font-mono font-extrabold text-[16px] text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
              {formatEuro(pricePerPlayer)} / plaza
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-[14px] border border-slate-200/80 dark:border-[#1A314D] transition cursor-pointer active:scale-[0.99] inline-flex items-center justify-center"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="new-match-form"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-[14.5px] border border-transparent shadow-sm transition active:scale-[0.99] cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
            >
              Publicar partida
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isPage) {
    return <div className="max-w-3xl mx-auto w-full">{formContent}</div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs p-0 sm:p-4 lg:p-6 overflow-y-auto">
      <div className="w-full flex flex-col bg-white dark:bg-[#071220] rounded-t-[28px] sm:rounded-3xl shadow-2xl border-t border-slate-200/90 dark:border-[#1A314D] sm:border max-h-[92vh] sm:max-w-2xl lg:max-w-3xl overflow-hidden mt-auto sm:my-auto p-5 sm:p-6 overflow-y-auto">
        {formContent}
      </div>
    </div>
  );
};

export default NewMatchModal;
