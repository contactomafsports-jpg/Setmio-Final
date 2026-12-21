import React from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import { getContrastTextColor, hexToRgba, getClubFontStack, getClubMonogram } from '../../lib/clubTheme';
import { usePublicSelectedVenue, resolvePublicVenueDetails, savePublicVenueId } from '../../lib/publicVenue';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Instagram,
  Facebook,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { currentTenant, courts, venues, isMultiVenue, setPublicPage, setCurrentView, t } = useApp();
  const concreteVenues = venues.filter((v) => v.id !== 'all' && !v.archived);
  const showVenueUI = isMultiVenue && concreteVenues.length > 1;
  const {
    selectedVenueObj,
    primaryVenueId,
    activeVenue,
  } = usePublicSelectedVenue(currentTenant.id, concreteVenues, showVenueUI);
  const activeDetails = resolvePublicVenueDetails(activeVenue, currentTenant);

  const clubCourts = courts.filter(
    (c) =>
      (!c.tenantId || c.tenantId === currentTenant.id) &&
      (showVenueUI || !c.venueId || c.venueId === primaryVenueId)
  );
  const scopedCourtsCount =
    showVenueUI && selectedVenueObj
      ? clubCourts.filter((c) => c.venueId === selectedVenueObj.id).length
      : clubCourts.length;

  const primaryHex = currentTenant.branding?.primaryColor || '#0B1A2D';
  const accentHex = currentTenant.branding?.accentColor || '#B7F229';
  const primaryInk = getContrastTextColor(primaryHex);
  const accentInk = getContrastTextColor(accentHex);
  const isLightPrimary = primaryInk === '#0B1A2D';
  const fontStack = getClubFontStack(currentTenant.branding?.fontFamily);

  const mutedColor = isLightPrimary ? '#475569' : '#94A3B8';
  const subtleBorder = isLightPrimary ? 'rgba(11,26,45,0.12)' : 'rgba(255,255,255,0.12)';
  const cardSurface = isLightPrimary ? 'rgba(11,26,45,0.06)' : hexToRgba('#FFFFFF', 0.06);

  const handleNav = (page: PublicPage) => {
    setPublicPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        backgroundColor: primaryHex,
        color: mutedColor,
        fontFamily: fontStack.body,
        borderTop: `1px solid ${subtleBorder}`,
      }}
      className="text-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Club Identity */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              {currentTenant.branding.logoUrl ? (
                <img
                  src={currentTenant.branding.logoUrl}
                  alt={currentTenant.name}
                  className="h-10 w-auto max-w-[120px] object-contain shrink-0"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-xs tracking-tight shrink-0"
                  style={{ backgroundColor: accentHex, color: accentInk }}
                >
                  {getClubMonogram(currentTenant.name, currentTenant.shortName)}
                </div>
              )}
              <div>
                <div
                  style={{ color: primaryInk, fontFamily: fontStack.heading }}
                  className="font-bold text-base tracking-tight"
                >
                  {currentTenant.name}
                </div>
                <div className="text-xs font-medium" style={{ color: accentHex }}>
                  {showVenueUI
                    ? selectedVenueObj
                      ? `${selectedVenueObj.shortName} · ${activeDetails.city}`
                      : `${concreteVenues.length} sedes · ${currentTenant.region}`
                    : `${activeDetails.city}, ${currentTenant.region} · ${currentTenant.country}`}
                </div>
              </div>
            </div>

            <p className="leading-relaxed text-xs max-w-sm" style={{ color: mutedColor }}>
              {showVenueUI && selectedVenueObj
                ? `${selectedVenueObj.name}: ${scopedCourtsCount} ${scopedCourtsCount === 1 ? 'pista' : 'pistas'} en ${activeDetails.city} con acceso inteligente por PIN, reservas online, escuela federada y tienda técnica.`
                : showVenueUI && (!currentTenant.branding.footerDescription || /8 pistas|ferrolterra/i.test(currentTenant.branding.footerDescription))
                ? `Club deportivo de pádel en ${currentTenant.region} con ${scopedCourtsCount} pistas repartidas en ${concreteVenues.length} sedes, reservas online, escuela federada y tienda técnica.`
                : currentTenant.branding.footerDescription ||
                  currentTenant.branding.heroSubtitle ||
                  `Club deportivo de pádel en ${activeDetails.city} con ${scopedCourtsCount} pistas, reservas online, escuela federada y tienda técnica.`}
            </p>

            <div className="space-y-2 text-xs" style={{ color: primaryInk }}>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accentHex }} />
                <span>
                  {showVenueUI && selectedVenueObj
                    ? `${activeDetails.address} · ${activeDetails.city}`
                    : activeDetails.address}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                <span className="tabular-nums">{activeDetails.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                <span>{activeDetails.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                style={{ backgroundColor: cardSurface, borderColor: subtleBorder, color: primaryInk }}
                className="w-9 h-9 rounded-full border flex items-center justify-center transition-opacity hover:opacity-80"
                aria-label="Instagram del club"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                style={{ backgroundColor: cardSurface, borderColor: subtleBorder, color: primaryInk }}
                className="w-9 h-9 rounded-full border flex items-center justify-center transition-opacity hover:opacity-80"
                aria-label="Facebook del club"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <span className="text-xs" style={{ color: mutedColor }}>
                @{currentTenant.slug}
              </span>
            </div>
          </div>

          {/* Instalaciones & Juego */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-wide" style={{ color: primaryInk }}>
              {t('footer.facilities', 'Instalaciones & Juego')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('courts')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.courts', 'Pistas y Tarifas')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('booking')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.booking', 'Reservar Pista Online')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('matches')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.matches', 'Partidos Abiertos Play!')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('teams')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  Equipos del Club
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('tournaments')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.tournaments', 'Torneos & Ligas')}
                </button>
              </li>
            </ul>
          </div>

          {/* Escuela & Servicios */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-wide" style={{ color: primaryInk }}>
              {t('footer.academy', 'Escuela & Servicios')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('academy')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.juniorSchool', 'Escuela de Menores')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('academy')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.privateClasses', 'Clases Particulares & Adultos')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('shop')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.officialShop', 'Tienda Oficial de Pádel')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('contact')}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                >
                  {t('footer.faq', 'Ubicación & Contacto')}
                </button>
              </li>
            </ul>
          </div>

          {/* Horarios dinámicos desde AdminSettings */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-wide" style={{ color: primaryInk }}>
              {t('footer.clubHours', 'Horarios del Club')}
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-1.5" style={{ color: accentHex }}>
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="font-semibold" style={{ color: primaryInk }}>
                  {showVenueUI && selectedVenueObj
                    ? `Horario · ${selectedVenueObj.shortName}`
                    : 'Apertura del Centro'}
                </span>
              </div>
              {activeDetails.openingHours.map((h, i) => (
                <div key={i} className="text-xs tabular-nums" style={{ color: mutedColor }}>
                  <span style={{ color: primaryInk }}>
                    {h.days}:
                  </span>{' '}
                  {h.hours}
                </div>
              ))}
            </div>

            <div className="pt-3 space-y-1" style={{ borderTop: `1px solid ${subtleBorder}` }}>
              <div className="text-xs">Zona Climatizada & Cafetería</div>
              <div className="text-xs">Aparcamiento Gratuito en Puerta</div>
            </div>
          </div>
        </div>

        {showVenueUI && (
          <div
            className="mt-10 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderTop: `1px solid ${subtleBorder}` }}
          >
            <div className="text-xs font-semibold shrink-0" style={{ color: primaryInk }}>
              Nuestras sedes
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {concreteVenues.map((venue) => {
                const isSelected = selectedVenueObj?.id === venue.id;
                const count = clubCourts.filter((c) => c.venueId === venue.id).length;
                return (
                  <button
                    key={venue.id}
                    type="button"
                    onClick={() => {
                      savePublicVenueId(currentTenant.id, venue.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    aria-pressed={isSelected}
                    style={
                      isSelected
                        ? { backgroundColor: accentHex, color: accentInk, borderColor: 'transparent' }
                        : { backgroundColor: cardSurface, color: primaryInk, borderColor: subtleBorder }
                    }
                    className="min-h-[34px] px-3 py-1.5 rounded-full border text-xs font-semibold transition hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    {venue.shortName} · {count}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Legal Row */}
        <div
          className={`${showVenueUI ? 'mt-6' : 'mt-12'} pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs`}
          style={{ borderTop: `1px solid ${subtleBorder}` }}
        >
          <div className="text-center sm:text-left flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span>© {new Date().getFullYear()} {currentTenant.name}. Todos los derechos reservados.</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span style={{ color: mutedColor }}>Tecnología Setmio</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => handleNav('legal')}
              className="hover:opacity-100 transition-opacity cursor-pointer whitespace-nowrap"
              style={{ color: primaryInk }}
            >
              Aviso Legal
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNav('legal')}
              className="hover:opacity-100 transition-opacity cursor-pointer whitespace-nowrap"
              style={{ color: primaryInk }}
            >
              Privacidad & Cookies
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setCurrentView('admin')}
              className="font-semibold cursor-pointer whitespace-nowrap transition-opacity hover:opacity-85"
              style={{ color: accentHex }}
            >
              Acceso Gestión
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
