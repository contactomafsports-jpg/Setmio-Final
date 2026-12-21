import { useState, useEffect, useCallback } from 'react';
import type { ClubVenue } from '../context/AppContext';
import type { Tenant } from '../types/database';

export const PUBLIC_VENUE_CHANGE_EVENT = 'setmio:public-venue-change';

export const getPublicVenueStorageKey = (tenantId: string) =>
  `setmio_wl_home_venue_${tenantId}`;

export interface PublicVenueOpeningHour {
  days: string;
  hours: string;
}

export interface PublicVenueDirectoryMeta {
  phone?: string;
  email?: string;
  openingHours?: PublicVenueOpeningHour[];
  coords: string;
  roadTop: string;
  roadBottom: string;
  accessNote: string;
}

export const PUBLIC_VENUE_DIRECTORY_META: Record<string, PublicVenueDirectoryMeta> = {
  'venue-san-mateo': {
    coords: '43.5245° N · 8.1728° W',
    roadTop: 'ENLACE AP-9 / AC-112',
    roadBottom: 'RÍO DO POZO · AVD. DOS PADELISTAS',
    accessNote: 'Acceso directo desde AP-9 salida 34 · Zona de aparcamiento en puerta',
  },
  'venue-coruna': {
    phone: '+34 981 24 18 60',
    email: 'coruna@padelsanmateo-demo.es',
    openingHours: [
      { days: 'Lunes a Viernes', hours: '08:00 - 23:00' },
      { days: 'Sábados', hours: '09:00 - 22:00' },
      { days: 'Domingos y Festivos', hours: '09:00 - 21:00' },
    ],
    coords: '43.3502° N · 8.4095° W',
    roadTop: 'ACCESO AC-11 / AP-9',
    roadBottom: 'MATOGRANDE · RÚA ENRIQUE MARIÑAS',
    accessNote: 'Rúa Enrique Mariñas 32, Matogrande · A Coruña',
  },
  'venue-santiago': {
    phone: '+34 981 56 42 10',
    email: 'santiago@padelsanmateo-demo.es',
    openingHours: [
      { days: 'Lunes a Viernes', hours: '08:30 - 23:00' },
      { days: 'Sábados', hours: '09:00 - 21:30' },
      { days: 'Domingos y Festivos', hours: '09:30 - 20:30' },
    ],
    coords: '42.9056° N · 8.5269° W',
    roadTop: 'ACCESO AP-9 / N-550',
    roadBottom: 'POLÍGONO DEL TAMBRE · VÍA EDISON',
    accessNote: 'Vía Edison 12, Polígono del Tambre · Santiago de Compostela',
  },
  'venue-vigo': {
    phone: '+34 986 41 75 20',
    email: 'vigo@padelsanmateo-demo.es',
    openingHours: [
      { days: 'Lunes a Viernes', hours: '08:00 - 22:30' },
      { days: 'Sábados', hours: '09:00 - 21:30' },
      { days: 'Domingos y Festivos', hours: '09:00 - 20:00' },
    ],
    coords: '42.2233° N · 8.7042° W',
    roadTop: 'ENLACE AP-9 / A-55',
    roadBottom: 'AVDA. DE MADRID · VIGO',
    accessNote: 'Avda. de Madrid 88, Vigo · Pontevedra',
  },
};

export function getSavedPublicVenueId(tenantId: string): string {
  if (typeof window === 'undefined') return 'all';
  try {
    return window.localStorage.getItem(getPublicVenueStorageKey(tenantId)) || 'all';
  } catch {
    return 'all';
  }
}

export function savePublicVenueId(tenantId: string, venueId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getPublicVenueStorageKey(tenantId), venueId);
  } catch {
    // Ignore storage errors (private mode / quota)
  }
  window.dispatchEvent(
    new CustomEvent(PUBLIC_VENUE_CHANGE_EVENT, {
      detail: { tenantId, venueId },
    })
  );
}

/**
 * Shared persistent venue selection for the white-label public site ONLY.
 * In single-venue mode (!showVenueUI), any multisede selection saved in localStorage
 * is strictly ignored so single-venue always renders only its own primary venue data.
 */
export function usePublicSelectedVenue(
  tenantId: string,
  concreteVenues: ClubVenue[],
  showVenueUI: boolean
) {
  const [rawVenueId, setRawVenueId] = useState<string>(() => getSavedPublicVenueId(tenantId));

  useEffect(() => {
    setRawVenueId(getSavedPublicVenueId(tenantId));
  }, [tenantId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storageKey = getPublicVenueStorageKey(tenantId);

    const handleCustomChange = (evt: Event) => {
      const detail = (evt as CustomEvent<{ tenantId: string; venueId: string }>).detail;
      if (detail && detail.tenantId === tenantId) {
        setRawVenueId(detail.venueId || 'all');
      }
    };

    const handleStorageChange = (evt: StorageEvent) => {
      if (evt.key === storageKey) {
        setRawVenueId(evt.newValue || 'all');
      }
    };

    window.addEventListener(PUBLIC_VENUE_CHANGE_EVENT, handleCustomChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener(PUBLIC_VENUE_CHANGE_EVENT, handleCustomChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [tenantId]);

  const primaryVenue = concreteVenues.find((v) => v.isMain) || concreteVenues[0];
  const primaryVenueId = primaryVenue?.id || 'venue-san-mateo';

  const effectiveVenueId =
    showVenueUI &&
    rawVenueId !== 'all' &&
    concreteVenues.some((v) => v.id === rawVenueId)
      ? rawVenueId
      : 'all';

  const selectedVenueObj =
    effectiveVenueId !== 'all'
      ? concreteVenues.find((v) => v.id === effectiveVenueId)
      : undefined;

  const activeVenue = showVenueUI ? selectedVenueObj || primaryVenue : primaryVenue;

  const setPublicVenueId = useCallback(
    (venueId: string) => {
      setRawVenueId(venueId);
      savePublicVenueId(tenantId, venueId);
    },
    [tenantId]
  );

  return {
    selectedVenueId: rawVenueId,
    effectiveVenueId,
    selectedVenueObj,
    primaryVenue,
    primaryVenueId,
    activeVenue,
    setPublicVenueId,
  };
}

export interface ResolvedPublicVenueDetails {
  address: string;
  city: string;
  phone: string;
  email: string;
  openingHours: PublicVenueOpeningHour[];
  mapsUrl: string;
  mapMeta: {
    coords: string;
    roadTop: string;
    roadBottom: string;
    accessNote: string;
  };
}

/**
 * Resolves a venue's own address, phone, email, opening hours, and map metadata
 * for the white-label public site without generic "centralita" / network fallbacks.
 */
export function resolvePublicVenueDetails(
  venue: ClubVenue | undefined,
  currentTenant: Tenant
): ResolvedPublicVenueDetails {
  const meta = venue ? PUBLIC_VENUE_DIRECTORY_META[venue.id] : undefined;

  const overridePhone =
    venue &&
    !venue.settingsOverride?.inheritClubSettings &&
    venue.settingsOverride?.contactPhone
      ? venue.settingsOverride.contactPhone
      : undefined;
  const overrideEmail =
    venue &&
    !venue.settingsOverride?.inheritClubSettings &&
    venue.settingsOverride?.contactEmail
      ? venue.settingsOverride.contactEmail
      : undefined;
  const overrideHours =
    venue &&
    !venue.settingsOverride?.inheritClubSettings &&
    venue.settingsOverride?.openingHours &&
    venue.settingsOverride.openingHours.length > 0
      ? venue.settingsOverride.openingHours
      : undefined;

  const address = venue?.address || currentTenant.address;
  const city = venue?.city || currentTenant.city;
  const phone = overridePhone || venue?.phone || meta?.phone || currentTenant.contactPhone;
  const email = overrideEmail || venue?.email || meta?.email || currentTenant.contactEmail;
  const openingHours =
    overrideHours || meta?.openingHours || currentTenant.settings.openingHours;

  const mapQuery = encodeURIComponent(`${address}, ${city}`);
  const mapMeta = meta
    ? {
        coords: meta.coords,
        roadTop: meta.roadTop,
        roadBottom: meta.roadBottom,
        accessNote: meta.accessNote,
      }
    : {
        coords: city,
        roadTop: 'ACCESO PRINCIPAL',
        roadBottom: address.toUpperCase(),
        accessNote: `${address} · ${city}`,
      };

  return {
    address,
    city,
    phone,
    email,
    openingHours,
    mapsUrl: `https://maps.google.com/?q=${mapQuery}`,
    mapMeta,
  };
}
