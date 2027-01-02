import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Court } from '../../types/database';
import { formatEuro } from '../../lib/format';
import { computeCourtPricing } from '../../lib/clubCoherence';
import heroPadelImg from '../../assets/images/hero_padel_club_1794872242820.jpg';
import {
  Zap,
  Calendar,
  Check,
  ShieldCheck,
  X,
  Clock,
  Sparkles,
  Maximize2,
  Camera,
  KeyRound,
  Layers,
  MapPin,
} from 'lucide-react';

export const CourtsView: React.FC = () => {
  const { courts, venues, currentTenant, isMultiVenue, setPublicPage, setSelectedCourtsForBooking } = useApp();
  const [filterType, setFilterType] = useState<'all' | 'panoramic' | 'single' | 'covered'>('all');
  const [selectedVenueId, setSelectedVenueId] = useState<string>('all');
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);

  const concreteVenues = venues.filter((v) => v.id !== 'all' && !v.archived);
  const primaryVenue = concreteVenues.find((v) => v.isMain) || concreteVenues[0];
  const primaryVenueId = primaryVenue?.id || 'venue-san-mateo';
  const showVenueUI = isMultiVenue && concreteVenues.length > 1;
  const effectiveVenueId =
    showVenueUI &&
    selectedVenueId !== 'all' &&
    concreteVenues.some((v) => v.id === selectedVenueId)
      ? selectedVenueId
      : 'all';

  useEffect(() => {
    if (!showVenueUI && selectedVenueId !== 'all') {
      setSelectedVenueId('all');
    }
  }, [showVenueUI, selectedVenueId]);

  const resolveVenueLabel = (venueId?: string, fallbackName?: string) => {
    if (venueId) {
      const found = concreteVenues.find((v) => v.id === venueId);
      if (found) return found.shortName;
    }
    if (fallbackName) return fallbackName.split('·')[0].trim();
    return primaryVenue?.shortName || currentTenant.city;
  };

  const tenantCourts = courts.filter(
    (court) =>
      (!court.tenantId || court.tenantId === currentTenant.id) &&
      (showVenueUI || !court.venueId || court.venueId === primaryVenueId)
  );

  const venueFilteredCourts =
    effectiveVenueId === 'all'
      ? tenantCourts
      : tenantCourts.filter((court) => court.venueId === effectiveVenueId);

  const filteredCourts = venueFilteredCourts.filter((court) => {
    if (filterType === 'panoramic') return court.isPanoramic;
    if (filterType === 'single') return court.isSingle;
    if (filterType === 'covered') return court.courtType === 'outdoor' || court.courtType === 'covered';
    return true;
  });

  const selectedVenueObj =
    effectiveVenueId !== 'all'
      ? concreteVenues.find((v) => v.id === effectiveVenueId)
      : undefined;
  const indoorCount = venueFilteredCourts.filter((c) => c.courtType === 'indoor').length;
  const outdoorCount = venueFilteredCourts.filter(
    (c) => c.courtType === 'outdoor' || c.courtType === 'covered'
  ).length;
  const panoramicCount = venueFilteredCourts.filter((c) => c.isPanoramic).length;
  const singleCount = venueFilteredCourts.filter((c) => c.isSingle).length;

  const headline = showVenueUI
    ? selectedVenueObj
      ? `Nuestras ${venueFilteredCourts.length} Pistas en ${selectedVenueObj.shortName}`
      : `Nuestras ${venueFilteredCourts.length} Pistas en ${concreteVenues.length} Sedes`
    : `Nuestras ${venueFilteredCourts.length} Pistas`;

  const subtitle = showVenueUI
    ? selectedVenueObj
      ? `${indoorCount} indoor${outdoorCount > 0 ? ` y ${outdoorCount} exterior${outdoorCount === 1 ? '' : 'es'}` : ''} en ${selectedVenueObj.shortName} con césped Mondo Supercourt XN, LED de competición TV y cristales de 12 mm.`
      : `${indoorCount} indoor y ${outdoorCount} exterior${outdoorCount === 1 ? '' : 'es'} en nuestras ${concreteVenues.length} sedes, todas con césped Mondo Supercourt XN, LED TV y cristales homologados de 12 mm.`
    : `${indoorCount} indoor${outdoorCount > 0 ? ` y ${outdoorCount} exterior${outdoorCount === 1 ? '' : 'es'}` : ''} con césped texturizado Mondo Supercourt XN, iluminación LED de competición TV y cristales templados de 12 mm homologados.`;

  const handleBookCourt = (court: Court) => {
    setSelectedCourt(null);
    setSelectedCourtsForBooking([court.id]);
    setPublicPage('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-10">
        {/* Header */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tracking-wide">
                {showVenueUI
                  ? selectedVenueObj
                    ? selectedVenueObj.shortName
                    : `${concreteVenues.length} Sedes Oficiales`
                  : 'Instalaciones Deportivas Oficiales'}
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold text-[#0B1A2D] dark:text-white tracking-tight text-balance">
                {headline}
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-xl leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F8FAFC] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-full self-start md:self-auto">
              {[
                { id: 'all', label: `Todas (${venueFilteredCourts.length})` },
                { id: 'panoramic', label: `Panorámicas (${panoramicCount})` },
                { id: 'single', label: `Individual (${singleCount})` },
                { id: 'covered', label: `Exterior (${outdoorCount})` },
              ].map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setFilterType(tab.id as any)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    filterType === tab.id
                      ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Multi-venue selector */}
          {showVenueUI && (
            <div
              role="group"
              aria-label="Filtrar pistas por sede"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedVenueId('all')}
                aria-pressed={effectiveVenueId === 'all'}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                  effectiveVenueId === 'all'
                    ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-transparent'
                    : 'bg-white dark:bg-[#0E2239] border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                Todas las sedes ({tenantCourts.length})
              </button>
              {concreteVenues.map((venue) => {
                const count = tenantCourts.filter((c) => c.venueId === venue.id).length;
                const active = effectiveVenueId === venue.id;
                return (
                  <button
                    key={venue.id}
                    type="button"
                    onClick={() => setSelectedVenueId(venue.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-transparent font-bold'
                        : 'bg-white dark:bg-[#0E2239] border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {venue.shortName} ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Courts Grid */}
        {filteredCourts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourts.map((court) => (
              <div
                key={court.id}
                className="rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] transition-colors flex flex-col justify-between group"
              >
                <div
                  className="relative h-52 overflow-hidden cursor-pointer bg-[var(--club-brand-dark)]"
                  onClick={() => setSelectedCourt(court)}
                >
                  <img
                    src={court.photoUrl || heroPadelImg}
                    alt={court.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/85 via-transparent to-transparent" />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[var(--club-brand-dark)]/90 text-xs font-mono tabular-nums font-bold text-[var(--club-emphasis-dark)] border border-[var(--club-brand-border)]">
                    {formatEuro(court.hourlyRate)}{'\u00A0/\u00A0h'}
                  </div>
                  <div className="absolute bottom-3 left-3 text-xs font-semibold text-white">
                    {court.courtType === 'indoor' ? 'Indoor Climatizada' : 'Cubierta Exterior'}
                  </div>
                  <div className="absolute bottom-3 right-3 text-slate-200 flex items-center gap-1 text-xs bg-[var(--club-brand-dark)]/85 px-3 py-1 rounded-full border border-[var(--club-brand-border)]">
                    <Maximize2 className="w-3 h-3" />
                    <span>Detalle</span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <h3
                      onClick={() => setSelectedCourt(court)}
                      className="text-lg font-bold text-[#0B1A2D] dark:text-white group-hover:text-[var(--club-emphasis-light)] dark:group-hover:text-[var(--club-emphasis-dark)] transition-colors cursor-pointer tracking-tight"
                    >
                      {court.name}
                    </h3>
                    {showVenueUI && (
                      <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{resolveVenueLabel(court.venueId, court.venueName)}</span>
                      </div>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{court.surface}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                        <span>Focos LED TV</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                        <span>Cristal 12mm templado</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                        <span>{court.isSingle ? 'Pista 1 vs 1' : 'Pista Dobles 10x20'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                        <span>Cerradura PIN domótica</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3">
                    {(() => {
                      const p90 = computeCourtPricing(court, 90);
                      return (
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          90 min:{' '}
                          <strong className="font-mono tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                            {formatEuro(p90.totalPrice)}
                          </strong>
                          <span className="block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {formatEuro(p90.pricePerPlayer)}{'\u00A0/\u00A0jug.'}
                          </span>
                        </span>
                      );
                    })()}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCourt(court)}
                        className="min-h-[38px] px-4 py-1.5 rounded-full border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-300 hover:bg-[#F8FAFC] dark:hover:bg-[#132A45] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] transition-colors cursor-pointer"
                      >
                        Ficha
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBookCourt(court)}
                        className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs flex items-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>Reservar</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 rounded-2xl bg-[#F8FAFC] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-center space-y-3">
            <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
              No hay pistas con este filtro{selectedVenueObj ? ` en ${selectedVenueObj.shortName}` : ''}.
            </p>
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-slate-300 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-white dark:hover:bg-[#0B1A2D] transition cursor-pointer"
            >
              Ver todas las pistas
            </button>
          </div>
        )}

        {/* FULL COURT DETAIL MODAL */}
        {selectedCourt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1A2D]/80 p-4 backdrop-blur-sm">
            <div className="relative w-full max-w-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-3xl p-6 sm:p-8 shadow-2xl text-[#0B1A2D] dark:text-slate-100 max-h-[90vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setSelectedCourt(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full text-slate-500 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Cerrar ficha"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] mb-1">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Ficha Técnica Detallada de Pista</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                {selectedCourt.name}
              </h2>
              {showVenueUI && (
                <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{resolveVenueLabel(selectedCourt.venueId, selectedCourt.venueName)}</span>
                </div>
              )}

              <div className="relative rounded-2xl overflow-hidden mt-5 h-64 sm:h-72 border border-slate-200/80 dark:border-[#1A314D] bg-[var(--club-brand-dark)]">
                <img
                  src={selectedCourt.photoUrl || heroPadelImg}
                  alt={selectedCourt.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-[var(--club-brand-dark)]/90 text-xs font-semibold text-[var(--club-emphasis-dark)] border border-[var(--club-brand-border)]">
                  {selectedCourt.isPanoramic ? 'Panorámica Visión Total 360°' : 'Pista Estándar Reglamentaria'}
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
                  Especificaciones Técnicas & Normativa FIP
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold">
                      <Layers className="w-4 h-4 shrink-0" />
                      <span>Césped Artificial</span>
                    </div>
                    <div className="text-[#0B1A2D] dark:text-white font-semibold">{selectedCourt.surface}</div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Mondo Supercourt XN texturizado azul con arena de sílice micronizada.
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold">
                      <Zap className="w-4 h-4 shrink-0" />
                      <span>Iluminación Oficial</span>
                    </div>
                    <div className="text-[#0B1A2D] dark:text-white font-semibold">8 Proyectores LED TV</div>
                    <div className="text-slate-500 dark:text-slate-400">
                      &gt;650 lux homogéneos, cero deslumbramiento cenital.
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Cristales Homologados</span>
                    </div>
                    <div className="text-[#0B1A2D] dark:text-white font-semibold">Vidrio Templado 12 mm</div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Sin pilares angulares para juego continuo exterior.
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>Dimensiones & Altura</span>
                    </div>
                    <div className="text-[#0B1A2D] dark:text-white font-semibold">
                      {selectedCourt.isSingle ? '6 × 20 m (Individual)' : '10 × 20 m (Dobles)'}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      11 metros de altura libre sin obstáculos.
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold">
                      <KeyRound className="w-4 h-4 shrink-0" />
                      <span>Acceso Domótico</span>
                    </div>
                    <div className="text-[#0B1A2D] dark:text-white font-semibold">Cerradura con Código PIN</div>
                    <div className="text-slate-500 dark:text-slate-400">
                      El PIN se activa 10 min antes y enciende la luz automáticamente.
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold">
                      <Camera className="w-4 h-4 shrink-0" />
                      <span>Grabación en Pista</span>
                    </div>
                    <div className="text-[#0B1A2D] dark:text-white font-semibold">Cámara HD Integrada</div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Pulsador en red para guardar los mejores puntos del partido.
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {(() => {
                  const p60 = computeCourtPricing(selectedCourt, 60);
                  const p90 = computeCourtPricing(selectedCourt, 90);
                  const p120 = computeCourtPricing(selectedCourt, 120);
                  return (
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Tarifas de Alquiler</div>
                      <div className="text-lg font-bold text-[#0B1A2D] dark:text-white mt-0.5 font-mono tabular-nums">
                        {formatEuro(p90.totalPrice)}{' '}
                        <span className="text-xs font-sans font-normal text-slate-500">
                          / 90 min ({formatEuro(p90.pricePerPlayer)}{'\u00A0/\u00A0jug.'})
                        </span>
                      </div>
                      <div className="text-xs text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-mono tabular-nums font-medium">
                        {formatEuro(p60.totalPrice)} / 60 min · {formatEuro(p120.totalPrice)} / 120 min
                      </div>
                    </div>
                  );
                })()}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedCourt(null)}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-300 hover:bg-[#F8FAFC] dark:hover:bg-[#132A45] transition-colors cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBookCourt(selectedCourt)}
                    className="min-h-[42px] px-6 py-2 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs transition-opacity flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span>Reservar Esta Pista Ahora</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
