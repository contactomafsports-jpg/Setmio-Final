import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { SAN_MATEO_MEDIA } from '../../data/initialData';
import { getContrastTextColor, getClubFontStack } from '../../lib/clubTheme';
import { formatEuro } from '../../lib/format';
import { TenantBranding, TenantDomain } from '../../types/database';
import {
  Palette,
  Eye,
  Smartphone,
  Monitor,
  Save,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Layers,
  Check,
  Edit3,
  Globe,
  Upload,
  Image as ImageIcon,
  Trash2,
  Type,
  Sun,
  Moon,
  Sparkles,
  Tag,
  Search,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Copy,
  ShieldCheck,
  RefreshCw,
  Plus,
  ArrowRightLeft,
  Clock,
  Star,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import { AdminHorizontalScroll, AdminTaskSheet } from './AdminUI';

export interface PublicPageConfigItem {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  badge: string;
  heroImage: string;
  ctaText: string;
  secondaryText: string;
  isVisible: boolean;
}

const DEFAULT_PUBLIC_PAGES: PublicPageConfigItem[] = [
  {
    id: 'home',
    name: 'Inicio',
    title: 'Tu club de pádel indoor en Narón.',
    subtitle:
      '8 pistas oficiales (7 cubiertas y 1 exterior) con acceso inteligente por PIN, luz LED automática, partidos Play! y escuela federada.',
    badge: 'NARÓN · A CORUÑA',
    heroImage: SAN_MATEO_MEDIA.hero,
    ctaText: 'Reservar Pista Ahora',
    secondaryText: 'Partidos Abiertos Play!',
    isVisible: true,
  },
  {
    id: 'courts',
    name: 'Pistas e Instalaciones',
    title: 'Instalaciones y Pistas Homologadas',
    subtitle:
      'Césped texturizado Mondo Supercourt XN, iluminación LED de competición TV y cerramientos de cristal templado 12mm.',
    badge: '7 INDOOR + 1 EXTERIOR',
    heroImage: SAN_MATEO_MEDIA.indoor,
    ctaText: 'Ver Pistas y Reservar',
    secondaryText: 'Pistas cubiertas climatizadas y exterior panorámica.',
    isVisible: true,
  },
  {
    id: 'matches',
    name: 'Partidos Abiertos',
    title: 'Partidos Abiertos Play! & Matchmaking',
    subtitle:
      'Súmate a partidas niveladas según tu nivel real o crea tu propio reto con pago dividido entre cuatro jugadores.',
    badge: 'PAGO DIVIDIDO Y NIVEL',
    heroImage: SAN_MATEO_MEDIA.hero,
    ctaText: 'Buscar Partidos Abiertos',
    secondaryText: 'Reserva tu plaza al instante sin llamadas.',
    isVisible: true,
  },
  {
    id: 'academy',
    name: 'Escuela y Clases',
    title: 'Escuela Oficial & Entrenamientos',
    subtitle:
      'Grupos para menores y adultos dirigidos por entrenadores titulados FEP con bonos flexibles.',
    badge: 'ENTRENADORES TITULADOS FEP',
    heroImage: SAN_MATEO_MEDIA.academy,
    ctaText: 'Solicitar Plaza en Escuela',
    secondaryText: 'Grupos reducidos de máximo 4-6 alumnos con prueba de nivel.',
    isVisible: true,
  },
  {
    id: 'tournaments',
    name: 'Torneos y Ligas',
    title: 'Torneos y Circuitos Oficiales',
    subtitle:
      'Compite en torneos de fin de semana con cuadros actualizados, categorías por nivel y premios oficiales.',
    badge: 'COMPETICIÓN DEL CLUB',
    heroImage: SAN_MATEO_MEDIA.tournament,
    ctaText: 'Inscribir Pareja a Torneo',
    secondaryText: 'Inscripción online directa por pareja.',
    isVisible: true,
  },
  {
    id: 'teams',
    name: 'Equipos del Club',
    title: 'Equipos Oficiales del Club',
    subtitle:
      'Equipos masculino, femenino, veteranos y menores compitiendo en ligas autonómicas FGP.',
    badge: 'COMPETICIÓN FEDERADA FGP',
    heroImage: SAN_MATEO_MEDIA.tournament,
    ctaText: 'Ver Plantillas y Equipos',
    secondaryText: 'Capitanes, entrenamientos y próximas jornadas.',
    isVisible: true,
  },
  {
    id: 'shop',
    name: 'Tienda Oficial',
    title: 'Tienda Oficial & Test Center',
    subtitle:
      'Palas Bullpadel y Nox con test en pista, calzado Asics y material técnico con recogida en recepción.',
    badge: 'RECOGIDA EN CLUB',
    heroImage: SAN_MATEO_MEDIA.indoor,
    ctaText: 'Ver Catálogo',
    secondaryText: '10% de descuento exclusivo para socios.',
    isVisible: true,
  },
  {
    id: 'contact',
    name: 'Contacto y Ubicación',
    title: 'Sede en Narón, Horarios y Contacto',
    subtitle:
      'Polígono Industrial Río do Pozo, Avda. dos Padelistas 14, Narón. Aparcamiento gratuito y vestuarios climatizados.',
    badge: 'RECEPCIÓN Y WHATSAPP',
    heroImage: SAN_MATEO_MEDIA.outdoor,
    ctaText: 'Abrir WhatsApp del Club',
    secondaryText: 'Atención directa todos los días.',
    isVisible: true,
  },
];

const PRESET_SPORTS_IMAGES = [
  { name: 'Pista Panorámica Narón', url: SAN_MATEO_MEDIA.hero },
  { name: 'Panorámica Indoor', url: SAN_MATEO_MEDIA.indoor },
  { name: 'Pista Exterior LED', url: SAN_MATEO_MEDIA.outdoor },
  { name: 'Acceso Domótica PIN', url: SAN_MATEO_MEDIA.iot },
  { name: 'Escuela & Coaching', url: SAN_MATEO_MEDIA.academy },
  { name: 'Torneo & Competición', url: SAN_MATEO_MEDIA.tournament },
];

const PREDEFINED_PALETTES = [
  { name: 'Azul Profundo & Lima', primary: '#0B1A2D', accent: '#B7F229' },
  { name: 'Verde & Coral', primary: '#065F46', accent: '#F97316' },
  { name: 'Burdeos & Dorado', primary: '#6B1D2F', accent: '#D4AF37' },
  { name: 'Azul Marino & Plata', primary: '#0F172A', accent: '#94A3B8' },
];

const FONT_OPTIONS: { id: NonNullable<TenantBranding['fontFamily']>; label: string; sample: string }[] = [
  { id: 'plus-jakarta', label: 'Plus Jakarta Sans', sample: 'Geométrica deportiva (Por defecto)' },
  { id: 'manrope', label: 'Manrope', sample: 'Precisa y arquitectónica' },
  { id: 'outfit', label: 'Outfit', sample: 'Moderna y estilizada' },
  { id: 'oswald', label: 'Oswald + Sans', sample: 'Titulares deportivos de alto impacto' },
];

const normalizeHex = (value: string, fallback: string) => {
  const trimmed = value.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  return fallback;
};

interface DomainRedirectRule {
  id: string;
  from: string;
  to: string;
  code: '301' | '302';
  active: boolean;
}

const RESERVED_SETMIO_SLUGS = new Set([
  'admin',
  'app',
  'api',
  'www',
  'setmio',
  'club',
  'soporte',
  'demo',
  'ayuda',
  'padel-norte',
]);

export const AdminWebEditor: React.FC<{ initialSection?: 'editor' | 'domain' }> = ({
  initialSection = 'editor',
}) => {
  const {
    currentTenant,
    updateCurrentTenant,
    pageBlocks,
    updatePageBlocks,
    courts,
    updateCourtRate,
    setClubTheme,
    setCurrentView,
    triggerDemoToast,
  } = useApp();

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [publishStatus, setPublishStatus] = useState<'published' | 'draft_pending'>('published');
  const [activeTab, setActiveTab] = useState<'branding' | 'pages' | 'blocks'>('branding');

  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const domainFooterRef = useRef<HTMLElement>(null);

  const [pagesList, setPagesList] = useState<PublicPageConfigItem[]>(() => {
    try {
      const saved = localStorage.getItem('setmio_demo_web_pages_v4');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return DEFAULT_PUBLIC_PAGES.map((p) => {
      if (p.id === 'home' && currentTenant.branding) {
        return {
          ...p,
          title: currentTenant.branding.heroTitle || p.title,
          subtitle: currentTenant.branding.heroSubtitle || p.subtitle,
          badge: currentTenant.branding.badgeText || p.badge,
          heroImage: currentTenant.branding.heroImageUrl || p.heroImage,
          ctaText: currentTenant.branding.heroPrimaryCta || p.ctaText,
          secondaryText: currentTenant.branding.heroSecondaryCta || p.secondaryText,
        };
      }
      return p;
    });
  });

  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [previewPageId, setPreviewPageId] = useState<string>('home');
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);

  // Identidad, Tipografía, Tema y Textos
  const [logoUrl, setLogoUrl] = useState<string>(currentTenant.branding.logoUrl || '');
  const [faviconUrl, setFaviconUrl] = useState<string>(currentTenant.branding.iconUrl || '');
  const [primaryColor, setPrimaryColor] = useState<string>(currentTenant.branding.primaryColor || '#0B1A2D');
  const [accentColor, setAccentColor] = useState<string>(currentTenant.branding.accentColor || '#B7F229');
  const [fontFamily, setFontFamily] = useState<NonNullable<TenantBranding['fontFamily']>>(
    currentTenant.branding.fontFamily || 'plus-jakarta'
  );
  const [publicThemeMode, setPublicThemeMode] = useState<NonNullable<TenantBranding['publicThemeMode']>>(
    currentTenant.branding.publicThemeMode || 'light'
  );

  // Hero & CTAs editables
  const [heroTitle, setHeroTitle] = useState<string>(currentTenant.branding.heroTitle || '');
  const [heroSubtitle, setHeroSubtitle] = useState<string>(currentTenant.branding.heroSubtitle || '');
  const [badgeText, setBadgeText] = useState<string>(currentTenant.branding.badgeText || 'NARÓN · A CORUÑA');
  const [heroPrimaryCta, setHeroPrimaryCta] = useState<string>(
    currentTenant.branding.heroPrimaryCta || 'Reservar Pista Ahora'
  );
  const [heroSecondaryCta, setHeroSecondaryCta] = useState<string>(
    currentTenant.branding.heroSecondaryCta || 'Partidos Abiertos Play!'
  );
  const [heroImageUrl, setHeroImageUrl] = useState<string>(
    currentTenant.branding.heroImageUrl || SAN_MATEO_MEDIA.hero
  );

  // Footer, Socio y SEO
  const [footerDescription, setFooterDescription] = useState<string>(
    currentTenant.branding.footerDescription ||
      'Club deportivo de pádel en Narón con 8 pistas oficiales, escuela federada, partidos abiertos y tienda técnica.'
  );
  const [memberFeeNote, setMemberFeeNote] = useState<string>(
    currentTenant.branding.memberFeeNote ||
      'Consulta en recepción las modalidades vigentes de alta y renovación de abono.'
  );
  const [memberRulesNote, setMemberRulesNote] = useState<string>(
    currentTenant.branding.memberRulesNote ||
      'Acceso mediante código PIN personal en puerta y encendido LED automatizado 5 minutos antes del inicio.'
  );
  const [seoTitle, setSeoTitle] = useState<string>(
    currentTenant.branding.seoTitle || `${currentTenant.name} — Pádel Indoor & Escuela en ${currentTenant.city}`
  );
  const [seoDescription, setSeoDescription] = useState<string>(
    currentTenant.branding.seoDescription ||
      'Reserva tu pista online en Narón. 7 pistas cubiertas y 1 exterior, partidos abiertos Play!, escuela oficial y torneos.'
  );
  const [ogImageUrl, setOgImageUrl] = useState<string>(
    currentTenant.branding.ogImageUrl || SAN_MATEO_MEDIA.hero
  );

  // Precios de Pistas (Narón) editables desde Web y dominio
  const sanMateoCourts = courts.filter(
    (c) => (!c.tenantId || c.tenantId === currentTenant.id) && (!c.venueId || c.venueId === 'venue-san-mateo')
  );
  const [draftRates, setDraftRates] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    sanMateoCourts.forEach((c) => {
      map[c.id] = c.hourlyRate.toFixed(2);
    });
    return map;
  });

  // Dominio gratis editable, disponibilidad, personalizado, DNS, SSL y redirecciones
  const [freeSlug, setFreeSlug] = useState<string>(currentTenant.slug || 'sanmateo');
  const [slugCheckState, setSlugCheckState] = useState<'idle' | 'available' | 'taken' | 'invalid'>('idle');
  const [customDomainInput, setCustomDomainInput] = useState<string>('');
  const [selectedDnsDomainId, setSelectedDnsDomainId] = useState<string | null>(null);
  const [verifyingDomainId, setVerifyingDomainId] = useState<string | null>(null);
  const [copiedUrlKey, setCopiedUrlKey] = useState<string | null>(null);
  const [newRedirectFrom, setNewRedirectFrom] = useState<string>('');
  const [newRedirectTo, setNewRedirectTo] = useState<string>('');
  const [newRedirectCode, setNewRedirectCode] = useState<'301' | '302'>('301');
  const [redirects, setRedirects] = useState<DomainRedirectRule[]>(() => {
    try {
      const saved = localStorage.getItem(`setmio_domain_redirects_${currentTenant.id}`);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [
      { id: 'red-1', from: '/reservas', to: '/pistas', code: '301', active: true },
      { id: 'red-2', from: '/clases', to: '/escuela', code: '301', active: true },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(`setmio_domain_redirects_${currentTenant.id}`, JSON.stringify(redirects));
    } catch {
      // ignore storage errors
    }
  }, [redirects, currentTenant.id]);

  useEffect(() => {
    if (initialSection === 'domain') {
      setTimeout(() => {
        domainFooterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [initialSection]);

  const sanitizeSubdomainSlug = (raw: string) =>
    raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

  const handleCheckSlugAvailability = (candidateRaw?: string) => {
    const clean = sanitizeSubdomainSlug(candidateRaw ?? freeSlug);
    setFreeSlug(clean);
    if (!clean || clean.length < 3) {
      setSlugCheckState('invalid');
      return 'invalid' as const;
    }
    if (RESERVED_SETMIO_SLUGS.has(clean) && clean !== currentTenant.slug) {
      setSlugCheckState('taken');
      return 'taken' as const;
    }
    setSlugCheckState('available');
    return 'available' as const;
  };

  const handleSaveFreeSubdomain = () => {
    const status = handleCheckSlugAvailability(freeSlug);
    if (status === 'invalid') {
      triggerDemoToast('Subdominio no válido', 'Usa al menos 3 letras o números sin espacios.', 'warning');
      return;
    }
    if (status === 'taken') {
      triggerDemoToast('Subdominio ocupado', `"${freeSlug}.setmio.es" no está disponible.`, 'warning');
      return;
    }
    const freeHostname = `${freeSlug}.setmio.es`;
    const hasFreeDomain = currentTenant.domains.some((d) => !d.isCustom);
    const updatedDomains: TenantDomain[] = hasFreeDomain
      ? currentTenant.domains.map((d) => (!d.isCustom ? { ...d, hostname: freeHostname, status: 'active', sslActive: true } : d))
      : [
          ...currentTenant.domains,
          {
            id: `dom-free-${Date.now()}`,
            tenantId: currentTenant.id,
            hostname: freeHostname,
            isPrimary: currentTenant.domains.length === 0,
            isCustom: false,
            status: 'active',
            dnsExpected: {
              type: 'CNAME',
              name: freeSlug,
              value: 'clubs.setmio.es',
              ttl: 3600,
            },
            sslActive: true,
          },
        ];
    updateCurrentTenant({ slug: freeSlug, domains: updatedDomains });
    triggerDemoToast('Subdominio actualizado', `Dirección gratuita activa: ${freeHostname}`, 'success');
  };

  const handleAddCustomDomainInline = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customDomainInput.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!clean || !clean.includes('.')) {
      triggerDemoToast('Dominio no válido', 'Introduce un dominio propio válido, por ejemplo padelsanmateo.es', 'warning');
      return;
    }
    if (currentTenant.domains.some((d) => d.hostname.toLowerCase() === clean)) {
      triggerDemoToast('Dominio ya conectado', `"${clean}" ya figura en la lista del club.`, 'warning');
      return;
    }
    const newDom: TenantDomain = {
      id: `dom-${Date.now()}`,
      tenantId: currentTenant.id,
      hostname: clean,
      isPrimary: false,
      isCustom: true,
      status: 'pending_verification',
      dnsExpected: {
        type: 'CNAME',
        name: clean.startsWith('www.') ? 'www' : '@',
        value: 'cname.vercel-dns.com',
        ttl: 3600,
      },
      sslActive: false,
    };
    updateCurrentTenant({ domains: [...currentTenant.domains, newDom] });
    setCustomDomainInput('');
    setSelectedDnsDomainId(newDom.id);
    triggerDemoToast('Dominio añadido', `Configura el CNAME para ${clean} y verifica SSL.`, 'success');
  };

  const handleVerifyDomain = (domainId: string) => {
    setVerifyingDomainId(domainId);
    setTimeout(() => {
      setVerifyingDomainId(null);
      updateCurrentTenant({
        domains: currentTenant.domains.map((d) =>
          d.id === domainId ? { ...d, status: 'active', sslActive: true, dnsVerifiedAt: new Date().toISOString() } : d
        ),
      });
      triggerDemoToast('DNS y SSL activos', 'Certificado SSL emitido y enrutamiento operativo.', 'success');
    }, 650);
  };

  const handleSetPrimaryDomain = (domainId: string) => {
    updateCurrentTenant({
      domains: currentTenant.domains.map((d) => ({ ...d, isPrimary: d.id === domainId })),
    });
    triggerDemoToast('Dominio principal actualizado', 'Todas las URLs públicas usarán este dominio.', 'success');
  };

  const handleDeleteCustomDomain = (dom: TenantDomain) => {
    if (dom.isPrimary || !dom.isCustom) {
      triggerDemoToast('No permitido', 'No puedes eliminar el dominio principal o gratuito.', 'warning');
      return;
    }
    updateCurrentTenant({ domains: currentTenant.domains.filter((d) => d.id !== dom.id) });
    if (selectedDnsDomainId === dom.id) setSelectedDnsDomainId(null);
    triggerDemoToast('Dominio desconectado', `Se ha eliminado ${dom.hostname}.`, 'info');
  };

  const handleCopyValue = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedUrlKey(key);
    triggerDemoToast('Copiado', `${text} copiado al portapapeles.`, 'info');
    setTimeout(() => setCopiedUrlKey(null), 1600);
  };

  const handleAddRedirect = (e: React.FormEvent) => {
    e.preventDefault();
    const fromClean = newRedirectFrom.trim().startsWith('/') ? newRedirectFrom.trim() : `/${newRedirectFrom.trim()}`;
    const toClean = newRedirectTo.trim().startsWith('/') || newRedirectTo.trim().startsWith('http')
      ? newRedirectTo.trim()
      : `/${newRedirectTo.trim()}`;
    if (fromClean === '/' || !newRedirectTo.trim()) {
      triggerDemoToast('Ruta incompleta', 'Indica ruta origen y destino para la redirección.', 'warning');
      return;
    }
    setRedirects((prev) => [
      { id: `red-${Date.now()}`, from: fromClean, to: toClean, code: newRedirectCode, active: true },
      ...prev,
    ]);
    setNewRedirectFrom('');
    setNewRedirectTo('');
    triggerDemoToast('Redirección añadida', `${fromClean} → ${toClean} (${newRedirectCode})`, 'success');
  };

  useEffect(() => {
    setLogoUrl(currentTenant.branding.logoUrl || '');
    setFaviconUrl(currentTenant.branding.iconUrl || '');
    setPrimaryColor(currentTenant.branding.primaryColor || '#0B1A2D');
    setAccentColor(currentTenant.branding.accentColor || '#B7F229');
    setFontFamily(currentTenant.branding.fontFamily || 'plus-jakarta');
    setPublicThemeMode(currentTenant.branding.publicThemeMode || 'light');
    setHeroTitle(currentTenant.branding.heroTitle || '');
    setHeroSubtitle(currentTenant.branding.heroSubtitle || '');
    setBadgeText(currentTenant.branding.badgeText || 'NARÓN · A CORUÑA');
    setHeroPrimaryCta(currentTenant.branding.heroPrimaryCta || 'Reservar Pista Ahora');
    setHeroSecondaryCta(currentTenant.branding.heroSecondaryCta || 'Partidos Abiertos Play!');
    setHeroImageUrl(currentTenant.branding.heroImageUrl || SAN_MATEO_MEDIA.hero);
    setFooterDescription(
      currentTenant.branding.footerDescription ||
        'Club deportivo de pádel en Narón con 8 pistas oficiales, escuela federada, partidos abiertos y tienda técnica.'
    );
    setMemberFeeNote(
      currentTenant.branding.memberFeeNote ||
        'Consulta en recepción las modalidades vigentes de alta y renovación de abono.'
    );
    setMemberRulesNote(
      currentTenant.branding.memberRulesNote ||
        'Acceso mediante código PIN personal en puerta y encendido LED automatizado 5 minutos antes del inicio.'
    );
    setSeoTitle(
      currentTenant.branding.seoTitle || `${currentTenant.name} — Pádel Indoor & Escuela en ${currentTenant.city}`
    );
    setSeoDescription(
      currentTenant.branding.seoDescription ||
        'Reserva tu pista online en Narón. 7 pistas cubiertas y 1 exterior, partidos abiertos Play!, escuela oficial y torneos.'
    );
    setOgImageUrl(currentTenant.branding.ogImageUrl || SAN_MATEO_MEDIA.hero);
  }, [currentTenant.id]);

  useEffect(() => {
    const map: Record<string, string> = {};
    sanMateoCourts.forEach((c) => {
      map[c.id] = c.hourlyRate.toFixed(2);
    });
    setDraftRates(map);
  }, [courts.length]);

  useEffect(() => {
    try {
      localStorage.setItem('setmio_demo_web_pages_v4', JSON.stringify(pagesList));
    } catch {
      // Ignore storage quota errors
    }
  }, [pagesList]);

  const handleImageFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'logo' | 'favicon'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      triggerDemoToast('Archivo demasiado grande', 'Selecciona una imagen de máximo 2 MB.', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      if (target === 'logo') {
        setLogoUrl(result);
        updateCurrentTenant({
          branding: { ...currentTenant.branding, logoUrl: result },
        });
        triggerDemoToast('Logotipo actualizado', 'Se ha cargado la vista previa del logotipo.', 'success');
      } else {
        setFaviconUrl(result);
        updateCurrentTenant({
          branding: { ...currentTenant.branding, iconUrl: result },
        });
        triggerDemoToast('Favicon actualizado', 'Se ha cargado el icono de pestaña y PWA.', 'success');
      }
      setPublishStatus('draft_pending');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const movePage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= pagesList.length) return;

    const copy = [...pagesList];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    setPagesList(copy);
    setPublishStatus('draft_pending');
  };

  const togglePageVisibility = (pageId: string) => {
    const updated = pagesList.map((p) => (p.id === pageId ? { ...p, isVisible: !p.isVisible } : p));
    setPagesList(updated);
    setPublishStatus('draft_pending');

    const visibleIds = updated.filter((p) => p.isVisible).map((p) => p.id);
    updateCurrentTenant({ publicPages: visibleIds });
  };

  const handleUpdatePageField = (pageId: string, field: keyof PublicPageConfigItem, value: string | boolean) => {
    const updated = pagesList.map((p) => (p.id === pageId ? { ...p, [field]: value } : p));
    setPagesList(updated);
    setPublishStatus('draft_pending');

    if (pageId === 'home' && typeof value === 'string') {
      if (field === 'title') setHeroTitle(value);
      if (field === 'subtitle') setHeroSubtitle(value);
      if (field === 'badge') setBadgeText(value);
      if (field === 'heroImage') setHeroImageUrl(value);
      if (field === 'ctaText') setHeroPrimaryCta(value);
      if (field === 'secondaryText') setHeroSecondaryCta(value);
    }
  };

  const handleHeroFieldChange = (
    field: 'heroTitle' | 'heroSubtitle' | 'badgeText' | 'heroPrimaryCta' | 'heroSecondaryCta' | 'heroImageUrl',
    value: string
  ) => {
    if (field === 'heroTitle') setHeroTitle(value);
    if (field === 'heroSubtitle') setHeroSubtitle(value);
    if (field === 'badgeText') setBadgeText(value);
    if (field === 'heroPrimaryCta') setHeroPrimaryCta(value);
    if (field === 'heroSecondaryCta') setHeroSecondaryCta(value);
    if (field === 'heroImageUrl') setHeroImageUrl(value);

    setPagesList((prev) =>
      prev.map((p) => {
        if (p.id !== 'home') return p;
        return {
          ...p,
          title: field === 'heroTitle' ? value : p.title,
          subtitle: field === 'heroSubtitle' ? value : p.subtitle,
          badge: field === 'badgeText' ? value : p.badge,
          ctaText: field === 'heroPrimaryCta' ? value : p.ctaText,
          secondaryText: field === 'heroSecondaryCta' ? value : p.secondaryText,
          heroImage: field === 'heroImageUrl' ? value : p.heroImage,
        };
      })
    );
    setPublishStatus('draft_pending');
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const newBlocks = [...pageBlocks];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;

    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;

    const reordered = newBlocks.map((b, i) => ({ ...b, order: i + 1 }));
    updatePageBlocks(reordered);
    setPublishStatus('draft_pending');
  };

  const toggleBlockVisibility = (blockId: string) => {
    const newBlocks = pageBlocks.map((b) => (b.id === blockId ? { ...b, isVisible: !b.isVisible } : b));
    updatePageBlocks(newBlocks);
    setPublishStatus('draft_pending');
  };

  const updateBlockCopy = (blockId: string, field: 'title' | 'subtitle' | 'ctaText', value: string) => {
    const newBlocks = pageBlocks.map((b) => (b.id === blockId ? { ...b, [field]: value } : b));
    updatePageBlocks(newBlocks);
    setPublishStatus('draft_pending');
  };

  const applyRateChanges = () => {
    sanMateoCourts.forEach((court) => {
      const parsed = parseFloat((draftRates[court.id] || '').replace(',', '.'));
      if (!isNaN(parsed) && parsed > 0 && Math.abs(parsed - court.hourlyRate) > 0.001) {
        updateCourtRate(court.id, Number(parsed.toFixed(2)));
      }
    });
  };

  const syncBrandingPayload = () => {
    return {
      branding: {
        ...currentTenant.branding,
        logoUrl: logoUrl.trim() || undefined,
        iconUrl: faviconUrl.trim() || undefined,
        primaryColor: normalizeHex(primaryColor, '#0B1A2D'),
        accentColor: normalizeHex(accentColor, '#B7F229'),
        fontFamily,
        publicThemeMode,
        heroTitle: heroTitle.trim() || currentTenant.branding.heroTitle,
        heroSubtitle: heroSubtitle.trim() || currentTenant.branding.heroSubtitle,
        badgeText: badgeText.trim() || currentTenant.branding.badgeText,
        heroPrimaryCta: heroPrimaryCta.trim() || 'Reservar Pista Ahora',
        heroSecondaryCta: heroSecondaryCta.trim() || 'Partidos Abiertos Play!',
        heroImageUrl: heroImageUrl.trim() || SAN_MATEO_MEDIA.hero,
        footerDescription: footerDescription.trim() || undefined,
        memberFeeNote: memberFeeNote.trim() || undefined,
        memberRulesNote: memberRulesNote.trim() || undefined,
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
        ogImageUrl: ogImageUrl.trim() || undefined,
      },
      publicPages: pagesList.filter((p) => p.isVisible).map((p) => p.id),
    };
  };

  const applyThemePreference = (mode: NonNullable<TenantBranding['publicThemeMode']>) => {
    if (mode === 'light' || mode === 'dark') {
      setClubTheme(mode);
    } else if (typeof window !== 'undefined' && window.matchMedia) {
      setClubTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
  };

  const handleSaveDraft = () => {
    updateCurrentTenant(syncBrandingPayload());
    applyRateChanges();
    setPublishStatus('draft_pending');
    triggerDemoToast('Borrador guardado', 'Los ajustes de identidad, textos, precios y páginas se han guardado.', 'info');
  };

  const handlePublishLive = () => {
    updateCurrentTenant(syncBrandingPayload());
    applyRateChanges();
    applyThemePreference(publicThemeMode);
    setPublishStatus('published');
    triggerDemoToast(
      'Marca Blanca publicada',
      `Cambios aplicados en vivo en ${currentTenant.domains[0]?.hostname || `/club/${currentTenant.slug}`}.`,
      'success'
    );
  };

  const editingPage = pagesList.find((p) => p.id === editingPageId);
  const previewPage = pagesList.find((p) => p.id === previewPageId) || pagesList[0];
  const safePrimaryHex = normalizeHex(primaryColor, '#0B1A2D');
  const safeAccentHex = normalizeHex(accentColor, '#B7F229');
  const accentInk = getContrastTextColor(safeAccentHex);
  const primaryInk = getContrastTextColor(safePrimaryHex);
  const previewFonts = getClubFontStack(fontFamily);
  const isPreviewDark = publicThemeMode === 'dark';

  const primaryDomain = currentTenant.domains.find((d) => d.isPrimary) || currentTenant.domains[0];
  const freeSubdomainObj = currentTenant.domains.find((d) => !d.isCustom);
  const freeSubdomainHost = freeSubdomainObj?.hostname || `${freeSlug || currentTenant.slug || 'sanmateo'}.setmio.es`;
  const activePublicUrl = `https://${primaryDomain?.hostname || freeSubdomainHost}`;
  const selectedDnsDomain =
    currentTenant.domains.find((d) => d.id === selectedDnsDomainId) ||
    currentTenant.domains.find((d) => d.isCustom) ||
    primaryDomain;

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
      <AdminSectionHeader
        title="Web y dominio"
        showVenueChip={false}
        rightSlot={
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border whitespace-nowrap shrink-0 ${
              publishStatus === 'published'
                ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/50'
                : 'bg-slate-100 dark:bg-[#0E2239] text-slate-600 dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                publishStatus === 'published' ? 'bg-[#0B1A2D] dark:bg-[#B7F229]' : 'bg-slate-400'
              }`}
            />
            <span>{publishStatus === 'published' ? 'Publicado' : 'Borrador'}</span>
          </span>
        }
      />

      {/* Botonera principal bajo el título: Ver web · Guardar · Publicar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentView('public')}
            className="min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-xs border border-slate-200/80 dark:border-[#1A314D] inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Ver web</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs border border-slate-200/80 dark:border-[#1A314D] inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            <span>Guardar</span>
          </button>

          <button
            type="button"
            onClick={handlePublishLive}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs shadow-2xs inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Publicar</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center bg-slate-100 dark:bg-[#071220] p-1 rounded-full border border-slate-200/80 dark:border-[#1A314D] shrink-0">
          <button
            type="button"
            onClick={() => setPreviewDevice('desktop')}
            className={`w-9 h-9 rounded-full inline-flex items-center justify-center text-xs font-bold transition cursor-pointer ${
              previewDevice === 'desktop'
                ? 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                : 'text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white'
            }`}
            title="Vista de Escritorio"
            aria-label="Vista de Escritorio"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPreviewDevice('mobile')}
            className={`w-9 h-9 rounded-full inline-flex items-center justify-center text-xs font-bold transition cursor-pointer ${
              previewDevice === 'mobile'
                ? 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                : 'text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white'
            }`}
            title="Vista Móvil"
            aria-label="Vista Móvil"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start mb-8">
        {/* Columna Izquierda: Configuración */}
        <div className="lg:col-span-6 space-y-5">
          <div className="p-1 bg-slate-100 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-full grid grid-cols-3 gap-1 w-full text-xs select-none shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('branding')}
              className={`min-h-[40px] py-2 px-3 text-center rounded-full font-bold transition cursor-pointer truncate ${
                activeTab === 'branding'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              Identidad & Colores
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pages')}
              className={`min-h-[40px] py-2 px-3 text-center rounded-full font-bold transition cursor-pointer truncate ${
                activeTab === 'pages'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              Páginas ({pagesList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('blocks')}
              className={`min-h-[40px] py-2 px-3 text-center rounded-full font-bold transition cursor-pointer truncate ${
                activeTab === 'blocks'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              Bloques Inicio
            </button>
          </div>

          {activeTab === 'branding' && (
            <div className="space-y-4">
              {/* Tarjeta 1: Logotipo + Favicon */}
              <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      Logotipo e Isotipo
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Sin logotipo subido se muestra el emblema tipográfico PÁD.
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 shrink-0">SVG · PNG</span>
                </div>

                {/* Logo row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt="Logo del club"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <span
                        className="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-xs tracking-tight"
                        style={{ backgroundColor: safePrimaryHex, color: safeAccentHex }}
                      >
                        PÁD
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml,image/webp"
                        onChange={(e) => handleImageFileSelect(e, 'logo')}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:bg-[#c8fa48] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Subir logotipo</span>
                      </button>

                      {logoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogoUrl('');
                            setPublishStatus('draft_pending');
                          }}
                          className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-[#071220] transition cursor-pointer"
                          title="Quitar logotipo"
                          aria-label="Quitar logotipo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <input
                      type="url"
                      value={logoUrl}
                      onChange={(e) => {
                        setLogoUrl(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      placeholder="https://tuclub.com/logo.svg"
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-mono text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition"
                    />
                  </div>
                </div>

                {/* Favicon row */}
                <div className="pt-4 border-t border-slate-100 dark:border-[#1A314D] flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-xl border border-[#1A314D] flex items-center justify-center overflow-hidden shrink-0"
                    style={{ backgroundColor: safePrimaryHex, color: safeAccentHex }}
                  >
                    {faviconUrl ? (
                      <img
                        src={faviconUrl}
                        alt="Favicon"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
                    <input
                      ref={faviconInputRef}
                      type="file"
                      accept="image/png,image/svg+xml,image/x-icon,image/webp"
                      onChange={(e) => handleImageFileSelect(e, 'favicon')}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => faviconInputRef.current?.click()}
                      className="min-h-[40px] px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Favicon 64×64</span>
                    </button>
                    {faviconUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setFaviconUrl('');
                          setPublishStatus('draft_pending');
                        }}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-[#071220] transition cursor-pointer"
                        aria-label="Restablecer favicon"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <input
                      type="url"
                      value={faviconUrl}
                      onChange={(e) => {
                        setFaviconUrl(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      placeholder="URL del favicon"
                      className="flex-1 min-w-[160px] min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-mono text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Tarjeta 2: Colores, Paletas, Tipografía & Tema */}
              <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      Colores, Tipografía & Modo Visual
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">CSS / HEX</span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-[#1A314D] border-y border-slate-100 dark:border-[#1A314D]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        Color Principal
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Cabeceras, contraste oscuro y pie de página
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        className="w-8 h-8 rounded-xl border border-slate-200 dark:border-[#1A314D] cursor-pointer overflow-hidden shrink-0 shadow-2xs"
                        style={{ backgroundColor: safePrimaryHex }}
                      >
                        <input
                          type="color"
                          value={safePrimaryHex}
                          onChange={(e) => {
                            setPrimaryColor(e.target.value.toUpperCase());
                            setPublishStatus('draft_pending');
                          }}
                          className="opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={(e) => {
                          setPrimaryColor(e.target.value);
                          setPublishStatus('draft_pending');
                        }}
                        placeholder="#0B1A2D"
                        className="w-24 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-mono text-xs uppercase font-bold"
                      />
                    </div>
                  </div>

                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        Color de Acento
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Botón principal, indicadores y destacados
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        className="w-8 h-8 rounded-xl border border-slate-200 dark:border-[#1A314D] cursor-pointer overflow-hidden shrink-0 shadow-2xs"
                        style={{ backgroundColor: safeAccentHex }}
                      >
                        <input
                          type="color"
                          value={safeAccentHex}
                          onChange={(e) => {
                            setAccentColor(e.target.value.toUpperCase());
                            setPublishStatus('draft_pending');
                          }}
                          className="opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(e) => {
                          setAccentColor(e.target.value);
                          setPublishStatus('draft_pending');
                        }}
                        placeholder="#B7F229"
                        className="w-24 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-mono text-xs uppercase font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Paletas predefinidas */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                    Paletas de club predefinidas
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PREDEFINED_PALETTES.map((pal) => {
                      const isSelected =
                        primaryColor.toUpperCase() === pal.primary &&
                        accentColor.toUpperCase() === pal.accent;
                      return (
                        <button
                          key={pal.name}
                          type="button"
                          onClick={() => {
                            setPrimaryColor(pal.primary);
                            setAccentColor(pal.accent);
                            setPublishStatus('draft_pending');
                          }}
                          className={`p-3 rounded-[16px] border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                            isSelected
                              ? 'bg-[#0B1A2D]/5 dark:bg-[#B7F229]/10 border-[#0B1A2D] dark:border-[#B7F229]'
                              : 'bg-slate-50 dark:bg-[#071220] border-slate-200/80 dark:border-[#1A314D] hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex items-center -space-x-1 shrink-0">
                              <span
                                className="w-4 h-4 rounded-full border border-white dark:border-[#0E2239]"
                                style={{ backgroundColor: pal.primary }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white dark:border-[#0E2239]"
                                style={{ backgroundColor: pal.accent }}
                              />
                            </div>
                            <span className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                              {pal.name}
                            </span>
                          </div>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selector Tipografía + Modo Claro/Oscuro por defecto */}
                <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1.5">
                      <Type className="w-3.5 h-3.5" />
                      <span>Tipografía de Marca</span>
                    </label>
                    <select
                      value={fontFamily}
                      onChange={(e) => {
                        setFontFamily(e.target.value as NonNullable<TenantBranding['fontFamily']>);
                        setPublishStatus('draft_pending');
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label} — {f.sample}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1.5">
                      {isPreviewDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                      <span>Modo por Defecto Web Pública</span>
                    </label>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D]">
                      {[
                        { id: 'light', label: 'Claro' },
                        { id: 'dark', label: 'Oscuro' },
                        { id: 'system', label: 'Auto' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            const next = m.id as NonNullable<TenantBranding['publicThemeMode']>;
                            setPublicThemeMode(next);
                            applyThemePreference(next);
                            setPublishStatus('draft_pending');
                          }}
                          className={`min-h-[34px] py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                            publicThemeMode === m.id
                              ? 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                              : 'text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tarjeta 3: Textos Principales del Hero & Botones CTA */}
              <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      Cabecera Hero & Botones de Acción
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Titular Principal (H1)
                    </label>
                    <input
                      type="text"
                      value={heroTitle}
                      onChange={(e) => handleHeroFieldChange('heroTitle', e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-bold text-[#0B1A2D] dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Subtítulo
                    </label>
                    <textarea
                      rows={2}
                      value={heroSubtitle}
                      onChange={(e) => handleHeroFieldChange('heroSubtitle', e.target.value)}
                      className="w-full px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Etiqueta de Ubicación
                    </label>
                    <input
                      type="text"
                      value={badgeText}
                      onChange={(e) => handleHeroFieldChange('badgeText', e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-semibold uppercase text-[#0B1A2D] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Foto de Fondo Hero
                    </label>
                    <select
                      value={heroImageUrl}
                      onChange={(e) => handleHeroFieldChange('heroImageUrl', e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                    >
                      {PRESET_SPORTS_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.name}
                        </option>
                      ))}
                      {!PRESET_SPORTS_IMAGES.some((p) => p.url === heroImageUrl) && heroImageUrl && (
                        <option value={heroImageUrl}>Imagen personalizada</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Botón Principal (CTA 1)
                    </label>
                    <input
                      type="text"
                      value={heroPrimaryCta}
                      onChange={(e) => handleHeroFieldChange('heroPrimaryCta', e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-bold text-[#0B1A2D] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Botón Secundario (CTA 2)
                    </label>
                    <input
                      type="text"
                      value={heroSecondaryCta}
                      onChange={(e) => handleHeroFieldChange('heroSecondaryCta', e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-semibold text-[#0B1A2D] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Tarjeta 4: Tarifas Rápidas de Pistas */}
              <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      Tarifas Públicas de Pistas (€/hora)
                    </h2>
                  </div>
                  <span className="text-[11px] tabular-nums font-semibold text-slate-400">
                    {sanMateoCourts.length} pistas
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {sanMateoCourts.map((court) => (
                    <div
                      key={court.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                          {court.name}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {court.courtType === 'indoor' ? 'Cubierta' : 'Exterior'} · {formatEuro(court.hourlyRate)}/h
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          value={draftRates[court.id] ?? court.hourlyRate.toFixed(2)}
                          onChange={(e) => {
                            setDraftRates((prev) => ({ ...prev, [court.id]: e.target.value }));
                            setPublishStatus('draft_pending');
                          }}
                          className="w-16 min-h-[38px] px-2 py-1 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-right tabular-nums font-bold text-[#0B1A2D] dark:text-white"
                        />
                        <span className="text-[10px] text-slate-400">€</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tarjeta 5: Pie de Página, Socio/Normas & SEO */}
              <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3.5 text-xs">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Pie de Página, Normas de Socio & SEO
                  </h2>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Descripción en Pie de Página (Footer)
                  </label>
                  <textarea
                    rows={2}
                    value={footerDescription}
                    onChange={(e) => {
                      setFooterDescription(e.target.value);
                      setPublishStatus('draft_pending');
                    }}
                    className="w-full px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Nota de Cuotas / Abono Socio
                    </label>
                    <textarea
                      rows={2}
                      value={memberFeeNote}
                      onChange={(e) => {
                        setMemberFeeNote(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      className="w-full px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Nota de Normas y Acceso
                    </label>
                    <textarea
                      rows={2}
                      value={memberRulesNote}
                      onChange={(e) => {
                        setMemberRulesNote(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      className="w-full px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-[#1A314D] space-y-2.5">
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Meta Título SEO
                    </label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => {
                        setSeoTitle(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Meta Descripción SEO
                    </label>
                    <textarea
                      rows={2}
                      value={seoDescription}
                      onChange={(e) => {
                        setSeoDescription(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      className="w-full px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Imagen Social OpenGraph (OG URL)
                    </label>
                    <input
                      type="url"
                      value={ogImageUrl}
                      onChange={(e) => {
                        setOgImageUrl(e.target.value);
                        setPublishStatus('draft_pending');
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-mono text-[11px] text-[#0B1A2D] dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PÁGINAS */}
          {activeTab === 'pages' && (
            <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] space-y-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>Páginas de la Web Pública</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Reordena, oculta o edita textos e imágenes de cada sección.
                  </p>
                </div>
                <span className="text-xs tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/20 dark:bg-[#B7F229]/15 px-2.5 py-1 rounded-full border border-[#B7F229]/40 shrink-0">
                  {pagesList.filter((p) => p.isVisible).length} / {pagesList.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {pagesList.map((page, idx) => (
                  <div
                    key={page.id}
                    className={`p-4 rounded-[20px] border transition space-y-3 ${
                      page.isVisible
                        ? 'bg-slate-50/80 dark:bg-[#071220] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white'
                        : 'bg-slate-100/40 dark:bg-[#071220]/40 border-slate-200/50 dark:border-[#1A314D]/50 text-slate-400 opacity-75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-slate-700 dark:text-slate-300 tabular-nums text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#0B1A2D] dark:text-white truncate">
                              {page.name}
                            </span>
                            <span className="text-[10px] text-slate-400">/{page.id}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {page.title}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => movePage(idx, 'up')}
                          disabled={idx === 0}
                          className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] disabled:opacity-25 cursor-pointer transition"
                          title="Subir página"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePage(idx, 'down')}
                          disabled={idx === pagesList.length - 1}
                          className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] disabled:opacity-25 cursor-pointer transition"
                          title="Bajar página"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePageVisibility(page.id)}
                          className={`ml-1 min-h-[30px] px-3 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer ${
                            page.isVisible
                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/50'
                              : 'bg-slate-200 dark:bg-[#1A314D] text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {page.isVisible ? 'Visible' : 'Oculta'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-[#1A314D] text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        {page.heroImage && (
                          <img
                            src={page.heroImage}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-10 h-7 rounded-lg object-cover border border-slate-200 dark:border-[#1A314D] shrink-0"
                          />
                        )}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                          CTA: "{page.ctaText}"
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewPageId(page.id)}
                          className={`min-h-[36px] px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                            previewPageId === page.id
                              ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                              : 'text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45]'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Vista previa</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingPageId(page.id)}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs active:scale-95"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                          <span>Editar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: BLOQUES DE INICIO */}
          {activeTab === 'blocks' && (
            <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] space-y-4 shadow-2xs">
              <div>
                <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>Bloques Modulares de Portada ({pageBlocks.length})</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Reordena, oculta o personaliza el título, subtítulo y botón de cada bloque en /club/{currentTenant.slug}.
                </p>
              </div>

              <div className="space-y-2.5">
                {pageBlocks.map((block, idx) => {
                  const isExpanded = expandedBlockId === block.id;
                  return (
                    <div
                      key={block.id}
                      className={`p-3.5 rounded-[20px] border transition space-y-2.5 ${
                        block.isVisible
                          ? 'bg-slate-50/80 dark:bg-[#071220] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white'
                          : 'bg-slate-100/50 dark:bg-[#071220]/40 border-slate-200/50 dark:border-[#1A314D]/40 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-400 tabular-nums text-xs flex items-center justify-center font-bold shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{block.title}</div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {block.type}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExpandedBlockId(isExpanded ? null : block.id)}
                            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] transition cursor-pointer"
                            title="Editar textos del bloque"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, 'up')}
                            disabled={idx === 0}
                            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] disabled:opacity-30 transition cursor-pointer"
                            title="Subir bloque"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, 'down')}
                            disabled={idx === pageBlocks.length - 1}
                            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] disabled:opacity-30 transition cursor-pointer"
                            title="Bajar bloque"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBlockVisibility(block.id)}
                            className={`ml-1 min-h-[30px] px-3 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer ${
                              block.isVisible
                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/50'
                                : 'bg-slate-200 dark:bg-[#1A314D] text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {block.isVisible ? 'Visible' : 'Oculto'}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-2.5 border-t border-slate-200/70 dark:border-[#1A314D] space-y-2 text-xs">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">
                              Título de sección
                            </label>
                            <input
                              type="text"
                              value={block.title}
                              onChange={(e) => updateBlockCopy(block.id, 'title', e.target.value)}
                              className="w-full min-h-[40px] px-3 py-1.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">
                              Subtítulo
                            </label>
                            <input
                              type="text"
                              value={block.subtitle || ''}
                              onChange={(e) => updateBlockCopy(block.id, 'subtitle', e.target.value)}
                              className="w-full min-h-[40px] px-3 py-1.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D]"
                            />
                          </div>
                          {block.ctaText !== undefined && (
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                                Texto botón / enlace
                              </label>
                              <input
                                type="text"
                                value={block.ctaText || ''}
                                onChange={(e) => updateBlockCopy(block.id, 'ctaText', e.target.value)}
                                className="w-full min-h-[40px] px-3 py-1.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D]"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Columna Derecha: Vista Previa Dinámica */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>
                Vista Previa: <strong className="text-[#0B1A2D] dark:text-[#B7F229]">{previewPage?.name}</strong>
              </span>
            </span>
            <span className="tabular-nums text-[11px]">
              {previewDevice === 'desktop' ? '1440 px' : '390 px'}
            </span>
          </div>

          <AdminHorizontalScroll fadeSurface="page" activeKey={previewPageId} trackClassName="flex items-center gap-1.5 pb-1 text-xs">
            {pagesList.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={previewPageId === p.id}
                onClick={() => setPreviewPageId(p.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  previewPageId === p.id
                    ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                    : 'bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                {p.name}
              </button>
            ))}
          </AdminHorizontalScroll>

          {/* Simulador de Navegador */}
          <div
            style={{ fontFamily: previewFonts.body }}
            className={`mx-auto rounded-3xl border overflow-hidden shadow-xl transition-all duration-300 ${
              isPreviewDark
                ? 'bg-[#071220] border-[#1A314D] text-white'
                : 'bg-[#F5F7F8] border-slate-200 text-[#0B1A2D]'
            } ${previewDevice === 'mobile' ? 'max-w-[340px] h-[590px]' : 'w-full h-[560px]'} flex flex-col`}
          >
            {/* Barra navegador */}
            <div className="p-3 bg-[#0B1A2D] border-b border-[#1A314D] flex items-center gap-2.5 shrink-0">
              <div className="flex gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: safeAccentHex }} />
              </div>
              <div className="flex-1 flex items-center justify-center gap-2 font-mono text-[10px] text-slate-300 bg-[#071220] py-1 rounded-lg px-2.5 truncate border border-[#1A314D]">
                {faviconUrl && (
                  <img
                    src={faviconUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-3.5 h-3.5 rounded-xs object-contain shrink-0"
                  />
                )}
                <span className="truncate">
                  {currentTenant.domains[0]?.hostname || `${currentTenant.slug}.setmio.com`}/
                  {previewPage.id === 'home' ? '' : previewPage.id}
                </span>
              </div>
            </div>

            {/* Cabecera pública simulada con marca blanca PÁD */}
            <div
              className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0"
              style={{ backgroundColor: safePrimaryHex, color: primaryInk }}
            >
              <div className="flex items-center gap-2 min-w-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={currentTenant.name}
                    referrerPolicy="no-referrer"
                    className="h-6 w-auto max-w-[110px] object-contain shrink-0"
                  />
                ) : (
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="px-2 py-0.5 rounded-md font-extrabold text-[10px] tracking-tight shrink-0"
                      style={{ backgroundColor: safeAccentHex, color: accentInk }}
                    >
                      PÁD
                    </span>
                    <span className="text-xs font-extrabold tracking-tight truncate">
                      {currentTenant.name}
                    </span>
                  </div>
                )}
              </div>
              <span
                className="px-3 py-1 rounded-full text-[10px] font-extrabold shrink-0"
                style={{ backgroundColor: safeAccentHex, color: accentInk }}
              >
                Reservar
              </span>
            </div>

            {/* Contenido del canvas */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              <div className="relative rounded-2xl overflow-hidden border border-[#1A314D]/40 shadow-lg min-h-[210px] flex flex-col justify-end p-5">
                {(previewPage.id === 'home' ? heroImageUrl : previewPage.heroImage) && (
                  <img
                    src={previewPage.id === 'home' ? heroImageUrl : previewPage.heroImage}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(11,26,45,0.4) 0%, rgba(11,26,45,0.92) 100%)`,
                  }}
                />

                <div className="relative z-10 space-y-2">
                  <div
                    className="text-[10px] font-extrabold uppercase tracking-wider inline-block px-2.5 py-0.5 rounded-full"
                    style={{
                      color: safeAccentHex,
                      backgroundColor: 'rgba(11,26,45,0.75)',
                    }}
                  >
                    {previewPage.id === 'home' ? badgeText : previewPage.badge}
                  </div>

                  <h3
                    style={{ fontFamily: previewFonts.heading }}
                    className="text-lg font-extrabold text-white leading-tight"
                  >
                    {previewPage.id === 'home' ? heroTitle : previewPage.title}
                  </h3>

                  <p className="text-[11px] text-slate-200 line-clamp-2">
                    {previewPage.id === 'home' ? heroSubtitle : previewPage.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span
                      className="px-3.5 py-1.5 rounded-full font-bold text-[11px] shadow"
                      style={{ backgroundColor: safeAccentHex, color: accentInk }}
                    >
                      {previewPage.id === 'home' ? heroPrimaryCta : previewPage.ctaText}
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-white/40 text-white font-semibold text-[10px]">
                      {previewPage.id === 'home' ? heroSecondaryCta : previewPage.secondaryText}
                    </span>
                  </div>
                </div>
              </div>

              {previewPage.id === 'home' && (
                <div className="space-y-2">
                  {pageBlocks
                    .filter((b) => b.isVisible && b.type !== 'hero')
                    .map((b) => (
                      <div
                        key={b.id}
                        className={`p-3 rounded-xl border space-y-0.5 ${
                          isPreviewDark
                            ? 'bg-[#0E2239] border-[#1A314D] text-white'
                            : 'bg-white border-slate-200 text-[#0B1A2D]'
                        }`}
                      >
                        <div className="font-bold text-[11px] flex items-center justify-between gap-2">
                          <span className="truncate">{b.title}</span>
                          <span
                            className="text-[9px] font-bold shrink-0"
                            style={{ color: isPreviewDark ? safeAccentHex : safePrimaryHex }}
                          >
                            activo
                          </span>
                        </div>
                        {b.subtitle && (
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {b.subtitle}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {/* Footer snippet inside preview */}
              <div
                className="p-3.5 rounded-xl text-[10px] space-y-1"
                style={{ backgroundColor: safePrimaryHex, color: primaryInk }}
              >
                <div className="font-bold">{currentTenant.name}</div>
                <div className="opacity-80 line-clamp-2">{footerDescription}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pie unificado: Dominio gratis editable, disponibilidad, personalizado, DNS, SSL, redirecciones, copiar y abrir */}
      <section
        id="web-domain-footer"
        ref={domainFooterRef}
        className="space-y-4 pt-2"
      >
        <div className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 sm:p-6 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#1A314D] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0B1A2D] dark:bg-[#B7F229] text-[#B7F229] dark:text-[#0B1A2D] flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                  Dominio, DNS, SSL y redirecciones
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Gestiona el subdominio incluido, tu dominio propio, certificados SSL y reglas de redirección.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyValue(activePublicUrl, 'active-public')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1.5 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer whitespace-nowrap"
              >
                {copiedUrlKey === 'active-public' ? (
                  <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedUrlKey === 'active-public' ? 'Copiado' : 'Copiar'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('public')}
                className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-95 transition cursor-pointer whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. Dominio gratis editable + comprobación de disponibilidad */}
            <div className="p-4 rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                  Dominio gratuito Setmio
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]">
                  Incluido · SSL
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden focus-within:ring-2 focus-within:ring-[#0B1A2D]/20 dark:focus-within:ring-[#B7F229]/40">
                  <input
                    type="text"
                    value={freeSlug}
                    onChange={(e) => {
                      setFreeSlug(e.target.value.toLowerCase());
                      setSlugCheckState('idle');
                    }}
                    placeholder="sanmateo"
                    className="flex-1 min-h-[42px] px-3 py-2 bg-transparent text-xs font-mono font-bold text-[#0B1A2D] dark:text-white focus:outline-none"
                  />
                  <span className="px-3 text-xs font-mono font-semibold text-[#64748B] dark:text-slate-400 border-l border-[#E5E7EB] dark:border-[#1A314D] bg-slate-50 dark:bg-[#071220] self-stretch flex items-center">
                    .setmio.es
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCheckSlugAvailability()}
                  className="min-h-[42px] px-3.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer whitespace-nowrap"
                >
                  Comprobar disponibilidad
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  {slugCheckState === 'available' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Disponible: {freeSlug}.setmio.es</span>
                    </span>
                  )}
                  {slugCheckState === 'taken' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                      No disponible
                    </span>
                  )}
                  {slugCheckState === 'invalid' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                      Mínimo 3 caracteres alfanuméricos
                    </span>
                  )}
                  {slugCheckState === 'idle' && (
                    <span className="text-[11px] font-mono text-[#64748B] dark:text-slate-400">
                      https://{freeSubdomainHost}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyValue(`https://${freeSubdomainHost}`, 'free-sub')}
                    className="min-h-[34px] px-3 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedUrlKey === 'free-sub' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveFreeSubdomain}
                    className="min-h-[34px] px-3.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-[11px] font-bold cursor-pointer"
                  >
                    Guardar dirección
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Dominio personalizado + SSL */}
            <div className="p-4 rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                  Dominio personalizado y SSL
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B] dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>TLS 1.3 automático</span>
                </span>
              </div>

              <form onSubmit={handleAddCustomDomainInline} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customDomainInput}
                  onChange={(e) => setCustomDomainInput(e.target.value)}
                  placeholder="padelsanmateo.es"
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] font-mono text-xs text-[#0B1A2D] dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Vincular dominio</span>
                </button>
              </form>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
                {currentTenant.domains.map((dom) => {
                  const isVerified = dom.status === 'active';
                  const isVerifying = verifyingDomainId === dom.id;
                  return (
                    <div key={dom.id} className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-mono font-bold text-[#0B1A2D] dark:text-white truncate">
                          {dom.hostname}
                        </span>
                        {dom.isPrimary && (
                          <span className="px-2 py-0.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[10px] font-bold">
                            Principal
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isVerified
                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'bg-slate-100 dark:bg-[#071220] text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isVerified ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>{isVerified ? 'SSL activo' : 'DNS pendiente'}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {!isVerified && (
                          <button
                            type="button"
                            onClick={() => handleVerifyDomain(dom.id)}
                            disabled={isVerifying}
                            className="min-h-[32px] px-2.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className={`w-3 h-3 ${isVerifying ? 'animate-spin' : ''}`} />
                            <span>Verificar</span>
                          </button>
                        )}
                        {!dom.isPrimary && isVerified && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryDomain(dom.id)}
                            className="min-h-[32px] px-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            title="Definir como principal"
                          >
                            <Star className="w-3 h-3" />
                            <span>Principal</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyValue(`https://${dom.hostname}`, dom.id)}
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                          title="Copiar URL"
                        >
                          {copiedUrlKey === dom.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentView('public')}
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] cursor-pointer"
                          title="Abrir web"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        {dom.isCustom && !dom.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomDomain(dom)}
                            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Eliminar dominio"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Tabla DNS + Redirecciones */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                    Registros DNS ({selectedDnsDomain?.hostname})
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Propagación automática y verificación SSL Let's Encrypt
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229]">
                  {selectedDnsDomain?.status === 'active' ? 'SSL Activo' : 'Pendiente'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] uppercase tracking-wider text-[#64748B] border-b border-[#E5E7EB] dark:border-[#1A314D]">
                    <tr>
                      <th className="py-2.5 px-4">Tipo</th>
                      <th className="py-2.5 px-3">Host</th>
                      <th className="py-2.5 px-3">Destino</th>
                      <th className="py-2.5 px-4 text-right">Copiar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-mono text-[11px] bg-white dark:bg-[#0E2239]">
                    <tr>
                      <td className="py-2.5 px-4 font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {selectedDnsDomain?.dnsExpected?.type || 'CNAME'}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">{selectedDnsDomain?.dnsExpected?.name || '@'}</td>
                      <td className="py-2.5 px-3 truncate max-w-[170px]">
                        {selectedDnsDomain?.dnsExpected?.value || 'cname.vercel-dns.com'}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyValue(
                              selectedDnsDomain?.dnsExpected?.value || 'cname.vercel-dns.com',
                              'dns-root'
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-sans font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedUrlKey === 'dns-root' ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-bold text-[#0B1A2D] dark:text-[#B7F229]">CNAME</td>
                      <td className="py-2.5 px-3 font-semibold">www</td>
                      <td className="py-2.5 px-3">cname.vercel-dns.com</td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleCopyValue('cname.vercel-dns.com', 'dns-www')}
                          className="inline-flex items-center gap-1 text-[11px] font-sans font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedUrlKey === 'dns-www' ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Redirecciones */}
            <div className="p-4 rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-white">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>Redirecciones URL</span>
                </div>
                <span className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">
                  {redirects.filter((r) => r.active).length} activas
                </span>
              </div>

              <form onSubmit={handleAddRedirect} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newRedirectFrom}
                  onChange={(e) => setNewRedirectFrom(e.target.value)}
                  placeholder="/origen"
                  className="sm:col-span-4 min-h-[38px] px-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] font-mono text-xs"
                />
                <input
                  type="text"
                  value={newRedirectTo}
                  onChange={(e) => setNewRedirectTo(e.target.value)}
                  placeholder="/destino"
                  className="sm:col-span-4 min-h-[38px] px-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] font-mono text-xs"
                />
                <select
                  value={newRedirectCode}
                  onChange={(e) => setNewRedirectCode(e.target.value as '301' | '302')}
                  className="sm:col-span-2 min-h-[38px] px-2 rounded-[14px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold"
                >
                  <option value="301">301</option>
                  <option value="302">302</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-[38px] rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer"
                >
                  Añadir
                </button>
              </form>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
                {redirects.map((rule) => (
                  <div key={rule.id} className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0 font-mono text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[10px] font-bold">
                        {rule.code}
                      </span>
                      <span className="truncate font-semibold text-[#0B1A2D] dark:text-white">{rule.from}</span>
                      <span className="text-[#64748B]">→</span>
                      <span className="truncate text-[#64748B] dark:text-slate-300">{rule.to}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setRedirects((prev) =>
                            prev.map((r) => (r.id === rule.id ? { ...r, active: !r.active } : r))
                          )
                        }
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                          rule.active
                            ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'bg-slate-100 dark:bg-[#071220] text-slate-500'
                        }`}
                      >
                        {rule.active ? 'Activa' : 'Pausada'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRedirects((prev) => prev.filter((r) => r.id !== rule.id))}
                        className="w-7 h-7 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Eliminar redirección"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Accesos directos Copiar / Abrir */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {[
              { id: 'ep-web', label: 'Web Pública', url: activePublicUrl, onOpen: () => setCurrentView('public') },
              { id: 'ep-app', label: 'App Jugador', url: `${activePublicUrl}/app`, onOpen: () => setCurrentView('player') },
              {
                id: 'ep-admin',
                label: 'Gestión Privada',
                url: `${activePublicUrl}/gestion`,
                onOpen: () => triggerDemoToast('Panel activo', 'Estás en la consola de gestión del club.', 'info'),
              },
            ].map((ep) => (
              <div
                key={ep.id}
                className="p-3.5 rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">{ep.label}</div>
                  <div className="text-[11px] font-mono text-[#64748B] dark:text-slate-400 truncate">{ep.url}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyValue(ep.url, ep.id)}
                    className="min-h-[34px] px-2.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedUrlKey === ep.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedUrlKey === ep.id ? 'Copiado' : 'Copiar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={ep.onOpen}
                    className="min-h-[34px] px-2.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Abrir</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sheet edición página */}
      <AdminTaskSheet
        isOpen={Boolean(editingPage)}
        onClose={() => setEditingPageId(null)}
        title={editingPage ? `Editar Página: ${editingPage.name}` : 'Editar página'}
        subtitle={editingPage ? `Ruta: /${editingPage.id}` : undefined}
        maxWidthClass="sm:max-w-xl"
        footer={
          editingPage ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreviewPageId(editingPage.id);
                  setEditingPageId(null);
                }}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Previsualizar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingPageId(null);
                  triggerDemoToast('Sección actualizada', `Cambios aplicados a "${editingPage.name}".`, 'success');
                }}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs shadow-2xs transition cursor-pointer"
              >
                Listo
              </button>
            </div>
          ) : undefined
        }
      >
        {editingPage && (
          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Título Principal *
              </label>
              <input
                type="text"
                required
                value={editingPage.title}
                onChange={(e) => handleUpdatePageField(editingPage.id, 'title', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subtítulo Descriptivo
              </label>
              <textarea
                rows={2}
                value={editingPage.subtitle}
                onChange={(e) => handleUpdatePageField(editingPage.id, 'subtitle', e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Etiqueta Superior
                </label>
                <input
                  type="text"
                  value={editingPage.badge}
                  onChange={(e) => handleUpdatePageField(editingPage.id, 'badge', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white font-semibold text-xs uppercase"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Texto del Botón (CTA)
                </label>
                <input
                  type="text"
                  value={editingPage.ctaText}
                  onChange={(e) => handleUpdatePageField(editingPage.id, 'ctaText', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white text-xs font-bold"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <label className="block font-bold text-slate-700 dark:text-slate-300">
                Imagen de Cabecera
              </label>
              <div className="flex items-center gap-3">
                {editingPage.heroImage && (
                  <img
                    src={editingPage.heroImage}
                    alt="Vista previa"
                    referrerPolicy="no-referrer"
                    className="w-24 h-16 rounded-xl object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                  />
                )}
                <input
                  type="url"
                  value={editingPage.heroImage}
                  onChange={(e) => handleUpdatePageField(editingPage.id, 'heroImage', e.target.value)}
                  className="flex-1 min-h-[44px] px-3 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white font-mono text-[11px]"
                />
              </div>

              <div className="space-y-1.5 pt-2">
                <span className="text-[11px] font-bold text-[#64748B] block">
                  Fotografías del Club:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESET_SPORTS_IMAGES.map((img) => (
                    <button
                      key={img.name}
                      type="button"
                      onClick={() => handleUpdatePageField(editingPage.id, 'heroImage', img.url)}
                      className={`p-1.5 rounded-[16px] border text-left flex items-center gap-2 transition cursor-pointer ${
                        editingPage.heroImage === img.url
                          ? 'bg-[#0B1A2D]/5 dark:bg-[#B7F229]/10 border-[#0B1A2D] dark:border-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <span className="text-[10px] font-bold truncate">{img.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminTaskSheet>
    </div>
  );
};

export default AdminWebEditor;
