import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { SAN_MATEO_MEDIA } from '../../data/initialData';
import { DEMO_TEAMS } from './TeamsView';
import { formatEuro, formatDateDdMmYyyy, formatTime24h } from '../../lib/format';
import {
  computeCourtPricing,
  filterTournamentsForTenantAndVenue,
  formatTournamentDateRangeEs,
  getEffectiveTournamentStatus,
  getTournamentFeeScopeTextEs,
  getTournamentStatusLabelEs,
} from '../../lib/clubCoherence';
import { getContrastTextColor, hexToRgba, getClubFontStack, getClubThemeCssVars } from '../../lib/clubTheme';
import { usePublicSelectedVenue, resolvePublicVenueDetails } from '../../lib/publicVenue';
import { PageBlock } from '../../types/database';
import padelIndoorGreenImg from '../../assets/images/padel_indoor_green_1797854926670.jpg';
import padelOutdoorGreenImg from '../../assets/images/padel_outdoor_green_1797854929898.jpg';
import padelIndoorBlackImg from '../../assets/images/padel_indoor_black_1797854929232.jpg';
import clubLockerRoomsImg from '../../assets/images/club_locker_rooms_1797854930029.jpg';
import clubParkingExteriorImg from '../../assets/images/club_parking_exterior_1797854930720.jpg';
import clubCafeSocialImg from '../../assets/images/club_cafe_social_1797854929444.jpg';
import clubPosLoungeImg from '../../assets/images/club_pos_lounge_1796926783034.jpg';
import {
  Calendar,
  Clock,
  ArrowRight,
  Users,
  Heart,
  ShoppingBag,
  Trophy,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  KeyRound,
  Lightbulb,
  Car,
  Sparkles,
  ExternalLink,
  X,
  Star,
} from 'lucide-react';

const RevealSection: React.FC<{
  id?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ id, className = '', children }) => {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setVisible(true);
      return;
    }
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 motion-reduce:opacity-100 motion-reduce:translate-y-0'
      } ${className}`}
    >
      {children}
    </section>
  );
};

const formatEuroRange = (values: number[]): string | null => {
  const valid = values.filter((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0);
  if (valid.length === 0) return null;
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  if (Math.abs(max - min) < 0.005) return formatEuro(min);
  return `${formatEuro(min)} – ${formatEuro(max)}`;
};

type MembershipBillingCycle = 'monthly' | 'annual';

interface MembershipPlanBase {
  id: 'club' | 'plus' | 'unlimited';
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  recommended?: boolean;
}

/**
 * Single source of truth for sellable membership plans on the white-label public homepage.
 * - "Socio Club" annual fee (90,00 €) matches the real Cuota Anual Socio Numerario in initialData.ts.
 * - All annual savings and percentages are computed dynamically from monthlyPrice and annualPrice.
 */
const BASE_MEMBERSHIP_PLANS: MembershipPlanBase[] = [
  {
    id: 'club',
    name: 'Socio Club',
    tagline: 'Descuentos directos y prioridad para jugar todo el año.',
    monthlyPrice: 9,
    annualPrice: 90,
  },
  {
    id: 'plus',
    name: 'Socio Plus',
    tagline: 'Pensado para quien juega cada semana y compite en ligas.',
    monthlyPrice: 29,
    annualPrice: 290,
    recommended: true,
  },
  {
    id: 'unlimited',
    name: 'Socio Ilimitado',
    tagline: 'Máxima libertad en horario de mañana y ventajas completas.',
    monthlyPrice: 59,
    annualPrice: 590,
  },
];

const MEMBERSHIP_COMMITMENT_RULE =
  'Sin permanencia en pago mensual. En modalidad anual se realiza un único pago con renovación opcional.';

const LED_LEAD_MINUTES = 5;

const parseHexRgb = (hex?: string): [number, number, number] | null => {
  if (!hex) return null;
  const clean = hex.trim().replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
};

const relativeLuminance = ([r, g, b]: [number, number, number]): number => {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};

const rgbToHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b]
    .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
    .join('')}`;

/**
 * Preserves the club's accent hue (e.g. lime -> rich olive-lime) while ensuring
 * >= 5.2:1 contrast against both #FFFFFF and #F5F7F8 in light mode.
 */
const computeLightAccentInk = (accentHex: string, primaryHex: string): string => {
  const rgb = parseHexRgb(accentHex) || parseHexRgb(primaryHex) || [11, 26, 45];
  const maxC = Math.max(...rgb);
  const minC = Math.min(...rgb);
  const isNearNeutral = maxC - minC < 18 && relativeLuminance(rgb) > 0.35;
  const baseRgb = isNearNeutral ? parseHexRgb(primaryHex) || [11, 26, 45] : rgb;

  if (relativeLuminance(baseRgb) <= 0.13) {
    return rgbToHex(baseRgb[0], baseRgb[1], baseRgb[2]);
  }

  let lo = 0;
  let hi = 1;
  let best = baseRgb;
  for (let i = 0; i < 16; i += 1) {
    const mid = (lo + hi) / 2;
    const candidate: [number, number, number] = [
      baseRgb[0] * mid,
      baseRgb[1] * mid,
      baseRgb[2] * mid,
    ];
    if (relativeLuminance(candidate) <= 0.128) {
      best = candidate;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return rgbToHex(best[0], best[1], best[2]);
};

const getMembershipPlanPricing = (plan: MembershipPlanBase, cycle: MembershipBillingCycle) => {
  const annualWithoutDiscount = plan.monthlyPrice * 12;
  const annualSavings = Math.max(0, annualWithoutDiscount - plan.annualPrice);
  const annualSavingsPercent =
    annualWithoutDiscount > 0 ? Math.round((annualSavings / annualWithoutDiscount) * 100) : 0;
  const effectiveMonthlyAnnual = plan.annualPrice / 12;
  const currentPrice = cycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
  const periodLabel = cycle === 'annual' ? '/ año' : '/ mes';

  return {
    annualWithoutDiscount,
    annualSavings,
    annualSavingsPercent,
    effectiveMonthlyAnnual,
    currentPrice,
    periodLabel,
  };
};

interface ClubReviewItem {
  id: string;
  venueId: string;
  author: string;
  role: string;
  dateLabel: string;
  rating: 4 | 5;
  text: string;
}

interface FacilityHighlight {
  id: string;
  title: string;
  meta: string;
  description: string;
  image: string;
  alt: string;
}

const formatRatingEs = (value: number) => value.toFixed(1).replace('.', ',');

/**
 * Resolves a court card photo that accurately matches the court's surface and type
 * on the white-label public homepage (e.g. green turf never shows blue turf photos).
 */
const resolvePublicCourtPhoto = (court: {
  courtType: string;
  surface?: string;
  photoUrl?: string;
}) => {
  const surface = court.surface || '';
  if (/negro|black/i.test(surface)) {
    return padelIndoorBlackImg;
  }
  if (/verde|green|fibrilad/i.test(surface)) {
    return court.courtType === 'outdoor' ? padelOutdoorGreenImg : padelIndoorGreenImg;
  }
  return court.photoUrl || (court.courtType === 'outdoor' ? SAN_MATEO_MEDIA.outdoor : SAN_MATEO_MEDIA.indoor);
};

/**
 * Invented realistic player reviews per venue.
 * Sums & exact 1-decimal averages:
 * - Narón (5): [5,5,4,5,5] = 24 → 4,8 exact
 * - A Coruña (5): [5,4,5,5,4] = 23 → 4,6 exact
 * - Santiago (5): [5,5,4,5,5] = 24 → 4,8 exact
 * - Vigo (5): [4,5,5,4,5] = 23 → 4,6 exact
 * - Todas las sedes (20): 94 / 20 = 4,7 exact
 */
const CLUB_REVIEWS: ClubReviewItem[] = [
  // Narón
  {
    id: 'rev-n-1',
    venueId: 'venue-san-mateo',
    author: 'Marcos Ferreiro',
    role: 'Socio desde 2024',
    dateLabel: 'Hace 2 semanas',
    rating: 5,
    text: 'Juego los martes y jueves después del trabajo. El acceso con PIN te ahorra pasar por mostrador y la pista 1 panorámica mantiene muy bien el bote incluso en días húmedos.',
  },
  {
    id: 'rev-n-2',
    venueId: 'venue-san-mateo',
    author: 'Laura Pita',
    role: 'Alumna de escuela',
    dateLabel: 'Febrero 2026',
    rating: 5,
    text: 'Empecé en grupo de iniciación hace seis meses y no hemos sido nunca más de cuatro en pista. Los horarios de tarde son muy fáciles de cuadrar.',
  },
  {
    id: 'rev-n-3',
    venueId: 'venue-san-mateo',
    author: 'Diego Castro',
    role: 'Reserva habitual',
    dateLabel: 'Enero 2026',
    rating: 4,
    text: 'Muy buen ambiente y pistas cuidadas. A partir de las 19:30 cuesta un poco más aparcar cerca de la puerta, pero se soluciona llegando cinco minutos antes.',
  },
  {
    id: 'rev-n-4',
    venueId: 'venue-san-mateo',
    author: 'Carmen Vázquez',
    role: 'Jugadora de liga',
    dateLabel: 'Diciembre 2025',
    rating: 5,
    text: 'Se agradece poder dividir el pago en los partidos abiertos sin andar haciendo cuentas al final. La cafetería viene genial para tomar algo al acabar.',
  },
  {
    id: 'rev-n-5',
    venueId: 'venue-san-mateo',
    author: 'Iago Morales',
    role: 'Socio Plus',
    dateLabel: 'Noviembre 2025',
    rating: 5,
    text: 'Los vestuarios suelen estar impecables y la iluminación LED no deslumbra en los globos, que en otras naves se nota bastante.',
  },
  // A Coruña
  {
    id: 'rev-c-1',
    venueId: 'venue-coruna',
    author: 'Beatriz Salgado',
    role: 'Socia desde 2024',
    dateLabel: 'Hace 1 semana',
    rating: 5,
    text: 'La pista Black Edition es una pasada para partidos rápidos: el contraste de la bola se ve clarísimo. Reservamos allí siempre que queda libre.',
  },
  {
    id: 'rev-c-2',
    venueId: 'venue-coruna',
    author: 'Rubén Loureiro',
    role: 'Jugador de liga',
    dateLabel: 'Febrero 2026',
    rating: 4,
    text: 'Buen mantenimiento general y recepción muy atenta. En las pistas centrales se acumula un poco de ruido cuando hay torneo los sábados.',
  },
  {
    id: 'rev-c-3',
    venueId: 'venue-coruna',
    author: 'Noelia Pardo',
    role: 'Reserva habitual',
    dateLabel: 'Enero 2026',
    rating: 5,
    text: 'El barrio queda comodísimo saliendo de la oficina. Si vienes sin pala te dejan probar modelos de la tienda antes de decidirte.',
  },
  {
    id: 'rev-c-4',
    venueId: 'venue-coruna',
    author: 'Alberto Nogueira',
    role: 'Alumno de escuela',
    dateLabel: 'Diciembre 2025',
    rating: 5,
    text: 'Hice la prueba de nivel antes de apuntarme y acertaron de lleno con el grupo. Las sesiones son intensas pero se nota el progreso.',
  },
  {
    id: 'rev-c-5',
    venueId: 'venue-coruna',
    author: 'Sofía Barreiro',
    role: 'Socia Club',
    dateLabel: 'Noviembre 2025',
    rating: 4,
    text: 'Duchas amplias y buena zona social. Ojalá abran algún partido abierto más de nivel medio-bajo los domingos por la mañana.',
  },
  // Santiago
  {
    id: 'rev-s-1',
    venueId: 'venue-santiago',
    author: 'Daniel Otero',
    role: 'Socio desde 2025',
    dateLabel: 'Hace 3 días',
    rating: 5,
    text: 'En Santiago tener las cuatro pistas completamente cubiertas marca la diferencia cuando llueve toda la semana. Cero humedad en el cristal.',
  },
  {
    id: 'rev-s-2',
    venueId: 'venue-santiago',
    author: 'Patricia Gómez',
    role: 'Jugadora de pozo',
    dateLabel: 'Febrero 2026',
    rating: 5,
    text: 'Los pozos semanales están muy bien organizados y los cambios de pista se llevan al minuto. Buen ambiente sin importar tu nivel.',
  },
  {
    id: 'rev-s-3',
    venueId: 'venue-santiago',
    author: 'Adrián Seijas',
    role: 'Reserva habitual',
    dateLabel: 'Enero 2026',
    rating: 4,
    text: 'Muy buena temperatura dentro de la nave y aparcamiento sencillo en el polígono. En hora punta hay que reservar con unos días de margen.',
  },
  {
    id: 'rev-s-4',
    venueId: 'venue-santiago',
    author: 'Elena Domínguez',
    role: 'Socia Club',
    dateLabel: 'Diciembre 2025',
    rating: 5,
    text: 'Las pistas Mondo se sienten firmes en los arranques y apenas deslizan. Perfectas para cuidar las rodillas cuando juegas dos veces por semana.',
  },
  {
    id: 'rev-s-5',
    venueId: 'venue-santiago',
    author: 'Xosé Manuel Rial',
    role: 'Alumno de escuela',
    dateLabel: 'Noviembre 2025',
    rating: 5,
    text: 'Volví al pádel tras varios años parado y en la escuela me corrigieron empuñadura y posicionamiento desde el primer mes.',
  },
  // Vigo
  {
    id: 'rev-v-1',
    venueId: 'venue-vigo',
    author: 'Lucía Fernández',
    role: 'Reserva habitual',
    dateLabel: 'Hace 5 días',
    rating: 4,
    text: 'Las pistas exteriores al atardecer son una gozada. En pleno julio a mediodía se agradecería algo más de sombra entre partido y partido.',
  },
  {
    id: 'rev-v-2',
    venueId: 'venue-vigo',
    author: 'Óscar Iglesias',
    role: 'Socio Plus',
    dateLabel: 'Febrero 2026',
    rating: 5,
    text: 'Alternar entre las dos pistas indoor cuando hay viento y las cuatro exteriores en buen tiempo funciona muy bien. Siempre responden rápido por WhatsApp.',
  },
  {
    id: 'rev-v-3',
    venueId: 'venue-vigo',
    author: 'Marta Lorenzo',
    role: 'Jugadora de liga',
    dateLabel: 'Enero 2026',
    rating: 5,
    text: 'La entrada por Avda. de Madrid resulta muy cómoda y el césped verde exterior aguanta bien la arena sin quedar pesado.',
  },
  {
    id: 'rev-v-4',
    venueId: 'venue-vigo',
    author: 'Sergio Alonso',
    role: 'Socio desde 2024',
    dateLabel: 'Diciembre 2025',
    rating: 4,
    text: 'Buen trato del equipo y vestuarios cuidados. A última hora de la tarde el agua caliente tarda un momento en estabilizarse cuando coincide cambio de turno.',
  },
  {
    id: 'rev-v-5',
    venueId: 'venue-vigo',
    author: 'Andrea Blanco',
    role: 'Alumna de escuela',
    dateLabel: 'Noviembre 2025',
    rating: 5,
    text: 'Me costaba encontrar gente de mi nivel hasta que probé los partidos abiertos del club. Ahora juego fijo cada semana.',
  },
];

const getFacilitiesForScope = (
  showVenueUI: boolean,
  venueId: string
): FacilityHighlight[] => {
  const lockerCard: FacilityHighlight = {
    id: 'lockers',
    title: 'Vestuarios y duchas',
    meta: 'Climatizados · Taquillas',
    description:
      'Duchas amplias, bancos de madera y taquillas individuales para cambiarte antes o después del partido.',
    image: clubLockerRoomsImg,
    alt: 'Vestuarios modernos con taquillas oscuras, banco de madera y duchas acristaladas',
  };
  const cafeCard: FacilityHighlight = {
    id: 'cafe',
    title: 'Cafetería social',
    meta: 'Zona de descanso · Vistas a pista',
    description:
      'Barra de café, bebidas frías y mesas junto a la cristalera interior para comentar el partido.',
    image: clubCafeSocialImg,
    alt: 'Cafetería del club con barra de café y mesas frente a las pistas cubiertas',
  };
  const shopCard: FacilityHighlight = {
    id: 'shop',
    title: 'Tienda Oficial y recepción',
    meta: 'Palas de test · Pelotas y grips',
    description:
      'Asesoramiento técnico, material oficial y recogida en mostrador sin esperas.',
    image: clubPosLoungeImg,
    alt: 'Recepción y tienda oficial con pared de palas de pádel y zona de espera',
  };
  const makeParkingCard = (meta: string, description: string): FacilityHighlight => ({
    id: 'parking',
    title: 'Aparcamiento en puerta',
    meta,
    description,
    image: clubParkingExteriorImg,
    alt: 'Fachada del club y aparcamiento exterior señalizado junto a la entrada',
  });

  if (!showVenueUI) {
    return [
      {
        id: 'indoor-blue',
        title: 'Pistas indoor azul',
        meta: 'Césped Mondo y monofilamento · Cubiertas',
        description:
          'Pistas cubiertas de bote uniforme con iluminación LED sin deslumbramientos durante todo el año.',
        image: SAN_MATEO_MEDIA.indoor,
        alt: 'Pista cubierta de pádel con césped azul y cristal panorámico',
      },
      {
        id: 'indoor-green',
        title: 'Pistas indoor césped verde',
        meta: 'Césped fibrilado 12mm · Cubiertas',
        description:
          'Dos pistas interiores de césped fibrilado verde con bote ligeramente más suave e iluminación LED.',
        image: padelIndoorGreenImg,
        alt: 'Pista cubierta de pádel con césped artificial verde y estructura metálica oscura',
      },
      {
        id: 'outdoor-green',
        title: 'Pista exterior césped verde',
        meta: 'Aire libre · Focos LED',
        description:
          'Superficie fibrilada verde con iluminación nocturna y entorno despejado para jugar al aire libre.',
        image: padelOutdoorGreenImg,
        alt: 'Pista exterior de pádel al atardecer con césped verde y focos LED',
      },
      lockerCard,
      cafeCard,
      shopCard,
      makeParkingCard(
        'Acceso directo · Plazas señalizadas',
        'Estacionamiento exterior justo frente a la entrada principal del club.'
      ),
    ];
  }

  if (venueId === 'all') {
    return [
      {
        id: 'indoor-blue',
        title: 'Pistas indoor azul',
        meta: 'Mondo y monofilamento azul',
        description:
          'Presentes en las cuatro sedes, con cristal panorámico y foco LED homogéneo.',
        image: SAN_MATEO_MEDIA.indoor,
        alt: 'Pista cubierta de pádel con césped azul y paredes panorámicas',
      },
      {
        id: 'indoor-green',
        title: 'Pistas indoor césped verde',
        meta: 'Narón y A Coruña',
        description:
          'Césped fibrilado verde en nave cubierta, ideal para quienes buscan un bote ligeramente más suave.',
        image: padelIndoorGreenImg,
        alt: 'Pista cubierta de pádel con césped artificial verde y estructura metálica oscura',
      },
      {
        id: 'indoor-black',
        title: 'Pista indoor Black Edition',
        meta: 'Exclusiva en A Coruña',
        description:
          'Superficie monofilamento negro de alto contraste para una lectura limpia de la bola.',
        image: padelIndoorBlackImg,
        alt: 'Pista cubierta de pádel con césped negro de alto contraste y líneas blancas',
      },
      {
        id: 'outdoor-green',
        title: 'Pistas outdoor césped verde',
        meta: 'Narón, A Coruña y Vigo',
        description:
          'Pistas exteriores con hierba fibrilada verde e iluminación LED para jugar al atardecer.',
        image: padelOutdoorGreenImg,
        alt: 'Pista exterior de pádel con césped verde e iluminación LED al atardecer',
      },
      lockerCard,
      cafeCard,
      shopCard,
      makeParkingCard(
        'Todas las sedes · Acceso rápido',
        'Estacionamiento exterior junto a la entrada principal en los cuatro centros.'
      ),
    ];
  }

  if (venueId === 'venue-coruna') {
    return [
      {
        id: 'coruna-black',
        title: 'Pista 1 · Black Edition',
        meta: 'Indoor · Monofilamento negro',
        description:
          'Pista central con superficie negra de alto contraste e iluminación lineal LED.',
        image: padelIndoorBlackImg,
        alt: 'Pista cubierta Black Edition con césped negro y líneas blancas',
      },
      {
        id: 'coruna-blue',
        title: 'Pistas indoor azul',
        meta: 'Mondo y monofilamento azul',
        description:
          'Pistas cubiertas de cristal panorámico preparadas para juego diario y ligas.',
        image: SAN_MATEO_MEDIA.indoor,
        alt: 'Pista cubierta de pádel con césped azul en la sede de A Coruña',
      },
      lockerCard,
      cafeCard,
      shopCard,
      makeParkingCard(
        'Matogrande · Acceso AC-11',
        'Plazas de aparcamiento junto a la entrada de Rúa Enrique Mariñas 32.'
      ),
    ];
  }

  if (venueId === 'venue-santiago') {
    return [
      {
        id: 'santiago-pro',
        title: 'Pistas panorámicas Pro',
        meta: 'Indoor · Mondo azul oficial',
        description:
          'Dos pistas principales cubiertas con césped Mondo Supercourt XN y cristal sin postes.',
        image: SAN_MATEO_MEDIA.indoor,
        alt: 'Pista panorámica cubierta con césped azul en Santiago',
      },
      {
        id: 'santiago-club',
        title: 'Pistas indoor climatizadas',
        meta: '4 pistas 100% cubiertas',
        description:
          'Toda la instalación bajo cubierta con césped azul para jugar sin depender de la lluvia.',
        image: SAN_MATEO_MEDIA.hero,
        alt: 'Interior de pistas cubiertas con césped azul y techo oscuro',
      },
      lockerCard,
      cafeCard,
      shopCard,
      makeParkingCard(
        'Polígono del Tambre · AP-9',
        'Estacionamiento cómodo frente al acceso de Vía Edison 12.'
      ),
    ];
  }

  if (venueId === 'venue-vigo') {
    return [
      {
        id: 'vigo-outdoor',
        title: 'Pistas outdoor césped verde',
        meta: '4 pistas · Focos LED',
        description:
          'Cuatro pistas exteriores de hierba fibrilada verde preparadas para partidos de día y noche.',
        image: padelOutdoorGreenImg,
        alt: 'Pista exterior de pádel con césped verde en Vigo',
      },
      {
        id: 'vigo-indoor',
        title: 'Pistas indoor azul',
        meta: '2 pistas cubiertas',
        description:
          'Pistas interiores con césped azul Mondo y monofilamento para los días de viento o lluvia.',
        image: SAN_MATEO_MEDIA.indoor,
        alt: 'Pista cubierta de pádel con césped azul en Vigo',
      },
      lockerCard,
      cafeCard,
      shopCard,
      makeParkingCard(
        'Avda. de Madrid · A-55',
        'Acceso directo desde la red principal con aparcamiento frente a la puerta.'
      ),
    ];
  }

  // Narón (venue-san-mateo)
  return [
    {
      id: 'naron-blue',
      title: 'Pistas indoor azul WPT',
      meta: 'Mondo y monofilamento · Cubiertas',
      description:
        'Pistas cubiertas de cristal panorámico y bote uniforme con acceso autónomo.',
      image: SAN_MATEO_MEDIA.indoor,
      alt: 'Pista cubierta de pádel con césped azul y cristal panorámico en Narón',
    },
    {
      id: 'naron-indoor-green',
      title: 'Pistas indoor césped verde',
      meta: 'Césped fibrilado 12mm · Cubiertas',
      description:
        'Dos pistas interiores de césped fibrilado verde con bote ligeramente más suave e iluminación LED.',
      image: padelIndoorGreenImg,
      alt: 'Pista cubierta de pádel con césped artificial verde en Narón',
    },
    {
      id: 'naron-outdoor',
      title: 'Pista exterior césped verde',
      meta: 'Pista 8 · Outdoor Jardín',
      description:
        'Pista al aire libre de césped fibrilado verde con iluminación LED nocturna.',
      image: padelOutdoorGreenImg,
      alt: 'Pista exterior de pádel con césped verde en Narón',
    },
    lockerCard,
    cafeCard,
    shopCard,
    makeParkingCard(
      'Río do Pozo · AP-9 salida 34',
      'Plazas exteriores señalizadas en la puerta de Avda. dos Padelistas 14.'
    ),
  ];
};

export const HomeView: React.FC = () => {
  const {
    currentTenant,
    courts,
    venues,
    coaches,
    academyGroups,
    tournaments,
    products,
    openMatches,
    pageBlocks,
    setPublicPage,
    setSelectedCourtsForBooking,
    setNewBookingDraft,
    setSelectedTeamId,
    addToCart,
    toggleFavorite,
    isFavorite,
    isMultiVenue,
    triggerDemoToast,
  } = useApp();

  const branding = currentTenant.branding;
  const primaryHex = branding?.primaryColor || '#0B1A2D';
  const accentHex = branding?.accentColor || '#B7F229';
  const accentInk = getContrastTextColor(accentHex);
  const lightAccentInk = computeLightAccentInk(accentHex, primaryHex);
  const primaryInk = getContrastTextColor(primaryHex);
  const isLightPrimary = primaryInk === '#0B1A2D';
  const fontStack = getClubFontStack(branding?.fontFamily);
  const eyebrowClass =
    'text-xs font-bold uppercase tracking-[0.14em] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
  const emphasisIconClass =
    'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';

  // Quick availability form state
  const todayIso = new Date().toISOString().split('T')[0];
  const [searchDate, setSearchDate] = useState(todayIso);
  const [searchSlot, setSearchSlot] = useState<'morning' | 'afternoon' | 'prime'>('afternoon');
  const [searchPlayers, setSearchPlayers] = useState<'4' | '2' | 'indoor'>('4');

  // Courts filter
  const [courtFilter, setCourtFilter] = useState<'all' | 'indoor' | 'outdoor' | 'single'>('all');

  // Shop filter & pagination
  const [shopCategory, setShopCategory] = useState<'all' | 'palas' | 'zapatillas' | 'accesorios'>('all');
  const [shopPage, setShopPage] = useState(0);

  // FAQ accordion & Reviews expand state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Membership plans & signup request modal state
  const [membershipBillingCycle, setMembershipBillingCycle] =
    useState<MembershipBillingCycle>('monthly');
  const [membershipModalOpen, setMembershipModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<MembershipPlanBase['id']>('plus');
  const [modalBillingCycle, setModalBillingCycle] =
    useState<MembershipBillingCycle>('monthly');
  const [memberReqName, setMemberReqName] = useState('');
  const [memberReqContact, setMemberReqContact] = useState('');
  const [memberReqAcceptRules, setMemberReqAcceptRules] = useState(false);
  const [memberReqError, setMemberReqError] = useState('');
  const [memberReqSubmitted, setMemberReqSubmitted] = useState(false);

  useEffect(() => {
    if (!membershipModalOpen || typeof window === 'undefined') return;
    const handleEsc = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') {
        setMembershipModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [membershipModalOpen]);

  // Venue scoping (shared persistent selection; single-venue strictly ignores multisede storage)
  const concreteVenues = venues.filter((v) => v.id !== 'all' && !v.archived);
  const showVenueUI = isMultiVenue && concreteVenues.length > 1;
  const {
    effectiveVenueId: effectiveCourtVenueId,
    selectedVenueObj,
    primaryVenue,
    primaryVenueId,
    activeVenue,
    setPublicVenueId,
  } = usePublicSelectedVenue(currentTenant.id, concreteVenues, showVenueUI);

  const resolveVenueShortLabel = (venueId?: string, fallbackName?: string) => {
    if (venueId) {
      const found = concreteVenues.find((v) => v.id === venueId);
      if (found) return found.shortName;
    }
    if (fallbackName) return fallbackName.split('·')[0].trim();
    return primaryVenue?.shortName || currentTenant.city;
  };

  // Scoped club courts, academy, coaches, open matches & tournaments
  const clubCourts = courts.filter(
    (c) =>
      (!c.tenantId || c.tenantId === currentTenant.id) &&
      (showVenueUI || !c.venueId || c.venueId === primaryVenueId)
  );

  const selectVenue = (venueId: string) => {
    setPublicVenueId(venueId);
    if (venueId !== 'all' && courtFilter !== 'all') {
      const targetCourts = clubCourts.filter((c) => c.venueId === venueId);
      const hasMatch = targetCourts.some((c) => {
        if (courtFilter === 'indoor') return c.courtType === 'indoor';
        if (courtFilter === 'outdoor') return c.courtType === 'outdoor' || c.courtType === 'covered';
        if (courtFilter === 'single') return c.isSingle;
        return true;
      });
      if (!hasMatch) {
        setCourtFilter('all');
      }
    }
  };

  const resolveVenueDetails = (venue?: (typeof concreteVenues)[number]) =>
    resolvePublicVenueDetails(venue, currentTenant);

  const venueFilteredCourts =
    effectiveCourtVenueId === 'all'
      ? clubCourts
      : clubCourts.filter((c) => c.venueId === effectiveCourtVenueId);

  // Scoped reviews & facilities (single-venue strictly uses primary venue only)
  const activeReviews = showVenueUI
    ? effectiveCourtVenueId === 'all'
      ? CLUB_REVIEWS
      : CLUB_REVIEWS.filter((r) => r.venueId === effectiveCourtVenueId)
    : CLUB_REVIEWS.filter((r) => r.venueId === primaryVenueId);

  const reviewCount = activeReviews.length;
  const reviewAverage =
    reviewCount > 0
      ? activeReviews.reduce((acc, item) => acc + item.rating, 0) / reviewCount
      : 0;
  const reviewAverageLabel = formatRatingEs(reviewAverage);
  const reviewDistribution = ([5, 4, 3] as const).map((stars) => {
    const count = activeReviews.filter((r) => r.rating === stars).length;
    const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
    return { stars, count, pct };
  });
  const visibleReviews =
    showAllReviews || activeReviews.length <= 6
      ? activeReviews
      : activeReviews.slice(0, 6);

  const facilityHighlights = getFacilitiesForScope(
    showVenueUI,
    showVenueUI ? effectiveCourtVenueId : primaryVenueId
  );

  useEffect(() => {
    setShowAllReviews(false);
  }, [effectiveCourtVenueId, showVenueUI]);

  const filteredCourts = venueFilteredCourts.filter((c) => {
    if (courtFilter === 'indoor') return c.courtType === 'indoor';
    if (courtFilter === 'outdoor') return c.courtType === 'outdoor' || c.courtType === 'covered';
    if (courtFilter === 'single') return c.isSingle;
    return true;
  });

  const venueIndoorCount = venueFilteredCourts.filter((c) => c.courtType === 'indoor').length;
  const venueOutdoorCount = venueFilteredCourts.filter(
    (c) => c.courtType === 'outdoor' || c.courtType === 'covered'
  ).length;
  const venueSingleCount = venueFilteredCourts.filter((c) => c.isSingle).length;

  const visibleAcademyGroups = academyGroups.filter(
    (g) => showVenueUI || !g.venueId || g.venueId === primaryVenueId
  );
  const visibleCoaches = coaches.filter(
    (c) => showVenueUI || !c.venueId || c.venueId === primaryVenueId
  );

  const nowTs = Date.now();
  const upcomingOpenMatches = openMatches
    .filter((m) => {
      if (!showVenueUI && m.venueId && m.venueId !== primaryVenueId) return false;
      const startTs = new Date(m.startTime).getTime();
      return isNaN(startTs) ? true : startTs >= nowTs - 3600 * 1000;
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 4);

  const activeTournaments = filterTournamentsForTenantAndVenue(
    tournaments,
    currentTenant.id,
    showVenueUI,
    [],
    primaryVenueId
  ).filter((tItem) => {
    const effective = getEffectiveTournamentStatus(tItem, nowTs);
    return effective !== 'completed' && effective !== 'draft';
  });

  const clubProducts = products.filter((p) => {
    if (shopCategory === 'all') return true;
    return p.category === shopCategory;
  });
  const PRODUCTS_PER_PAGE = 4;
  const totalShopPages = Math.max(1, Math.ceil(clubProducts.length / PRODUCTS_PER_PAGE));
  const safeShopPage = Math.min(shopPage, totalShopPages - 1);
  const visibleProducts = clubProducts.slice(
    safeShopPage * PRODUCTS_PER_PAGE,
    (safeShopPage + 1) * PRODUCTS_PER_PAGE
  );

  // Block lookup from Marca Blanca
  const blockMap = new Map<PageBlock['type'], PageBlock>();
  pageBlocks.forEach((b) => blockMap.set(b.type, b));
  const isBlockVisible = (type: PageBlock['type']) => {
    const found = blockMap.get(type);
    return found ? found.isVisible : true;
  };
  const blockMeta = (type: PageBlock['type'], fallbackTitle: string, fallbackSubtitle: string, fallbackCta?: string) => {
    const found = blockMap.get(type);
    return {
      title: found?.title || fallbackTitle,
      subtitle: found?.subtitle || fallbackSubtitle,
      ctaText: found?.ctaText || fallbackCta,
    };
  };

  // Actions
  const handleQuickAvailabilitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const slotTimeMap = {
      morning: '10:30',
      afternoon: '18:30',
      prime: '20:00',
    };
    const scopedPool = venueFilteredCourts.length > 0 ? venueFilteredCourts : clubCourts;
    const targetCourt =
      searchPlayers === '2'
        ? scopedPool.find((c) => c.isSingle) || scopedPool[0]
        : searchPlayers === 'indoor'
        ? scopedPool.find((c) => c.courtType === 'indoor') || scopedPool[0]
        : scopedPool[0];

    setNewBookingDraft({
      date: searchDate,
      time: slotTimeMap[searchSlot],
      courtId: targetCourt?.id,
      duration: 90,
      playersCount: searchPlayers === '2' ? 2 : 4,
    });
    if (targetCourt) {
      setSelectedCourtsForBooking([targetCourt.id]);
    }
    setPublicPage('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookCourt = (courtId: string) => {
    setNewBookingDraft({
      date: searchDate,
      time: '18:30',
      courtId,
      duration: 90,
    });
    setSelectedCourtsForBooking([courtId]);
    setPublicPage('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      triggerDemoToast('Faltan datos obligatorios', 'Completa tu nombre, email y consulta antes de enviar.', 'warning');
      return;
    }
    if (!contactConsent) {
      triggerDemoToast('Acepta la política de privacidad', 'Marca la casilla de consentimiento antes de enviar tu consulta.', 'warning');
      return;
    }
    setContactSubmitted(true);
    triggerDemoToast(
      'Consulta enviada',
      `Hemos recibido tu mensaje para ${currentTenant.shortName}. Te responderemos muy pronto.`,
      'success'
    );
  };

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const policies = currentTenant.settings.policies;
  const classVouchers = currentTenant.settings.classVouchers || [];
  const heroPhoto = branding.heroImageUrl || SAN_MATEO_MEDIA.hero;
  const activeVenueDetails = resolveVenueDetails(activeVenue);
  const activeCleanPhone = (activeVenueDetails.phone || currentTenant.whatsappNumber || '').replace(/[^\d+]/g, '');
  const activeWhatsappNumber = (
    activeVenueDetails.phone || currentTenant.whatsappNumber || ''
  ).replace(/[^\d+]/g, '');
  const whatsappUrl = `https://wa.me/${activeWhatsappNumber.replace('+', '')}?text=${encodeURIComponent(
    selectedVenueObj
      ? `Hola, escribo desde la web de ${currentTenant.name} (${selectedVenueObj.shortName}) para consultar disponibilidad.`
      : currentTenant.settings.whatsappGreetingMessage ||
        `Hola, escribo desde la web de ${currentTenant.name} para consultar disponibilidad.`
  )}`;

  const memberCourtDiscount = policies?.memberCourtDiscountPercent ?? 20;
  const memberShopDiscount = policies?.memberShopDiscountPercent ?? 10;
  const bookingAdvanceDays = currentTenant.settings.bookingAdvanceDays ?? 14;
  const cancellationWindowHours = policies?.cancellationWindowHours ?? 12;
  const cancellationPenaltyPercent = policies?.cancellationPenaltyPercent ?? 50;

  // Venue-coherent membership scope (single-venue never mentions venues or network)
  const membershipScopeLabel = showVenueUI
    ? selectedVenueObj
      ? `Válido en ${selectedVenueObj.shortName}`
      : `Válido en todas las sedes (${concreteVenues.length})`
    : null;

  const membershipPlans = BASE_MEMBERSHIP_PLANS.map((plan) => {
    const features =
      plan.id === 'club'
        ? [
            `${memberCourtDiscount}% de descuento en alquiler de pistas`,
            `${memberShopDiscount}% de descuento en Tienda Oficial`,
            `Reserva prioritaria hasta ${bookingAdvanceDays} días`,
          ]
        : plan.id === 'plus'
        ? [
            `${memberCourtDiscount}% en pistas y 1 partido Play! al mes incluido`,
            `${memberShopDiscount}% de descuento en Tienda Oficial`,
            `Reserva prioritaria hasta ${bookingAdvanceDays + 7} días`,
            'Inscripción preferente en ligas y torneos',
          ]
        : [
            'Juego libre incluido en franja valle (L–V mañana)',
            `${memberCourtDiscount}% en hora punta y ${memberShopDiscount}% en Tienda`,
            `Reserva prioritaria hasta ${bookingAdvanceDays + 14} días`,
            'Taquilla y acceso preferente a clinics',
          ];

    return {
      ...plan,
      features,
      pricing: getMembershipPlanPricing(plan, membershipBillingCycle),
    };
  });

  const maxAnnualSavingsPercent = Math.max(
    ...membershipPlans.map((p) => p.pricing.annualSavingsPercent)
  );
  const activeModalPlanBase =
    membershipPlans.find((p) => p.id === selectedPlanId) || membershipPlans[1];
  const activeModalPlan = {
    ...activeModalPlanBase,
    pricing: getMembershipPlanPricing(activeModalPlanBase, modalBillingCycle),
  };

  const openMembershipModal = (planId: MembershipPlanBase['id']) => {
    setSelectedPlanId(planId);
    setModalBillingCycle(membershipBillingCycle);
    setMemberReqError('');
    setMemberReqSubmitted(false);
    setMembershipModalOpen(true);
  };

  const closeMembershipModal = () => {
    setMembershipModalOpen(false);
    setMemberReqError('');
  };

  const handleMembershipRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = memberReqName.trim();
    const trimmedContact = memberReqContact.trim();
    if (!trimmedName || !trimmedContact) {
      setMemberReqError('Indica tu nombre completo y un correo electrónico o teléfono de contacto.');
      return;
    }
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const digitsOnly = trimmedContact.replace(/\D/g, '');
    const looksLikePhone = digitsOnly.length >= 9;
    if (!looksLikeEmail && !looksLikePhone) {
      setMemberReqError('Introduce un correo válido o un teléfono de al menos 9 dígitos.');
      return;
    }
    if (!memberReqAcceptRules) {
      setMemberReqError('Debes aceptar las normas y condiciones de abono para enviar la solicitud.');
      return;
    }
    setMemberReqError('');
    setMemberReqSubmitted(true);
    triggerDemoToast(
      'Solicitud de alta recibida',
      `Hemos registrado tu interés en ${activeModalPlan.name}. El equipo te contactará para completar el alta.`,
      'success'
    );
  };

  const faqs = [
    {
      q: '¿Qué planes de socio ofrecéis y tienen permanencia?',
      a: `En cuota ${membershipBillingCycle === 'annual' ? 'anual' : 'mensual'} ofrecemos ${membershipPlans
        .map((p) => `${p.name} (${formatEuro(p.pricing.currentPrice)}\u00A0${p.pricing.periodLabel})`)
        .join(', ')}. ${MEMBERSHIP_COMMITMENT_RULE} El pago anual supone un ${maxAnnualSavingsPercent}% de ahorro frente a la tarifa mensual.`,
    },
    {
      q: '¿Cómo funciona el acceso a pista y el encendido de luces LED?',
      a: `Al confirmar tu reserva online recibirás un código PIN temporal de 4 dígitos. La puerta inteligente se habilita durante tu franja y la iluminación LED se activa automáticamente ${LED_LEAD_MINUTES} minutos antes de comenzar.`,
    },
    {
      q: '¿Hasta cuándo puedo cancelar o modificar una reserva sin coste?',
      a: `Puedes cancelar tu reserva gratuitamente hasta ${cancellationWindowHours} horas antes del inicio del partido. Fuera de ese plazo se aplica una penalización del ${cancellationPenaltyPercent}%.`,
    },
    {
      q: '¿Puedo dividir el pago entre los 4 jugadores en Partidos Abiertos?',
      a: 'Sí. Tanto en reservas privadas como en Partidos Abiertos Play! cada jugador abona únicamente su parte proporcional sin adelantar el importe total de la pista.',
    },
    {
      q: '¿Necesito hacer prueba de nivel antes de apuntarme a la Escuela?',
      a: 'Recomendamos solicitar una valoración breve gratuita de 15 minutos con nuestro equipo técnico para ubicarte en el grupo que mejor encaje con tu nivel y horario.',
    },
    {
      q: '¿Tenéis palas de test y alquiler de material en el club?',
      a: 'Sí, en recepción y en nuestra Tienda Oficial dispones de modelos Bullpadel y Nox para probar en pista antes de comprar, además de pelotas y grips.',
    },
  ];

  // Dynamic ordered blocks below hero + quick search.
  // When using the uncustomized default order, arrange into a logical commercial sequence:
  // pistas -> espacios -> ventajas -> escuela -> equipos -> torneos -> partidos -> tienda -> socios -> reseñas -> tarifas -> ubicación -> contacto -> faq.
  const LEGACY_DEFAULT_ORDER: PageBlock['type'][] = [
    'courts_grid',
    'advantages_grid',
    'academy_teaser',
    'teams_showcase',
    'tournaments_banner',
    'open_matches_preview',
    'featured_products',
    'rates_table',
    'venues_map',
    'contact_card',
    'membership_rules',
    'faq_section',
  ];
  const COMMERCIAL_ORDER: PageBlock['type'][] = [
    'courts_grid',
    'advantages_grid',
    'academy_teaser',
    'teams_showcase',
    'tournaments_banner',
    'open_matches_preview',
    'featured_products',
    'membership_rules',
    'rates_table',
    'venues_map',
    'contact_card',
    'faq_section',
  ];
  const sortedVisibleBlocks = [...pageBlocks]
    .filter((b) => b.isVisible && b.type !== 'hero' && b.type !== 'quick_booking')
    .sort((a, b) => a.order - b.order);
  const matchesLegacyOrder =
    sortedVisibleBlocks.length === LEGACY_DEFAULT_ORDER.filter((type) => sortedVisibleBlocks.some((b) => b.type === type)).length &&
    sortedVisibleBlocks.every((block, idx, arr) => {
      const currIdx = LEGACY_DEFAULT_ORDER.indexOf(block.type);
      if (currIdx === -1) return false;
      if (idx === 0) return true;
      const prevIdx = LEGACY_DEFAULT_ORDER.indexOf(arr[idx - 1].type);
      return currIdx > prevIdx;
    });
  const orderedBlocks = matchesLegacyOrder
    ? [...sortedVisibleBlocks].sort(
        (a, b) => COMMERCIAL_ORDER.indexOf(a.type) - COMMERCIAL_ORDER.indexOf(b.type)
      )
    : sortedVisibleBlocks;

  const anchorChips: { id: string; label: string }[] = [];
  const hasVisibleCourtsGrid = orderedBlocks.some((b) => b.type === 'courts_grid');
  const hasVisibleMembership = orderedBlocks.some((b) => b.type === 'membership_rules');
  const hasVisibleFaq = orderedBlocks.some((b) => b.type === 'faq_section');
  const pushChipForBlock = (type: PageBlock['type']) => {
    switch (type) {
      case 'courts_grid':
        anchorChips.push({ id: 'instalaciones', label: `Pistas (${venueFilteredCourts.length})` });
        anchorChips.push({ id: 'espacios', label: 'Espacios' });
        break;
      case 'advantages_grid':
        anchorChips.push({ id: 'ventajas', label: 'Ventajas' });
        break;
      case 'academy_teaser':
        anchorChips.push({ id: 'escuela', label: 'Escuela' });
        break;
      case 'teams_showcase':
        anchorChips.push({ id: 'equipos', label: 'Equipos' });
        break;
      case 'tournaments_banner':
        anchorChips.push({ id: 'torneos', label: 'Torneos' });
        break;
      case 'open_matches_preview':
        anchorChips.push({ id: 'partidos-abiertos', label: 'Partidos Abiertos' });
        break;
      case 'featured_products':
        anchorChips.push({ id: 'tienda', label: 'Tienda Oficial' });
        break;
      case 'membership_rules':
        anchorChips.push({ id: 'socios', label: 'Socios' });
        anchorChips.push({ id: 'resenas', label: `Reseñas (${reviewCount})` });
        break;
      case 'rates_table':
        anchorChips.push({ id: 'tarifas', label: 'Tarifas' });
        break;
      case 'venues_map':
        anchorChips.push({ id: 'sede', label: showVenueUI ? 'Sedes' : 'Ubicación' });
        break;
      case 'contact_card':
        anchorChips.push({ id: 'contacto', label: 'Contacto' });
        break;
      case 'faq_section':
        if (!hasVisibleMembership) {
          anchorChips.push({ id: 'resenas', label: `Reseñas (${reviewCount})` });
        }
        anchorChips.push({ id: 'faq', label: 'FAQ' });
        break;
      default:
        break;
    }
  };
  orderedBlocks.forEach((b) => pushChipForBlock(b.type));
  if (!hasVisibleCourtsGrid) {
    anchorChips.push({ id: 'espacios', label: 'Espacios' });
  }
  if (!hasVisibleMembership && !hasVisibleFaq) {
    anchorChips.push({ id: 'resenas', label: `Reseñas (${reviewCount})` });
  }

  const renderSectionByType = (type: PageBlock['type']) => {
    switch (type) {
      case 'courts_grid': {
        const courtBreakdown =
          venueOutdoorCount > 0
            ? `${venueIndoorCount} indoor y ${venueOutdoorCount} exterior${venueOutdoorCount === 1 ? '' : 'es'}`
            : `${venueIndoorCount} indoor climatizadas`;
        const dynamicCourtsTitle = showVenueUI
          ? selectedVenueObj
            ? `Nuestras ${venueFilteredCourts.length} Pistas en ${selectedVenueObj.shortName}`
            : `Nuestras ${venueFilteredCourts.length} Pistas en ${concreteVenues.length} Sedes`
          : `Nuestras ${venueFilteredCourts.length} Pistas en ${currentTenant.city}`;
        const dynamicCourtsSubtitle = showVenueUI
          ? selectedVenueObj
            ? `${courtBreakdown} en ${selectedVenueObj.shortName} con superficies homologadas e iluminación LED.`
            : `${courtBreakdown} repartidas entre nuestras ${concreteVenues.length} sedes con superficies homologadas e iluminación LED.`
          : `${courtBreakdown} con superficies homologadas e iluminación LED.`;
        const rawCourtsMeta = blockMeta(
          'courts_grid',
          dynamicCourtsTitle,
          dynamicCourtsSubtitle
        );
        const isDefaultCourtsTitle = /^Nuestras\s+\d+\s+Pistas/i.test(rawCourtsMeta.title);
        const isDefaultCourtsSubtitle = /^\d+\s+pistas\s+indoor/i.test(rawCourtsMeta.subtitle);
        const courtsTitle = isDefaultCourtsTitle ? dynamicCourtsTitle : rawCourtsMeta.title;
        const courtsSubtitle = isDefaultCourtsSubtitle ? dynamicCourtsSubtitle : rawCourtsMeta.subtitle;

        return (
          <RevealSection key="courts_grid" id="instalaciones" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-10 sm:pb-14 scroll-mt-20">
            <div className="space-y-4 sm:space-y-5 mb-6 sm:mb-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className={eyebrowClass}>
                    {showVenueUI
                      ? selectedVenueObj
                        ? selectedVenueObj.shortName
                        : `${concreteVenues.length} Sedes Oficiales`
                      : 'Instalaciones Oficiales'}
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance"
                  >
                    {courtsTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
                    {courtsSubtitle}
                  </p>
                </div>

                {/* Type filter tabs */}
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full self-start">
                  {[
                    { id: 'all', label: `Todas (${venueFilteredCourts.length})` },
                    { id: 'indoor', label: `Indoor (${venueIndoorCount})` },
                    { id: 'outdoor', label: `Exterior (${venueOutdoorCount})` },
                    { id: 'single', label: `Individual (${venueSingleCount})` },
                  ].map((tab) => {
                    const active = courtFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCourtFilter(tab.id as any)}
                        style={active ? { backgroundColor: primaryHex, color: getContrastTextColor(primaryHex) } : undefined}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                          active
                            ? 'shadow-2xs'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Venue selector (multi-venue only) */}
              {showVenueUI && (
                <div
                  role="group"
                  aria-label="Filtrar pistas por sede"
                  className="flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => selectVenue('all')}
                    aria-pressed={effectiveCourtVenueId === 'all'}
                    style={
                      effectiveCourtVenueId === 'all'
                        ? { backgroundColor: accentHex, color: accentInk }
                        : undefined
                    }
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                      effectiveCourtVenueId === 'all'
                        ? 'border-transparent'
                        : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    Todas las sedes ({clubCourts.length})
                  </button>
                  {concreteVenues.map((venue) => {
                    const count = clubCourts.filter((c) => c.venueId === venue.id).length;
                    const active = effectiveCourtVenueId === venue.id;
                    return (
                      <button
                        key={venue.id}
                        type="button"
                        onClick={() => selectVenue(venue.id)}
                        aria-pressed={active}
                        style={
                          active
                            ? { backgroundColor: accentHex, color: accentInk }
                            : undefined
                        }
                        className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                          active
                            ? 'border-transparent font-bold'
                            : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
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

            {filteredCourts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredCourts.map((court) => (
                  <article
                    key={court.id}
                    className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col justify-between transition-colors hover:border-[#0B1A2D]/35 dark:hover:border-white/25 group"
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-[#0B1A2D] overflow-hidden">
                        <img
                          src={resolvePublicCourtPhoto(court)}
                          alt={`${court.name} · ${court.surface}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/70 via-transparent to-transparent" />
                        <span
                          className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0B1A2D]/85 text-white border border-white/15"
                        >
                          {court.courtType === 'indoor' ? 'Indoor' : 'Exterior'}
                        </span>
                        <span
                          className="absolute bottom-3 right-3 tabular-nums whitespace-nowrap text-xs font-extrabold px-2.5 py-1 rounded-full"
                          style={{ backgroundColor: accentHex, color: accentInk }}
                        >
                          {formatEuro(court.hourlyRate)} / h
                        </span>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                          {court.name}
                        </h3>
                        {showVenueUI && (
                          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                            <MapPin className={`w-3 h-3 shrink-0 ${emphasisIconClass}`} />
                            <span className="truncate">{resolveVenueShortLabel(court.venueId, court.venueName)}</span>
                          </div>
                        )}
                        <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">
                          {court.surface}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-[#E5E7EB]/70 dark:border-[#1A314D] flex items-center justify-between text-xs">
                      <span className="text-[#64748B] dark:text-slate-400 font-medium">
                        {court.isSingle ? '2 jugadores' : court.isPanoramic ? 'Cristal panorámico' : '4 jugadores'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleBookCourt(court.id)}
                        className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 transition-opacity cursor-pointer"
                      >
                        <span>Reservar</span>
                        <ArrowRight className={`w-3.5 h-3.5 ${emphasisIconClass}`} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-center space-y-3">
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
                  No hay pistas con este filtro{selectedVenueObj ? ` en ${selectedVenueObj.shortName}` : ''}.
                </p>
                <button
                  type="button"
                  onClick={() => setCourtFilter('all')}
                  className="px-4 py-2 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-white dark:hover:bg-[#0B1A2D] transition cursor-pointer"
                >
                  Ver todas las pistas
                </button>
              </div>
            )}
          </RevealSection>
        );
      }

      case 'advantages_grid': {
        const meta = blockMeta(
          'advantages_grid',
          'Experiencia y Tecnología de Club',
          'Acceso sin esperas, matchmaking real y formación deportiva durante todo el año.'
        );
        const cards = [
          {
            title: 'Domótica y Luces LED Automáticas',
            desc: `Puerta autónoma con código PIN único en cada reserva y encendido automático de focos LED ${LED_LEAD_MINUTES} minutos antes.`,
            img: SAN_MATEO_MEDIA.iot,
            icon: KeyRound,
            action: () => handleBookCourt(clubCourts[0]?.id || 'court-1'),
            actionLabel: 'Reservar con PIN',
          },
          {
            title: 'Partidos Abiertos Play!',
            desc: 'Partidas abiertas por nivel con reserva de plaza individual y división automática del precio entre cuatro jugadores.',
            img: SAN_MATEO_MEDIA.hero,
            icon: Users,
            action: () => {
              setPublicPage('matches');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            actionLabel: 'Ver partidas abiertas',
          },
          {
            title: 'Escuela & Entrenamientos',
            desc: 'Grupos reducidos de iniciación, perfeccionamiento y competición infantil con técnicos titulados FEP.',
            img: SAN_MATEO_MEDIA.academy,
            icon: GraduationCap,
            action: () => {
              setPublicPage('academy');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            actionLabel: 'Explorar escuela',
          },
          {
            title: 'Torneos & Competición',
            desc: 'Cuadros actualizados por categoría, premios en metálico y representación oficial en liga gallega.',
            img: SAN_MATEO_MEDIA.tournament,
            icon: Trophy,
            action: () => {
              setPublicPage('tournaments');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            actionLabel: 'Ver torneos activos',
          },
        ];

        return (
          <RevealSection
            key="advantages_grid"
            id="ventajas"
            className="bg-[#F5F7F8] dark:bg-[#0E2239]/55 py-10 sm:py-14 border-y border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
              <div className="max-w-2xl space-y-2">
                <div className={eyebrowClass}>
                  Ventajas del Club
                </div>
                <h2
                  style={{ fontFamily: fontStack.heading }}
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                >
                  {meta.title}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                  {meta.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <article
                      key={card.title}
                      className="rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col justify-between transition-colors hover:border-[#0B1A2D]/35 dark:hover:border-white/25"
                    >
                      <div>
                        <div className="aspect-[4/3] overflow-hidden bg-[#0B1A2D]">
                          <img
                            src={card.img}
                            alt={card.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-5 space-y-2.5">
                          <div className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: primaryHex }}>
                            <Icon className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                            <span className="text-[#0B1A2D] dark:text-white">{card.title}</span>
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                            {card.desc}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5">
                        <button
                          type="button"
                          onClick={card.action}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 transition-opacity cursor-pointer"
                        >
                          <span>{card.actionLabel}</span>
                          <ArrowRight className={`w-3.5 h-3.5 ${emphasisIconClass}`} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'academy_teaser': {
        const meta = blockMeta(
          'academy_teaser',
          'Escuela de Pádel San Mateo',
          'Grupos reducidos para adultos y menores con metodología estructurada y prueba de nivel previa.',
          'Solicitar Plaza en Escuela'
        );
        const isSingleCoach = visibleCoaches.length === 1;
        return (
          <RevealSection key="academy_teaser" id="escuela" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="space-y-2 max-w-2xl">
                <div className={eyebrowClass}>
                  Formación & Academia
                </div>
                <h2
                  style={{ fontFamily: fontStack.heading }}
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                >
                  {meta.title}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                  {meta.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPublicPage('academy');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] text-xs font-bold text-[#0B1A2D] dark:text-white transition cursor-pointer self-start md:self-auto whitespace-nowrap"
              >
                <span>{meta.ctaText}</span>
                <ArrowRight className={`w-3.5 h-3.5 ${emphasisIconClass}`} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
              {/* Groups */}
              <div className="lg:col-span-7 flex flex-col gap-3.5">
                {visibleAcademyGroups.map((group) => {
                  const openSpots = Math.max(0, group.maxStudents - group.currentStudents);
                  return (
                    <div
                      key={group.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                            {group.name}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap">
                            {openSpots > 0 ? `${openSpots} plaza libre` : 'Lista de espera'}
                          </span>
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                          {showVenueUI && (
                            <>
                              <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                                {resolveVenueShortLabel(group.venueId, group.venueName)}
                              </span>
                              {' · '}
                            </>
                          )}
                          {group.schedule} · Entrenador:{' '}
                          <span className="font-medium text-[#0B1A2D] dark:text-slate-200">{group.coachName}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5E7EB]/70 dark:border-[#1A314D] shrink-0">
                        <div className="text-left sm:text-right leading-tight">
                          <div className="font-mono tabular-nums text-base font-extrabold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                            {formatEuro(group.monthlyFee)}
                          </div>
                          <div className="text-[10.5px] text-[#64748B] dark:text-slate-400">al mes</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPublicPage('academy');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-4 py-2 rounded-full text-xs font-bold bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] hover:opacity-90 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
                        >
                          <span>Inscribirse</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {visibleAcademyGroups.length <= 2 && (
                  <div className="mt-auto p-4 sm:p-5 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239]/70 border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        Prueba de nivel gratuita de 15 minutos
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                        Te ubicamos en el grupo adecuado según tu nivel y disponibilidad semanal.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPublicPage('academy');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-4 py-2 rounded-full bg-white dark:bg-[#0B1A2D] border border-[#CBD5E1] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-85 transition cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      <span>Ver horarios y niveles</span>
                      <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${emphasisIconClass}`} />
                    </button>
                  </div>
                )}
              </div>

              {/* Coaches Team Card */}
              <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-slate-300">
                    Equipo Técnico Titulado
                  </div>

                  {isSingleCoach ? (
                    (() => {
                      const coach = visibleCoaches[0];
                      const initials = coach.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2);
                      return (
                        <div className="space-y-3.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {coach.photoUrl ? (
                                <img
                                  src={coach.photoUrl}
                                  alt={coach.name}
                                  className="w-12 h-12 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                                />
                              ) : (
                                <div
                                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                                  style={{ backgroundColor: primaryHex, color: accentHex }}
                                >
                                  {initials}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                                  {coach.name}
                                </div>
                                <div className="text-xs font-medium text-[#475569] dark:text-slate-300 leading-snug mt-0.5 break-words">
                                  {coach.roleTitle}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-sm font-mono tabular-nums font-extrabold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                                {formatEuro(coach.hourlyRate)}/h
                              </div>
                              <div className="text-[10.5px] text-[#64748B] dark:text-slate-400">Particular</div>
                            </div>
                          </div>

                          {coach.bio && (
                            <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                              {coach.bio}
                            </p>
                          )}

                          {coach.certification && (
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200 px-3 py-1.5 rounded-full bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] leading-snug">
                              <GraduationCap className={`w-3.5 h-3.5 shrink-0 ${emphasisIconClass}`} />
                              <span>{coach.certification}</span>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="space-y-3.5">
                      {visibleCoaches.map((coach) => {
                        const initials = coach.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2);
                        return (
                          <div key={coach.id} className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                                style={{ backgroundColor: primaryHex, color: accentHex }}
                              >
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                                  {coach.name}
                                </div>
                                <div className="text-[11.5px] text-[#475569] dark:text-slate-300 leading-snug break-words">
                                  {showVenueUI
                                    ? `${resolveVenueShortLabel(coach.venueId, coach.venueName)} · ${coach.roleTitle}`
                                    : coach.roleTitle}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0 pt-0.5">
                              <div className="text-xs font-mono tabular-nums font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                                {formatEuro(coach.hourlyRate)}/h
                              </div>
                              <div className="text-[10px] text-[#64748B] dark:text-slate-400">Particular</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#64748B] dark:text-slate-400 font-medium">
                    Clases individuales y en pareja
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPublicPage('academy');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    <span>Consultar</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${emphasisIconClass}`} />
                  </button>
                </div>
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'teams_showcase': {
        const meta = blockMeta(
          'teams_showcase',
          'Equipos Oficiales del Club',
          'Plantillas compitiendo en División de Honor Gallega FGP, Veteranos e Infantil.',
          'Ver Todos los Equipos'
        );
        return (
          <RevealSection
            key="teams_showcase"
            id="equipos"
            className="bg-[#F5F7F8] dark:bg-[#0E2239]/55 py-10 sm:py-14 border-y border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className={eyebrowClass}>
                    Ligas Federadas FGP
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {meta.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                    {meta.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTeamId(null);
                    setPublicPage('teams');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] bg-white dark:bg-[#0B1A2D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-85 transition cursor-pointer self-start md:self-auto whitespace-nowrap"
                >
                  <span>{meta.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {DEMO_TEAMS.map((team) => (
                  <article
                    key={team.id}
                    className="rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] bg-[#0B1A2D] overflow-hidden relative">
                        <img
                          src={team.photoUrl}
                          alt={team.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/85 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-3 text-[11px] font-semibold text-white">
                          {team.category}
                        </span>
                      </div>

                      <div className="p-4 space-y-2">
                        <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                          {team.name.replace('Pádel San Mateo — ', '')}
                        </h3>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {team.division}
                        </p>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 pt-1">
                          Capitán/a: <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{team.captain}</span> · {team.players.length} jugadores
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-[#E5E7EB]/70 dark:border-[#1A314D] flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                        {team.matchesWon}/{team.matchesPlayed} ganados
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTeamId(team.id);
                          setPublicPage('teams');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 cursor-pointer"
                      >
                        <span>Ficha</span>
                        <ArrowRight className={`w-3.5 h-3.5 ${emphasisIconClass}`} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'tournaments_banner': {
        const meta = blockMeta(
          'tournaments_banner',
          'Torneos y Circuitos Activos',
          showVenueUI
            ? `Cuadros eliminatorios de fin de semana en nuestras ${concreteVenues.length} sedes con categorías masculinas, femeninas y mixtas.`
            : `Cuadros eliminatorios de fin de semana en ${currentTenant.city} con categorías masculinas, femeninas y mixtas.`,
          'Inscribir Pareja'
        );
        return (
          <RevealSection key="tournaments_banner" id="torneos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20">
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className={eyebrowClass}>
                    Competición Oficial
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {meta.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                    {meta.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPublicPage('tournaments');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 cursor-pointer self-start md:self-auto"
                >
                  <span>Ver todos los torneos</span>
                  <ArrowRight className={`w-4 h-4 ${emphasisIconClass}`} />
                </button>
              </div>

              {activeTournaments.length > 0 ? (
                <div className="space-y-5">
                  {activeTournaments.map((tItem) => {
                    const totalPairs = tItem.categories.reduce((acc, c) => acc + c.teamsCount, 0);
                    const maxPairs = tItem.categories.reduce((acc, c) => acc + c.maxTeams, 0);
                    const pct = maxPairs > 0 ? Math.round((totalPairs / maxPairs) * 100) : 0;
                    const effectiveStatus = getEffectiveTournamentStatus(tItem, nowTs);
                    const statusLabel = getTournamentStatusLabelEs(effectiveStatus);
                    const feeScopeLabel = getTournamentFeeScopeTextEs(tItem.entryFeeScope);

                    return (
                      <div
                        key={tItem.id}
                        className="rounded-3xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                      >
                        <div className="lg:col-span-5 relative min-h-[220px] bg-[#0B1A2D]">
                          <img
                            src={tItem.bannerUrl || SAN_MATEO_MEDIA.tournament}
                            alt={tItem.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/85 via-transparent to-transparent" />
                          <span
                            className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold"
                            style={
                              effectiveStatus === 'in_progress'
                                ? { backgroundColor: '#8B5CF6', color: '#FFFFFF' }
                                : { backgroundColor: accentHex, color: accentInk }
                            }
                          >
                            {statusLabel}
                          </span>
                          <div className="absolute bottom-4 left-4 text-white text-xs font-mono tabular-nums flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" style={{ color: accentHex }} />
                            <span>{formatTournamentDateRangeEs(tItem.dates)}</span>
                          </div>
                        </div>

                        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                                {tItem.categories.map((c) => c.name).join(' · ')}
                              </span>
                              <span className="font-mono tabular-nums text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                                {tItem.entryFee > 0 ? `${formatEuro(tItem.entryFee)} ${feeScopeLabel}` : 'Gratuita'}
                              </span>
                            </div>

                            <h3 className="text-2xl font-bold text-[#0B1A2D] dark:text-white">
                              {tItem.title}
                            </h3>
                            {showVenueUI && tItem.venueName && (
                              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1A2D] dark:text-slate-200">
                                <MapPin className={`w-3.5 h-3.5 shrink-0 ${emphasisIconClass}`} />
                                <span>{resolveVenueShortLabel(tItem.venueId, tItem.venueName)}</span>
                              </div>
                            )}
                            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                              {tItem.description}
                            </p>
                            <div className="text-xs font-medium text-[#0B1A2D] dark:text-slate-200">
                              Premios: {tItem.prizes}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-xs font-mono tabular-nums">
                                <span className="text-[#64748B] dark:text-slate-400">Ocupación de cuadros</span>
                                <span className="font-bold text-[#0B1A2D] dark:text-white">
                                  {totalPairs} / {maxPairs} parejas ({pct}%)
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ width: `${pct}%`, backgroundColor: accentHex }}
                                />
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setPublicPage('tournaments');
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                style={{ backgroundColor: accentHex, color: accentInk }}
                                className="px-6 py-2.5 rounded-full font-bold text-xs transition hover:opacity-90 cursor-pointer whitespace-nowrap"
                              >
                                {meta.ctaText}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPublicPage('tournaments');
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="px-5 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#071220] transition cursor-pointer whitespace-nowrap"
                              >
                                Ver categorías y premios
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <div className="text-base font-bold text-[#0B1A2D] dark:text-white">
                      Próximas ediciones en preparación
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                      Consulta el calendario del club o apúntate a partidos abiertos mientras abrimos la siguiente fase de inscripciones.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPublicPage('matches')}
                    className="px-5 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap cursor-pointer"
                  >
                    Ir a Partidos Abiertos
                  </button>
                </div>
              )}
            </div>
          </RevealSection>
        );
      }

      case 'open_matches_preview': {
        const meta = blockMeta(
          'open_matches_preview',
          'Partidos Abiertos Play!',
          showVenueUI
            ? `Únete por nivel a una partida activa en cualquiera de nuestras ${concreteVenues.length} sedes o abre un partido nuevo.`
            : `Únete por nivel a una partida activa en ${currentTenant.city} o abre un partido nuevo.`,
          'Ver Partidos Abiertos'
        );
        return (
          <RevealSection
            key="open_matches_preview"
            id="partidos-abiertos"
            className="bg-[#F5F7F8] dark:bg-[#0E2239]/55 py-10 sm:py-14 border-y border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className={eyebrowClass}>
                    Matchmaking en Tiempo Real
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {meta.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                    {meta.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPublicPage('matches');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] bg-white dark:bg-[#0B1A2D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-85 transition cursor-pointer self-start md:self-auto whitespace-nowrap"
                >
                  <span>{meta.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {upcomingOpenMatches.map((match) => {
                  const openSlots = Math.max(0, 4 - match.players.length);
                  return (
                    <article
                      key={match.id}
                      className="p-5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                            {formatDateDdMmYyyy(match.startTime)} · {formatTime24h(match.startTime)}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              openSlots === 0
                                ? 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300'
                                : ''
                            }`}
                            style={
                              openSlots > 0
                                ? {
                                    backgroundColor: 'var(--club-accent)',
                                    color: 'var(--club-accent-ink)',
                                  }
                                : undefined
                            }
                          >
                            {openSlots > 0 ? `${openSlots} libre${openSlots > 1 ? 's' : ''}` : 'Completo'}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                            {match.courtName}
                          </h3>
                          {showVenueUI && (
                            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-0.5">
                              <MapPin className={`w-3 h-3 shrink-0 ${emphasisIconClass}`} />
                              <span>{resolveVenueShortLabel(match.venueId, match.venueShortName || match.venueName)}</span>
                            </div>
                          )}
                          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                            Nivel {match.minLevel.toFixed(2).replace('.', ',')} – {match.maxLevel.toFixed(2).replace('.', ',')} · {match.durationMinutes} min
                          </p>
                        </div>

                        {/* Player avatars compact row */}
                        <div className="flex items-center gap-1.5 pt-1">
                          {[0, 1, 2, 3].map((slotIdx) => {
                            const p = match.players[slotIdx];
                            return (
                              <span
                                key={slotIdx}
                                title={p ? p.name : 'Plaza libre'}
                                className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center border ${
                                  p
                                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D]'
                                    : 'border-dashed border-[#CBD5E1] dark:border-[#1A314D] text-[#64748B]'
                                }`}
                              >
                                {p ? p.name.slice(0, 2).toUpperCase() : '+'}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono tabular-nums font-extrabold text-sm text-[#0B1A2D] dark:text-white">
                            {formatEuro(match.pricePerPlayer)}
                          </span>
                          <span className="text-[10px] text-[#64748B]"> / jug.</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPublicPage('matches');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 cursor-pointer"
                        >
                          <span>{openSlots > 0 ? 'Unirme' : 'Ver detalle'}</span>
                          <ArrowRight className={`w-3.5 h-3.5 ${emphasisIconClass}`} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'featured_products': {
        const meta = blockMeta(
          'featured_products',
          'Tienda Oficial & Test Center',
          'Equipamiento seleccionado disponible con entrega directa en la recepción del club.',
          'Ver Todo el Catálogo'
        );
        return (
          <RevealSection key="featured_products" id="tienda" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="space-y-2 max-w-2xl">
                <div className={eyebrowClass}>
                  {showVenueUI ? `Pro Shop · ${concreteVenues.length} Sedes` : `Pro Shop ${currentTenant.city}`}
                </div>
                <h2
                  style={{ fontFamily: fontStack.heading }}
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                >
                  {meta.title}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                  {meta.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'palas', label: 'Palas' },
                  { id: 'zapatillas', label: 'Zapatillas' },
                  { id: 'accesorios', label: 'Accesorios' },
                ].map((cat) => {
                  const active = shopCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setShopCategory(cat.id as any);
                        setShopPage(0);
                      }}
                      style={active ? { backgroundColor: primaryHex, color: getContrastTextColor(primaryHex) } : undefined}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'shadow-2xs'
                          : 'bg-[#F5F7F8] dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleProducts.map((product) => {
                const fav = isFavorite(product.id);
                return (
                  <article
                    key={product.id}
                    className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-square bg-[#F5F7F8] dark:bg-[#071220] p-4 flex items-center justify-center">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => toggleFavorite(product.id)}
                          aria-label="Guardar en favoritos"
                          className={`absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-[#0B1A2D]/90 border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer ${
                            fav ? 'text-rose-500' : 'text-[#64748B]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${fav ? 'fill-rose-500' : ''}`} />
                        </button>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          {product.brand}
                        </div>
                        <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="font-mono tabular-nums text-base font-extrabold text-[#0B1A2D] dark:text-white">
                            {formatEuro(product.price)}
                          </span>
                          {product.compareAtPrice && (
                            <span className="font-mono tabular-nums text-xs line-through text-[#64748B]">
                              {formatEuro(product.compareAtPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(product, 1)}
                        style={{ backgroundColor: accentHex, color: accentInk }}
                        className="flex-1 py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-90 cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        <span>Añadir</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              {totalShopPages > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeShopPage === 0}
                    onClick={() => setShopPage((p) => Math.max(0, p - 1))}
                    className="p-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] disabled:opacity-35 cursor-pointer"
                    aria-label="Productos anteriores"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-[#64748B]">
                    {safeShopPage + 1} / {totalShopPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeShopPage >= totalShopPages - 1}
                    onClick={() => setShopPage((p) => Math.min(totalShopPages - 1, p + 1))}
                    className="p-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] disabled:opacity-35 cursor-pointer"
                    aria-label="Siguientes productos"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={() => {
                  setPublicPage('shop');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 cursor-pointer"
              >
                <span>{meta.ctaText}</span>
                <ArrowRight className={`w-4 h-4 ${emphasisIconClass}`} />
              </button>
            </div>
          </RevealSection>
        );
      }

      case 'rates_table': {
        const meta = blockMeta(
          'rates_table',
          'Tarifas del Club',
          'Precios transparentes por pista y hora, sin recargos ocultos ni comisiones por reserva.'
        );

        // Group real court rates for the active venue (or full network)
        const groupedRates = new Map<
          string,
          {
            label: string;
            hourlyRate: number;
            divider: number;
            count: number;
            surface: string;
            venueLabels: Set<string>;
          }
        >();

        venueFilteredCourts.forEach((court) => {
          const isOut = court.courtType === 'outdoor' || court.courtType === 'covered';
          const isCentral = /central/i.test(court.name);
          const categoryLabel = court.isSingle
            ? 'Pista Individual 1vs1'
            : isOut
            ? court.isPanoramic
              ? 'Pista Exterior Panorámica'
              : 'Pista Exterior'
            : isCentral
            ? 'Central Panorámica'
            : court.isPanoramic
            ? 'Pista Panorámica Indoor'
            : 'Pista Indoor';
          const divider = court.isSingle ? 2 : 4;
          const rawSurface = (court.surface || '').trim();
          const normalizedSurface = /negro|black/i.test(rawSurface)
            ? 'Césped monofilamento negro'
            : /verde|green/i.test(rawSurface)
            ? court.courtType === 'outdoor'
              ? 'Césped fibrilado verde exterior'
              : 'Césped fibrilado verde'
            : /fibrilad/i.test(rawSurface) && court.courtType === 'outdoor'
            ? 'Césped fibrilado exterior'
            : /mondo/i.test(rawSurface)
            ? 'Mondo Supercourt XN azul'
            : /monofilamento/i.test(rawSurface)
            ? court.isSingle
              ? 'Césped monofilamento azul (1vs1)'
              : 'Césped monofilamento azul'
            : rawSurface || (court.isSingle ? 'Indoor climatizada · 2 jugadores' : 'Superficie homologada · LED');
          const groupKey = `${categoryLabel}|${court.hourlyRate}|${divider}|${normalizedSurface}`;
          const existing = groupedRates.get(groupKey);
          const vLabel = resolveVenueShortLabel(court.venueId, court.venueName);
          if (existing) {
            existing.count += 1;
            if (showVenueUI) existing.venueLabels.add(vLabel);
          } else {
            groupedRates.set(groupKey, {
              label: categoryLabel,
              hourlyRate: court.hourlyRate,
              divider,
              count: 1,
              surface: normalizedSurface,
              venueLabels: new Set(showVenueUI ? [vLabel] : []),
            });
          }
        });

        const rateRows = Array.from(groupedRates.values())
          .sort(
            (a, b) =>
              a.hourlyRate - b.hourlyRate ||
              a.label.localeCompare(b.label) ||
              a.surface.localeCompare(b.surface)
          )
          .map((g) => {
            const p90 = computeCourtPricing(
              { hourlyRate: g.hourlyRate, isSingle: g.divider === 2 },
              90
            );
            return {
              key: `${g.label}-${g.hourlyRate}-${g.surface}`,
              label: `${g.label} (${g.count}\u00A0${g.count === 1 ? 'pista' : 'pistas'})`,
              detail:
                showVenueUI && effectiveCourtVenueId === 'all' && g.venueLabels.size > 0
                  ? `${Array.from(g.venueLabels).join(' · ')} · ${g.surface}`
                  : g.surface,
              hourly: `${formatEuro(p90.hourlyRate)}\u00A0/\u00A0h`,
              perPlayer: `90 min: ${formatEuro(p90.totalPrice)} (${formatEuro(p90.pricePerPlayer)}\u00A0/\u00A0jug.)`,
            };
          });

        // Per-venue rate summary (only when viewing all venues and rates actually differ)
        const venueRateSummaries = showVenueUI
          ? concreteVenues
              .map((venue) => {
                const vCourts = clubCourts.filter((c) => c.venueId === venue.id);
                const range = formatEuroRange(vCourts.map((c) => c.hourlyRate));
                return { venue, count: vCourts.length, range };
              })
              .filter((item) => item.count > 0 && item.range !== null)
          : [];
        const hasDifferentVenueRates =
          new Set(venueRateSummaries.map((item) => item.range)).size > 1;

        // Scoped activity fees derived strictly from real demo records
        const matchVenueFilter = (venueId?: string) => {
          if (!showVenueUI) return !venueId || venueId === primaryVenueId;
          if (effectiveCourtVenueId === 'all') return true;
          return venueId === effectiveCourtVenueId;
        };

        const scopedOpenMatchFees = openMatches
          .filter((m) => matchVenueFilter(m.venueId))
          .map((m) => m.pricePerPlayer);
        const scopedAcademyFees = academyGroups
          .filter((g) => matchVenueFilter(g.venueId))
          .map((g) => g.monthlyFee);
        const scopedTournaments = tournaments.filter((tItem) => {
          if (tItem.tenantId && tItem.tenantId !== currentTenant.id) return false;
          if (!matchVenueFilter(tItem.venueId)) return false;
          const eff = getEffectiveTournamentStatus(tItem, nowTs);
          return eff !== 'completed' && eff !== 'draft';
        });
        const playerTournamentFees = scopedTournaments
          .filter((tItem) => (tItem.entryFeeScope ?? 'player') === 'player')
          .map((tItem) => tItem.entryFee);
        const fallbackTournamentFees = scopedTournaments.map((tItem) => tItem.entryFee);
        const openMatchRange = formatEuroRange(scopedOpenMatchFees);
        const academyRange = formatEuroRange(scopedAcademyFees);
        const tournamentRange =
          formatEuroRange(playerTournamentFees) || formatEuroRange(fallbackTournamentFees);
        const tournamentUnitLabel =
          playerTournamentFees.length > 0
            ? 'jug.'
            : scopedTournaments[0]?.entryFeeScope === 'pair'
            ? 'pareja'
            : scopedTournaments[0]?.entryFeeScope === 'team'
            ? 'equipo'
            : 'jug.';

        return (
          <RevealSection
            key="rates_table"
            id="tarifas"
            className="bg-[#F5F7F8] dark:bg-[#0E2239]/55 py-10 sm:py-14 border-y border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="max-w-2xl space-y-2">
                  <div className={eyebrowClass}>
                    {showVenueUI
                      ? selectedVenueObj
                        ? `Precios · ${selectedVenueObj.shortName}`
                        : `Precios · ${concreteVenues.length} sedes`
                      : 'Precios Oficiales'}
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {meta.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
                    {showVenueUI && selectedVenueObj
                      ? `Tarifas vigentes de alquiler y actividades en ${selectedVenueObj.shortName}.`
                      : meta.subtitle}
                  </p>
                </div>

                {showVenueUI && (
                  <div
                    role="group"
                    aria-label="Filtrar tarifas por sede"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => selectVenue('all')}
                      aria-pressed={effectiveCourtVenueId === 'all'}
                      style={
                        effectiveCourtVenueId === 'all'
                          ? { backgroundColor: accentHex, color: accentInk }
                          : undefined
                      }
                      className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                        effectiveCourtVenueId === 'all'
                          ? 'border-transparent'
                          : 'bg-white dark:bg-[#0B1A2D] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      Todas
                    </button>
                    {concreteVenues.map((venue) => {
                      const active = effectiveCourtVenueId === venue.id;
                      return (
                        <button
                          key={venue.id}
                          type="button"
                          onClick={() => selectVenue(venue.id)}
                          aria-pressed={active}
                          style={
                            active
                              ? { backgroundColor: accentHex, color: accentInk }
                              : undefined
                          }
                          className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-transparent font-bold'
                              : 'bg-white dark:bg-[#0B1A2D] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                          }`}
                        >
                          {venue.shortName.replace(/^Sede\s+/i, '')}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Court Hourly Table */}
                <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {showVenueUI && selectedVenueObj
                        ? `Alquiler en ${selectedVenueObj.shortName}`
                        : 'Alquiler de Pistas por Hora'}
                    </span>
                    <span className="text-xs font-semibold text-[#64748B] whitespace-nowrap">
                      Socios -{memberCourtDiscount}%
                    </span>
                  </div>
                  <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                    {rateRows.map((row) => (
                      <div key={row.key} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#0B1A2D] dark:text-white">
                            {row.label}
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                            {row.detail}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="tabular-nums whitespace-nowrap text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                            {row.hourly}
                          </div>
                          <div className="tabular-nums whitespace-nowrap text-[11px] text-[#64748B]">
                            {row.perPlayer}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Per-venue comparison + Play!, Escuela & Bonos Summary */}
                <div className="lg:col-span-5 space-y-4">
                  {showVenueUI && effectiveCourtVenueId === 'all' && hasDifferentVenueRates && (
                    <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                      <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        Tarifas por sede
                      </div>
                      <div className="divide-y divide-[#E5E7EB]/70 dark:divide-[#1A314D] text-xs">
                        {venueRateSummaries.map(({ venue, count, range }) => (
                          <button
                            key={venue.id}
                            type="button"
                            onClick={() => selectVenue(venue.id)}
                            className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:opacity-80 transition cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                                {venue.shortName}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                                {count} {count === 1 ? 'pista' : 'pistas'} · {venue.city}
                              </div>
                            </div>
                            <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-white shrink-0">
                              {range}{'\u00A0/\u00A0h'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {showVenueUI && selectedVenueObj
                        ? `Actividades en ${selectedVenueObj.shortName}`
                        : 'Partidos, Escuela y Torneos'}
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {openMatchRange && (
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748B] dark:text-slate-400">Partidos Abiertos Play! (90 min)</span>
                          <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-white">
                            {openMatchRange}{'\u00A0/\u00A0jug.'}
                          </span>
                        </div>
                      )}
                      {academyRange && (
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748B] dark:text-slate-400">Escuela Mensual (Menores / Adultos)</span>
                          <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-white">
                            {academyRange}{'\u00A0/\u00A0mes'}
                          </span>
                        </div>
                      )}
                      {tournamentRange && (
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748B] dark:text-slate-400">Inscripción Torneos Oficiales</span>
                          <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-white">
                            {tournamentRange}{`\u00A0/\u00A0${tournamentUnitLabel}`}
                          </span>
                        </div>
                      )}
                      {!openMatchRange && !academyRange && !tournamentRange && (
                        <div className="text-[#64748B] dark:text-slate-400">
                          Consulta disponibilidad de partidos y escuela para esta sede en recepción.
                        </div>
                      )}
                    </div>
                  </div>

                  {classVouchers.length > 0 && (
                    <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                      <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        Bonos de Clases Disponibles
                      </div>
                      <div className="space-y-2 text-xs">
                        {classVouchers.filter((v) => v.active).map((v) => (
                          <div key={v.id} className="flex justify-between gap-2">
                            <span className="text-[#64748B] dark:text-slate-400">
                              {v.title} ({v.validityDays} días)
                            </span>
                            <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-white">
                              {formatEuro(v.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {isBlockVisible('membership_rules') && (
                    <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                          Resumen de Cuotas ({membershipBillingCycle === 'annual' ? 'Anual' : 'Mensual'})
                        </span>
                        <button
                          type="button"
                          onClick={() => scrollToAnchor('socios')}
                          className="text-[11px] font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] hover:opacity-80 cursor-pointer whitespace-nowrap"
                        >
                          Ver planes y condiciones
                        </button>
                      </div>
                      <div className="space-y-2 text-xs">
                        {membershipPlans.map((plan) => (
                          <div key={plan.id} className="flex justify-between gap-2">
                            <span className="text-[#64748B] dark:text-slate-400">
                              {plan.name}
                            </span>
                            <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-white">
                              {formatEuro(plan.pricing.currentPrice)}{'\u00A0'}{plan.pricing.periodLabel}
                            </span>
                          </div>
                        ))}
                      </div>
                      {membershipScopeLabel && (
                        <div className="pt-2 border-t border-[#E5E7EB]/70 dark:border-[#1A314D] text-[11px] font-medium text-[#0B1A2D] dark:text-slate-200">
                          {membershipScopeLabel}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'venues_map': {
        const meta = blockMeta(
          'venues_map',
          showVenueUI ? 'Sedes y Cómo Llegar' : 'Ubicación y Cómo Llegar',
          activeVenueDetails.address
        );
        const locationHeading = showVenueUI
          ? meta.title.replace(/^Sede\s+y\s+/i, 'Sedes y ')
          : meta.title.replace(/^Sede(\s+en\s+[^y]+)?\s+y\s+/i, 'Ubicación y ');
        const mapVenue = showVenueUI ? activeVenue : primaryVenue;
        const mapDetails = resolveVenueDetails(mapVenue);
        const mapVenueCourtId =
          clubCourts.find((c) => !mapVenue || c.venueId === mapVenue.id)?.id ||
          venueFilteredCourts[0]?.id ||
          clubCourts[0]?.id ||
          'court-1';

        return (
          <RevealSection key="venues_map" id="sede" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
                <div className="space-y-2.5">
                  <div className={eyebrowClass}>
                    {showVenueUI && selectedVenueObj
                      ? selectedVenueObj.shortName
                      : 'Ubicación y Horarios'}
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {locationHeading}
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                    {showVenueUI && selectedVenueObj
                      ? `${selectedVenueObj.address} · ${selectedVenueObj.city}`
                      : showVenueUI
                      ? `${concreteVenues.length} sedes activas. Selecciona una sede para consultar su dirección, mapa y contacto.`
                      : `${mapDetails.address} · ${mapDetails.city}`}
                  </p>
                </div>

                {showVenueUI && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {concreteVenues.map((venue) => {
                      const vCount = clubCourts.filter((c) => c.venueId === venue.id).length;
                      const isSelected = mapVenue?.id === venue.id;
                      return (
                        <button
                          key={venue.id}
                          type="button"
                          onClick={() => selectVenue(venue.id)}
                          aria-pressed={effectiveCourtVenueId === venue.id}
                          className={`w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                            isSelected
                              ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-white/25 text-white'
                              : 'bg-[#F5F7F8] dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D]/30 dark:hover:border-white/20'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{venue.shortName}</div>
                            <div className={`text-[11px] leading-snug mt-0.5 ${isSelected ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'}`}>
                              {venue.address}
                            </div>
                          </div>
                          <span
                            style={isSelected ? { backgroundColor: accentHex, color: accentInk } : undefined}
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                              isSelected
                                ? ''
                                : 'bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                            }`}
                          >
                            {vCount} pistas
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-3.5">
                  <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 font-bold text-[#0B1A2D] dark:text-white">
                      <span className="flex items-center gap-2">
                        <Clock className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                        <span>Horarios de Apertura</span>
                      </span>
                      {showVenueUI && mapVenue && (
                        <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                          {mapVenue.shortName}
                        </span>
                      )}
                    </div>
                    {mapDetails.openingHours.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-2 text-[#64748B] dark:text-slate-300">
                        <span>{item.days}</span>
                        <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                          {item.hours}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2.5">
                      <Phone className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                          {showVenueUI && mapVenue ? mapVenue.shortName : 'Teléfono'}
                        </div>
                        <div className="font-bold text-[#0B1A2D] dark:text-white tabular-nums truncate">
                          {mapDetails.phone}
                        </div>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2.5">
                      <Lightbulb className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                      <span className="font-semibold text-[#0B1A2D] dark:text-white">Acceso inteligente PIN</span>
                    </div>
                  </div>
                </div>

                <div>
                  <a
                    href={mapDetails.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-75 transition-opacity"
                  >
                    <MapPin className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                    <span>
                      {showVenueUI && mapVenue
                        ? `Abrir ${mapVenue.shortName} en Google Maps`
                        : 'Abrir ubicación en Google Maps'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Clean Refined Architectural Club Map (balanced, no harsh empty grid) */}
              <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] text-white relative min-h-[280px] sm:min-h-[340px] flex flex-col justify-between gap-3 p-4 sm:p-6">
                <svg
                  viewBox="0 0 640 320"
                  preserveAspectRatio="xMidYMid slice"
                  className="absolute inset-0 w-full h-full"
                  aria-label={
                    showVenueUI && mapVenue
                      ? `Plano de ubicación de ${mapVenue.name}`
                      : `Plano de ubicación ${currentTenant.name} en ${mapDetails.city}`
                  }
                >
                  <defs>
                    <radialGradient id="clubMapGlow" cx="50%" cy="48%" r="52%">
                      <stop offset="0%" stopColor={accentHex} stopOpacity="0.18" />
                      <stop offset="55%" stopColor="#132A45" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#071220" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="640" height="320" fill="#0B1A2D" />
                  {/* Subtle neighborhood & green zone polygons instead of bare wireframe grid */}
                  <path d="M 0 0 L 210 0 L 175 130 L 0 110 Z" fill="#0E2239" />
                  <path d="M 435 0 L 640 0 L 640 165 L 470 140 Z" fill="#0E2239" />
                  <path d="M 0 215 L 245 205 L 220 320 L 0 320 Z" fill="#0E2239" opacity="0.85" />
                  <path d="M 405 205 L 640 220 L 640 320 L 380 320 Z" fill="#0E2239" opacity="0.7" />
                  <rect x="44" y="28" width="96" height="54" rx="18" fill="#123044" opacity="0.65" />
                  <rect x="505" y="42" width="102" height="62" rx="22" fill="#123044" opacity="0.55" />
                  <rect width="640" height="320" fill="url(#clubMapGlow)" />
                  {/* Clean main avenue corridors */}
                  <path d="M -10 198 Q 220 184 650 202" stroke="#1E3A5A" strokeWidth="14" fill="none" strokeLinecap="round" />
                  <path d="M -10 198 Q 220 184 650 202" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 10" fill="none" opacity="0.65" />
                  <path d="M 312 -10 Q 320 150 336 330" stroke="#1E3A5A" strokeWidth="11" fill="none" strokeLinecap="round" />
                  {/* Club campus pavilion */}
                  <rect x="242" y="100" width="156" height="92" rx="18" fill="#0E2239" stroke={accentHex} strokeWidth="2" />
                  <g stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" fill="none">
                    <rect x="259" y="114" width="26" height="28" rx="3" />
                    <rect x="292" y="114" width="26" height="28" rx="3" />
                    <rect x="325" y="114" width="26" height="28" rx="3" />
                    <rect x="358" y="114" width="26" height="28" rx="3" />
                    <rect x="259" y="150" width="26" height="28" rx="3" />
                    <rect x="292" y="150" width="26" height="28" rx="3" />
                    <rect x="325" y="150" width="26" height="28" rx="3" />
                    <rect x="358" y="150" width="26" height="28" rx="3" />
                  </g>
                  {/* Location beacon */}
                  <circle cx="320" cy="146" r="28" fill={accentHex} opacity="0.16" />
                  <circle cx="320" cy="146" r="14" fill={accentHex} opacity="0.28" />
                  <circle cx="320" cy="146" r="6.5" fill={accentHex} />
                </svg>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-200">
                  <span className="px-2.5 py-1 rounded-full bg-[#071220]/85 backdrop-blur-sm border border-white/15 tabular-nums">
                    {mapDetails.mapMeta.coords}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#071220]/85 backdrop-blur-sm border border-white/15">
                    {showVenueUI && mapVenue
                      ? `${mapVenue.shortName} · ${mapDetails.city}`
                      : `${mapDetails.city}, ${currentTenant.region}`}
                  </span>
                </div>

                {/* Unclipped responsive road labels — safely spaced between top pills and bottom card */}
                <div className="relative z-10 flex-1 min-h-[120px] sm:min-h-[160px] flex flex-col justify-between py-1 pointer-events-none">
                  <div className="self-end">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#0B1A2D]/80 backdrop-blur-sm border border-white/10 text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-200 whitespace-nowrap">
                      {mapDetails.mapMeta.roadTop}
                    </span>
                  </div>
                  <div className="self-start">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#0B1A2D]/80 backdrop-blur-sm border border-white/10 text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-200 whitespace-nowrap">
                      {mapDetails.mapMeta.roadBottom}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 p-3.5 sm:p-4 rounded-2xl bg-[#071220]/88 backdrop-blur-sm border border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-white">
                      {showVenueUI && mapVenue ? mapVenue.name : currentTenant.name}
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug">
                      {mapDetails.mapMeta.accessNote}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookCourt(mapVenueCourtId)}
                    style={{ backgroundColor: accentHex, color: accentInk }}
                    className="px-4 py-2 rounded-full font-bold text-xs whitespace-nowrap cursor-pointer hover:opacity-90 transition shrink-0"
                  >
                    Reservar pista
                  </button>
                </div>
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'contact_card': {
        const meta = blockMeta(
          'contact_card',
          'Contacto Directo',
          '¿Tienes dudas sobre alquiler de pistas, eventos de empresa o grupos de escuela? Escríbenos aquí.'
        );
        return (
          <RevealSection
            key="contact_card"
            id="contacto"
            className="bg-[#F5F7F8] dark:bg-[#0E2239]/55 py-10 sm:py-14 border-y border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-5 space-y-5">
                <div className="space-y-2">
                  <div className={eyebrowClass}>
                    {showVenueUI && selectedVenueObj
                      ? `Atención · ${selectedVenueObj.shortName}`
                      : 'Atención al Jugador'}
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {meta.title}
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                    {showVenueUI && selectedVenueObj
                      ? `${selectedVenueObj.address} · ${selectedVenueObj.city}`
                      : meta.subtitle}
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <a
                    href={`tel:${activeCleanPhone}`}
                    className="p-4 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between hover:border-[#0B1A2D]/30 transition"
                  >
                    <span className="flex items-center gap-3">
                      <Phone className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                      <span>
                        <strong className="block text-[#0B1A2D] dark:text-white">
                          {showVenueUI && selectedVenueObj
                            ? `Teléfono · ${selectedVenueObj.shortName}`
                            : 'Teléfono de Recepción'}
                        </strong>
                        <span className="tabular-nums text-[#64748B]">{activeVenueDetails.phone}</span>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#64748B]" />
                  </a>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-4 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between hover:border-[#0B1A2D]/30 transition"
                  >
                    <span className="flex items-center gap-3">
                      <MessageCircle className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                      <span>
                        <strong className="block text-[#0B1A2D] dark:text-white">WhatsApp del Club</strong>
                        <span className="text-[#64748B]">Respuesta directa en horario de apertura</span>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#64748B]" />
                  </a>

                  <div className="p-4 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-3">
                    <Mail className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                    <div>
                      <strong className="block text-[#0B1A2D] dark:text-white">
                        {showVenueUI && selectedVenueObj
                          ? `Correo · ${selectedVenueObj.shortName}`
                          : 'Correo Oficial'}
                      </strong>
                      <span className="text-[#64748B]">{activeVenueDetails.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D]">
                {contactSubmitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div
                      className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                      style={{ backgroundColor: accentHex, color: accentInk }}
                    >
                      <Check className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0B1A2D] dark:text-white">
                      Consulta registrada correctamente
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 max-w-md mx-auto">
                      Gracias, {contactName}. El equipo de {currentTenant.name} se pondrá en contacto contigo en el menor tiempo posible.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSubmitted(false);
                        setContactMessage('');
                      }}
                      className="px-5 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#1A314D] text-xs font-bold cursor-pointer"
                    >
                      Enviar otra consulta
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                          Nombre y apellidos *
                        </label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Tu nombre"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                          Teléfono / WhatsApp
                        </label>
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="+34 600 00 00 00"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                        Correo electrónico *
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="nombre@ejemplo.es"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                        Mensaje *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Indícanos tu nivel, disponibilidad o consulta sobre pistas o escuela..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white focus:outline-none"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-[11px] text-[#64748B] dark:text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contactConsent}
                        onChange={(e) => setContactConsent(e.target.checked)}
                        className="mt-0.5 rounded border-[#CBD5E1] cursor-pointer"
                      />
                      <span>
                        Acepto el tratamiento de mis datos por parte de {currentTenant.name} para responder a mi consulta.
                      </span>
                    </label>

                    <button
                      type="submit"
                      style={{ backgroundColor: accentHex, color: accentInk }}
                      className="px-6 py-3 rounded-full font-bold text-xs transition hover:opacity-90 cursor-pointer"
                    >
                      Enviar Consulta
                    </button>
                  </form>
                )}
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'membership_rules': {
        const meta = blockMeta(
          'membership_rules',
          'Hazte socio',
          'Elige la cuota que mejor encaje con tu ritmo de juego y solicita el alta sin pago online.'
        );
        const membershipHeading =
          !meta.title || /abonos|normas|polític/i.test(meta.title)
            ? 'Hazte socio'
            : meta.title;
        const membershipSubtitle =
          !meta.subtitle || /ventajas exclusivas/i.test(meta.subtitle)
            ? `Tres modalidades con ${memberCourtDiscount}% en pistas y ${memberShopDiscount}% en tienda, adaptadas a tu ritmo de juego.`
            : meta.subtitle;

        return (
          <RevealSection
            key="membership_rules"
            id="socios"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20"
          >
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
                <div className="max-w-2xl space-y-2">
                  <div className={eyebrowClass}>
                    {showVenueUI
                      ? selectedVenueObj
                        ? `Socios · ${selectedVenueObj.shortName}`
                        : `Socios · ${concreteVenues.length} sedes`
                      : 'Cuotas y Condiciones'}
                  </div>
                  <h2
                    style={{ fontFamily: fontStack.heading }}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {membershipHeading}
                  </h2>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
                    {membershipSubtitle}
                  </p>
                </div>

                {/* Billing Cycle Pill Switch */}
                <div
                  role="group"
                  aria-label="Periodicidad de la cuota"
                  className="inline-flex items-center p-1 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] self-start"
                >
                  <button
                    type="button"
                    onClick={() => setMembershipBillingCycle('monthly')}
                    aria-pressed={membershipBillingCycle === 'monthly'}
                    style={
                      membershipBillingCycle === 'monthly'
                        ? { backgroundColor: primaryHex, color: getContrastTextColor(primaryHex) }
                        : undefined
                    }
                    className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      membershipBillingCycle === 'monthly'
                        ? 'shadow-2xs'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    Mensual
                  </button>
                  <button
                    type="button"
                    onClick={() => setMembershipBillingCycle('annual')}
                    aria-pressed={membershipBillingCycle === 'annual'}
                    style={
                      membershipBillingCycle === 'annual'
                        ? { backgroundColor: primaryHex, color: getContrastTextColor(primaryHex) }
                        : undefined
                    }
                    className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                      membershipBillingCycle === 'annual'
                        ? 'shadow-2xs'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <span>Anual</span>
                    <span
                      style={{ backgroundColor: accentHex, color: accentInk }}
                      className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none tabular-nums"
                    >
                      −{maxAnnualSavingsPercent}%
                    </span>
                  </button>
                </div>
              </div>

              {/* 3 Comparable Plans */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
                {membershipPlans.map((plan) => {
                  const isRecommended = Boolean(plan.recommended);
                  return (
                    <article
                      key={plan.id}
                      className={`h-full rounded-2xl bg-white dark:bg-[#0E2239] border flex flex-col justify-between p-5 sm:p-6 transition-colors ${
                        isRecommended
                          ? 'border-[var(--club-emphasis-light)]/60 dark:border-[var(--club-accent)]/70 ring-1 ring-[var(--club-emphasis-light)]/20 dark:ring-[var(--club-accent)]/30 shadow-sm'
                          : 'border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2 min-h-[26px]">
                          <h3
                            style={{ fontFamily: fontStack.heading }}
                            className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white leading-snug"
                          >
                            {plan.name}
                          </h3>
                          {isRecommended && (
                            <span
                              style={{ backgroundColor: accentHex, color: accentInk }}
                              className="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-[0.06em] whitespace-nowrap shrink-0"
                            >
                              Recomendado
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed min-h-[36px]">
                          {plan.tagline}
                        </p>

                        <div className="pt-1 pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-3xl sm:text-[2rem] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums whitespace-nowrap">
                              {formatEuro(plan.pricing.currentPrice)}
                            </span>
                            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                              {plan.pricing.periodLabel}
                            </span>
                          </div>
                          {membershipBillingCycle === 'annual' ? (
                            <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums">
                              Equiv. {formatEuro(plan.pricing.effectiveMonthlyAnnual)}{'\u00A0/\u00A0mes'} ·{' '}
                              <span className="font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                                Ahorras {formatEuro(plan.pricing.annualSavings)} ({plan.pricing.annualSavingsPercent}%)
                              </span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                              Opción anual: {formatEuro(plan.annualPrice)}{'\u00A0/\u00A0año'} (−{plan.pricing.annualSavingsPercent}%)
                            </div>
                          )}
                          {membershipScopeLabel && (
                            <div className="pt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                              <MapPin className={`w-3.5 h-3.5 shrink-0 ${emphasisIconClass}`} />
                              <span>{membershipScopeLabel}</span>
                            </div>
                          )}
                        </div>

                        <ul className="space-y-2.5 text-xs text-[#334155] dark:text-slate-200">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5 leading-snug">
                              <Check className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisIconClass}`} />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-6 mt-auto">
                        <button
                          type="button"
                          onClick={() => openMembershipModal(plan.id)}
                          style={
                            isRecommended
                              ? { backgroundColor: accentHex, color: accentInk }
                              : undefined
                          }
                          className={`w-full min-h-[44px] px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap ${
                            isRecommended
                              ? 'hover:opacity-90'
                              : 'bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] hover:opacity-90'
                          }`}
                        >
                          <span>Hazte socio</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Concise General Subscription Rules (no duplicate plan perks or "Ventajas del Club") */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239]/70 border border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                    <Calendar className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                    <span>Permanencia y renovación</span>
                  </div>
                  <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {MEMBERSHIP_COMMITMENT_RULE}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                    <Clock className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                    <span>Cambio de plan y baja</span>
                  </div>
                  <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                    Puedes cambiar de plan o darte de baja antes del próximo periodo de facturación avisando en recepción.
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                    <ShieldCheck className={`w-4 h-4 shrink-0 ${emphasisIconClass}`} />
                    <span>Cuota personal y uso en pista</span>
                  </div>
                  <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                    La cuota es personal e intransferible. Calzado específico de pádel obligatorio en todas las pistas.
                  </p>
                </div>
              </div>
            </div>
          </RevealSection>
        );
      }

      case 'faq_section': {
        const meta = blockMeta(
          'faq_section',
          'Preguntas Frecuentes',
          'Todo lo que necesitas saber antes de reservar pista o apuntarte a nuestra escuela.'
        );
        return (
          <RevealSection key="faq_section" id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20">
            <div className="text-center space-y-2 mb-6 sm:mb-8">
              <div className={eyebrowClass}>
                Ayuda Rápida
              </div>
              <h2
                style={{ fontFamily: fontStack.heading }}
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white"
              >
                {meta.title}
              </h2>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                {meta.subtitle}
              </p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed border-t border-[#E5E7EB]/60 dark:border-[#1A314D]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </RevealSection>
        );
      }

      default:
        return null;
    }
  };

  const renderFacilitiesSection = () => (
    <RevealSection
      key="facilities_showcase"
      id="espacios"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
    >
      <div className="space-y-6 sm:space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className={eyebrowClass}>
            {showVenueUI
              ? selectedVenueObj
                ? `Espacios · ${selectedVenueObj.shortName}`
                : `Espacios · ${concreteVenues.length} sedes`
              : 'Espacios y Servicios'}
          </div>
          <h2
            style={{ fontFamily: fontStack.heading }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance"
          >
            Instalaciones más allá de la pista
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
            {showVenueUI
              ? selectedVenueObj
                ? `Superficies y servicios disponibles en ${selectedVenueObj.shortName}.`
                : 'Superficies reales de juego y zonas comunes disponibles en nuestras instalaciones.'
              : 'Superficies reales de juego, vestuarios, cafetería, tienda y aparcamiento en puerta.'}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            facilityHighlights.length >= 7 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          } gap-5`}
        >
          {facilityHighlights.map((item, idx) => {
            const isBalancedWideLead = facilityHighlights.length === 7 && idx === 0;
            return (
              <article
                key={item.id}
                className={`h-full rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col transition-colors hover:border-[#0B1A2D]/35 dark:hover:border-white/25 ${
                  isBalancedWideLead ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div
                  className={`${
                    facilityHighlights.length === 7
                      ? 'h-48 sm:h-52'
                      : 'aspect-[4/3]'
                  } bg-[#0B1A2D] overflow-hidden`}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              <div className="p-4 sm:p-5 space-y-1.5 flex-1 flex flex-col">
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  {item.meta}
                </div>
                <h3
                  style={{ fontFamily: fontStack.heading }}
                  className="text-base font-bold text-[#0B1A2D] dark:text-white leading-snug"
                >
                  {item.title}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </RevealSection>
  );

  const renderReviewsSection = () => (
    <RevealSection
      key="reviews_social_proof"
      id="resenas"
      className="bg-[#F5F7F8] dark:bg-[#0E2239]/55 py-10 sm:py-14 border-y border-[#E5E7EB] dark:border-[#1A314D] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className={eyebrowClass}>
              {showVenueUI
                ? selectedVenueObj
                  ? `Reseñas · ${selectedVenueObj.shortName}`
                  : `Reseñas · ${concreteVenues.length} sedes`
                : 'Opiniones de Jugadores'}
            </div>
            <h2
              style={{ fontFamily: fontStack.heading }}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance"
            >
              Lo que dicen quienes juegan aquí
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
              {showVenueUI
                ? selectedVenueObj
                  ? `Valoraciones de socios y jugadores habituales de ${selectedVenueObj.shortName}.`
                  : 'Valoraciones recogidas de socios y jugadores en todas las instalaciones.'
                : 'Valoraciones de socios y jugadores habituales del club.'}
            </p>
          </div>

          {/* Exact Mathematical Rating Summary */}
          <div className="w-full lg:w-auto lg:min-w-[320px] p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-5">
            <div className="shrink-0 text-center pr-5 border-r border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums leading-none">
                {reviewAverageLabel}
              </div>
              <div
                className="flex items-center justify-center gap-0.5 mt-2"
                aria-label={`${reviewAverageLabel} sobre 5 estrellas`}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= Math.round(reviewAverage)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                ))}
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mt-1.5 tabular-nums whitespace-nowrap">
                {reviewCount} reseñas
              </div>
            </div>

            <div className="flex-1 space-y-1.5 min-w-0">
              {reviewDistribution.map((row) => (
                <div key={row.stars} className="flex items-center gap-2 text-[11px] tabular-nums">
                  <span className="w-6 text-right font-semibold text-[#0B1A2D] dark:text-slate-200 shrink-0">
                    {row.stars}★
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-5 text-right text-[#64748B] dark:text-slate-400 shrink-0">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="h-full rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                      {review.rating}/5
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                    {review.dateLabel}
                  </span>
                </div>

                <p className="text-sm text-[#334155] dark:text-slate-200 leading-relaxed">
                  {review.text}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB]/70 dark:border-[#1A314D] space-y-0.5">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                  {review.author}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {review.role}
                  {showVenueUI && !selectedVenueObj && (
                    <>
                      {' · '}
                      {resolveVenueShortLabel(review.venueId)}
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {activeReviews.length > 6 && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="min-h-[42px] px-5 py-2 rounded-full bg-white dark:bg-[#0B1A2D] border border-[#CBD5E1] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D]/40 dark:hover:border-white/30 transition cursor-pointer whitespace-nowrap"
            >
              {showAllReviews
                ? 'Mostrar menos reseñas'
                : `Ver las ${activeReviews.length} reseñas`}
            </button>
          </div>
        )}
      </div>
    </RevealSection>
  );

  return (
    <div
      style={{
        ...getClubThemeCssVars(branding),
        ['--club-emphasis-light' as string]: lightAccentInk,
      }}
      className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 pb-0 transition-colors duration-200"
    >
      {/* SECTION 2: COMPACT HERO */}
      <section className="relative min-h-[auto] lg:min-h-[540px] flex flex-col justify-end overflow-hidden bg-[#0B1A2D] text-white">
        {/* Background court photo with subtle CSS scale */}
        <img
          src={heroPhoto}
          alt={currentTenant.name}
          className="absolute inset-0 w-full h-full object-cover animate-[sanmateoHeroZoom_18s_ease-in-out_infinite_alternate] motion-reduce:animate-none"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,26,45,0.44) 0%, rgba(11,26,45,0.70) 52%, rgba(11,26,45,0.95) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-8 pb-9 sm:pt-12 sm:pb-14 space-y-5 sm:space-y-7">
          <div className="max-w-3xl space-y-3.5 sm:space-y-4">
            <div
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em]"
              style={{ color: accentHex }}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>
                {currentTenant.name} ·{' '}
                {showVenueUI
                  ? selectedVenueObj
                    ? `${selectedVenueObj.shortName} · ${selectedVenueObj.city}`
                    : `${concreteVenues.length} sedes en ${currentTenant.region}`
                  : branding.badgeText || `${currentTenant.city}`}
              </span>
            </div>

            <h1
              style={{ fontFamily: fontStack.heading }}
              className="text-[1.95rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white text-balance"
            >
              {showVenueUI && (!branding.heroTitle || /narón/i.test(branding.heroTitle))
                ? `Tu red de pistas de pádel en ${currentTenant.region}.`
                : branding.heroTitle || `Tu club de pádel indoor en ${currentTenant.city}.`}
            </h1>

            <p className="text-sm sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              {!branding.heroSubtitle || /\b\d+\s+pistas\b/i.test(branding.heroSubtitle)
                ? showVenueUI
                  ? selectedVenueObj
                    ? `${venueFilteredCourts.length} pistas oficiales (${venueIndoorCount} cubiertas y ${venueOutdoorCount} exterior${venueOutdoorCount === 1 ? '' : 'es'}) en ${selectedVenueObj.shortName} · ${selectedVenueObj.address}.`
                    : `${venueFilteredCourts.length} pistas oficiales (${venueIndoorCount} cubiertas y ${venueOutdoorCount} exterior${venueOutdoorCount === 1 ? '' : 'es'}) en ${concreteVenues.length} sedes con acceso por PIN, partidos Play! y escuela federada.`
                  : `${venueFilteredCourts.length} pistas oficiales (${venueIndoorCount} cubiertas y ${venueOutdoorCount} exterior${venueOutdoorCount === 1 ? '' : 'es'}) con acceso por PIN, luz LED automática, partidos Play! y escuela federada.`
                : branding.heroSubtitle}
            </p>

            {/* Exactly 2 distinct CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleBookCourt(venueFilteredCourts[0]?.id || clubCourts[0]?.id || 'court-1')}
                style={{ backgroundColor: accentHex, color: accentInk }}
                className="min-h-[44px] sm:min-h-[46px] px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition hover:opacity-90 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>{branding.heroPrimaryCta || 'Reservar Pista Ahora'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPublicPage('matches');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[44px] sm:min-h-[46px] px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/30 font-semibold text-white text-xs sm:text-sm inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                <span>{branding.heroSecondaryCta || 'Partidos Abiertos Play!'}</span>
              </button>
            </div>
            {/* Rating Proof Link (matches #resenas exactly) */}
            {reviewCount > 0 && (
              <button
                type="button"
                onClick={() => scrollToAnchor('resenas')}
                className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-200 hover:text-white transition cursor-pointer w-fit"
              >
                <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                <span className="font-bold text-white tabular-nums">{reviewAverageLabel} / 5</span>
                <span className="text-slate-300">·</span>
                <span className="tabular-nums underline decoration-white/30 underline-offset-4">
                  {reviewCount} reseñas
                </span>
              </button>
            )}
          </div>

          {/* 3 Clean Metrics Bar — Single row on mobile + non-overlapping scroll cue */}
          <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-6">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-8 flex-1 min-w-0">
              <div className="min-w-0">
                <div className="text-[13px] sm:text-xl font-bold text-white leading-tight">
                  {venueFilteredCourts.length} pistas
                  {showVenueUI
                    ? selectedVenueObj
                      ? ` · ${selectedVenueObj.shortName}`
                      : ` · ${concreteVenues.length} sedes`
                    : ''}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
                  {venueIndoorCount} indoor · {venueOutdoorCount} ext.
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[13px] sm:text-xl font-bold leading-tight" style={{ color: accentHex }}>
                  Escuela
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
                  Adultos y menores FEP
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[13px] sm:text-xl font-bold text-white leading-tight">
                  Competición
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
                  Ligas y torneos
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollToAnchor('buscador-rapido')}
              className="self-center sm:self-end w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer shrink-0"
              aria-label="Desplazar hacia disponibilidad"
              title="Consultar disponibilidad"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 3: BUSCADOR RÁPIDO DE DISPONIBILIDAD + ANCLAS DE MÓDULOS */}
      {isBlockVisible('quick_booking') && (
        <section id="buscador-rapido" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-8 pb-4 sm:pb-6 relative z-20 space-y-3.5 sm:space-y-4 scroll-mt-20">
          <form
            onSubmit={handleQuickAvailabilitySubmit}
            className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-4 items-end text-xs"
          >
            {showVenueUI && (
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-venue-select"
                  className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  Sede
                </label>
                <select
                  id="hero-venue-select"
                  value={effectiveCourtVenueId}
                  onChange={(e) => selectVenue(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-semibold"
                >
                  <option value="all">Todas las sedes ({clubCourts.length} pistas)</option>
                  {concreteVenues.map((venue) => {
                    const count = clubCourts.filter((c) => c.venueId === venue.id).length;
                    return (
                      <option key={venue.id} value={venue.id}>
                        {venue.shortName} ({count} pistas)
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className={showVenueUI ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Fecha del partido
              </label>
              <input
                type="date"
                min={todayIso}
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-semibold"
              />
            </div>

            <div className={showVenueUI ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Franja horaria
              </label>
              <select
                value={searchSlot}
                onChange={(e) => setSearchSlot(e.target.value as any)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-semibold"
              >
                <option value="morning">Mañanas (08:30 – 14:00)</option>
                <option value="afternoon">Tardes (16:00 – 20:00)</option>
                <option value="prime">Noche Prime (20:00 – 23:30)</option>
              </select>
            </div>

            <div className={showVenueUI ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Tipo de pista y jugadores
              </label>
              <select
                value={searchPlayers}
                onChange={(e) => setSearchPlayers(e.target.value as any)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-semibold"
              >
                <option value="4">Dobles · 4 jugadores</option>
                <option value="indoor">Solo pista indoor climatizada</option>
                <option value="2">Individual 1vs1 · 2 jugadores</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <button
                type="submit"
                style={{ backgroundColor: accentHex, color: accentInk }}
                className="w-full min-h-[42px] px-5 py-2.5 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <span>Consultar Disponibilidad</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </form>

          {/* Wrapped quick section jumps (zero clipping at 540px mobile, synced 1:1 with section order) */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {anchorChips.map((anchor) => (
              <button
                key={anchor.id}
                type="button"
                onClick={() => scrollToAnchor(anchor.id)}
                className="px-3.5 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-[#E5E7EB] dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 transition cursor-pointer whitespace-nowrap"
              >
                {anchor.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* SECTIONS 4 TO 15 ORDERED DYNAMICALLY BY MARCA BLANCA BLOCKS */}
      {orderedBlocks.map((block) => {
        const rendered = renderSectionByType(block.type);
        if (block.type === 'courts_grid') {
          return (
            <React.Fragment key={block.id}>
              {rendered}
              {renderFacilitiesSection()}
            </React.Fragment>
          );
        }
        if (block.type === 'membership_rules') {
          return (
            <React.Fragment key={block.id}>
              {rendered}
              {renderReviewsSection()}
            </React.Fragment>
          );
        }
        if (block.type === 'faq_section' && !isBlockVisible('membership_rules')) {
          return (
            <React.Fragment key={block.id}>
              {renderReviewsSection()}
              {rendered}
            </React.Fragment>
          );
        }
        return rendered;
      })}
      {!isBlockVisible('courts_grid') && renderFacilitiesSection()}
      {!isBlockVisible('membership_rules') && !isBlockVisible('faq_section') && renderReviewsSection()}

      {/* CLOSING CTA & DIRECT CONTACT BAND (flush with footer, no empty gap) */}
      <section
        aria-label="Reserva y contacto directo"
        style={{
          backgroundColor: isLightPrimary ? '#F5F7F8' : primaryHex,
          color: isLightPrimary ? '#0B1A2D' : primaryInk,
          borderTop: isLightPrimary ? '1px solid #E5E7EB' : '1px solid rgba(255,255,255,0.10)',
        }}
        className="w-full"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
            <div className="space-y-2 max-w-xl">
              <div
                className="text-xs font-bold uppercase tracking-[0.14em]"
                style={{ color: isLightPrimary ? lightAccentInk : accentHex }}
              >
                {showVenueUI && selectedVenueObj
                  ? `Reserva en ${selectedVenueObj.shortName}`
                  : 'Reserva Directa'}
              </div>
              <h2
                style={{ fontFamily: fontStack.heading }}
                className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
              >
                {showVenueUI && selectedVenueObj
                  ? `¿Listo para jugar en ${selectedVenueObj.shortName}?`
                  : '¿Listo para tu próximo partido?'}
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: isLightPrimary ? '#475569' : '#CBD5E1' }}
              >
                {showVenueUI && selectedVenueObj
                  ? `Elige franja en ${selectedVenueObj.shortName} o contacta directamente con recepción para resolver cualquier duda.`
                  : 'Elige tu franja online en segundos o contacta directamente con recepción.'}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
                {activeCleanPhone && (
                  <a
                    href={`tel:${activeCleanPhone}`}
                    className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity tabular-nums whitespace-nowrap"
                  >
                    <Phone
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: isLightPrimary ? lightAccentInk : accentHex }}
                    />
                    <span>{activeVenueDetails.phone}</span>
                  </a>
                )}
                {activeVenueDetails.email && (
                  <a
                    href={`mailto:${activeVenueDetails.email}`}
                    className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity break-all sm:break-normal"
                  >
                    <Mail
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: isLightPrimary ? lightAccentInk : accentHex }}
                    />
                    <span>{activeVenueDetails.email}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleBookCourt(venueFilteredCourts[0]?.id || clubCourts[0]?.id || 'court-1')}
                style={{ backgroundColor: accentHex, color: accentInk }}
                className="min-h-[44px] px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Reservar pista</span>
              </button>
              {activeWhatsappNumber && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    borderColor: isLightPrimary ? '#CBD5E1' : 'rgba(255,255,255,0.28)',
                    backgroundColor: isLightPrimary ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                    color: isLightPrimary ? '#0B1A2D' : primaryInk,
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition hover:opacity-90 whitespace-nowrap"
                >
                  <MessageCircle
                    className="w-4 h-4 shrink-0"
                    style={{ color: isLightPrimary ? lightAccentInk : accentHex }}
                  />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* LIGHTWEIGHT MEMBERSHIP ENROLLMENT REQUEST MODAL (NO PAYMENT / NO BANK DETAILS) */}
      {membershipModalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#071220]/70 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMembershipModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="membership-modal-title"
            className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className={eyebrowClass}>
                  Solicitud de alta
                </div>
                <h3
                  id="membership-modal-title"
                  style={{ fontFamily: fontStack.heading }}
                  className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white leading-tight"
                >
                  Hazte socio · {activeModalPlan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeMembershipModal}
                aria-label="Cerrar solicitud de alta"
                className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-white hover:opacity-80 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {memberReqSubmitted ? (
              <div className="py-6 text-center space-y-4">
                <div
                  className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                  style={{ backgroundColor: accentHex, color: accentInk }}
                >
                  <Check className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    Solicitud recibida correctamente
                  </h4>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
                    Gracias, {memberReqName}. Hemos registrado tu solicitud para{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">
                      {activeModalPlan.name} ({formatEuro(activeModalPlan.pricing.currentPrice)}{'\u00A0'}{activeModalPlan.pricing.periodLabel})
                    </strong>
                    {membershipScopeLabel ? ` · ${membershipScopeLabel}` : ''}. El club se pondrá en contacto contigo en{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">{memberReqContact}</strong> para completar el alta.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={closeMembershipModal}
                    style={{ backgroundColor: accentHex, color: accentInk }}
                    className="min-h-[44px] px-6 py-2.5 rounded-full text-xs font-bold hover:opacity-90 transition cursor-pointer"
                  >
                    Volver al Inicio
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleMembershipRequestSubmit} className="space-y-4 text-xs">
                {/* Preselected Plan & Periodicity Summary */}
                <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                      {activeModalPlan.name}
                    </span>
                    <span className="tabular-nums whitespace-nowrap text-base font-extrabold text-[#0B1A2D] dark:text-white">
                      {formatEuro(activeModalPlan.pricing.currentPrice)}{'\u00A0'}
                      <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        {activeModalPlan.pricing.periodLabel}
                      </span>
                    </span>
                  </div>
                  {modalBillingCycle === 'annual' && (
                    <div className="text-[11px] font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                      Ahorras {formatEuro(activeModalPlan.pricing.annualSavings)} al año ({activeModalPlan.pricing.annualSavingsPercent}%)
                    </div>
                  )}
                  {membershipScopeLabel && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                      <MapPin className={`w-3.5 h-3.5 shrink-0 ${emphasisIconClass}`} />
                      <span>{membershipScopeLabel}</span>
                    </div>
                  )}
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {MEMBERSHIP_COMMITMENT_RULE}
                  </div>
                </div>

                {/* Allow adjusting plan or periodicity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="membership-plan-select"
                      className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                    >
                      Plan
                    </label>
                    <select
                      id="membership-plan-select"
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value as MembershipPlanBase['id'])}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-semibold"
                    >
                      {membershipPlans.map((p) => {
                        const optPricing = getMembershipPlanPricing(p, modalBillingCycle);
                        return (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatEuro(optPricing.currentPrice)} {optPricing.periodLabel})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="membership-cycle-select"
                      className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                    >
                      Periodicidad
                    </label>
                    <select
                      id="membership-cycle-select"
                      value={modalBillingCycle}
                      onChange={(e) =>
                        setModalBillingCycle(e.target.value as MembershipBillingCycle)
                      }
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-semibold"
                    >
                      <option value="monthly">Mensual</option>
                      <option value="annual">Anual (−{maxAnnualSavingsPercent}%)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="membership-req-name"
                    className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                  >
                    Nombre completo
                  </label>
                  <input
                    id="membership-req-name"
                    type="text"
                    value={memberReqName}
                    onChange={(e) => setMemberReqName(e.target.value)}
                    placeholder="Ej. Ana López"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white placeholder:text-[#94A3B8]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="membership-req-contact"
                    className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                  >
                    Correo electrónico o teléfono
                  </label>
                  <input
                    id="membership-req-contact"
                    type="text"
                    value={memberReqContact}
                    onChange={(e) => setMemberReqContact(e.target.value)}
                    placeholder="nombre@correo.es o 600 000 000"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white placeholder:text-[#94A3B8]"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-[11px] text-[#64748B] dark:text-slate-300 leading-snug cursor-pointer">
                  <input
                    type="checkbox"
                    checked={memberReqAcceptRules}
                    onChange={(e) => setMemberReqAcceptRules(e.target.checked)}
                    className="mt-0.5 shrink-0 accent-[var(--club-primary)]"
                  />
                  <span>
                    Acepto las normas del club, la política de cancelación ({cancellationWindowHours} h antes sin coste) y que el club me contacte para completar el alta.
                  </span>
                </label>

                {memberReqError && (
                  <p role="alert" className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {memberReqError}
                  </p>
                )}

                <div className="pt-1 space-y-2.5">
                  <button
                    type="submit"
                    style={{ backgroundColor: accentHex, color: accentInk }}
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-full font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
                  >
                    <span>Enviar solicitud de alta</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                  <p className="text-center text-[11px] text-[#64748B] dark:text-slate-400">
                    Sin pago ahora ni datos bancarios. Confirmarás el alta directamente con el club.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
