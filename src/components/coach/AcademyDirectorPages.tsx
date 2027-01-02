import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  MapPin,
  Palette,
  Phone,
  Plus,
  Receipt,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_INPUT_CLASS,
} from '../admin/AdminUI';
import { ThemeModeSegmented } from '../common/ThemeModeSegmented';
import {
  ACADEMY_ELITE_COURTS,
  ACADEMY_ELITE_MONITORS,
  ACADEMY_ELITE_VENUES,
  academyCourtFeePayerLabel,
  academyCourtStatusLabel,
  academyVenueTypeLabel,
  computeAcademyGroupCourtCost,
  computeAcademyVenueStats,
  defaultCourtStatusForVenueType,
  formatAcademyDaysLabel,
  formatAcademyDoubleCancellationPolicy,
  formatAcademyHoursLabel,
  formatAcademyVenueCostSummary,
  resolveAcademyCourtStatus,
  resolveAcademyVenueForEntity,
  type AcademyCourtFeePayer,
  type AcademyGroup,
  type AcademyGroupCategory,
  type AcademyVenue,
  type AcademyVenueType,
} from '../../data/academyEliteData';
import { getRelativeMonthMeta, getTodayIso } from '../../lib/format';
import type { Tenant } from '../../types/database';
import {
  formatCoachLevel,
  formatEur,
  slugifyStudentKey,
  type ClubCoachRoute,
  type ClubCoachStudent,
} from './clubCoachData';
import {
  capitalizeLabel,
  checkMonitorScheduleOverlap,
  checkStudentsLevelCompatibility,
  computeMonthlyFeeTotals,
  findConflictFreeGroupDefaults,
  normalizeFeeRecord,
  type AcademyDirectorSettings,
  type AcademyFeeRecord,
  type AcademyFeeStatus,
  type AcademyWaitlistEntry,
} from './academyDirectorModel';

const ALL_WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const CATEGORY_LABELS: Record<AcademyGroupCategory, string> = {
  menores: 'Menores',
  adultos: 'Adultos',
  competicion: 'Competición',
};

function formatCompactFee(amount: number): string {
  return Number.isInteger(amount) ? `${amount} €` : formatEur(amount);
}

/* ============================================================================
   1. MÁS (/director/mas)
   ============================================================================ */

interface AcademyDirectorMorePageProps {
  tenant: Tenant;
  directorName: string;
  directorEmail: string;
  groupsCount: number;
  monitorsCount: number;
  venuesCount: number;
  venues?: AcademyVenue[];
  overdueCount: number;
  pendingAmount: number;
  waitlistCount: number;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onOpenPublicWeb: () => void;
}

export const AcademyDirectorMorePage: React.FC<AcademyDirectorMorePageProps> = ({
  tenant,
  directorName,
  directorEmail,
  groupsCount,
  monitorsCount,
  venuesCount,
  venues,
  overdueCount,
  pendingAmount,
  waitlistCount,
  onOpenRoute,
  onOpenPublicWeb,
}) => {
  const venueTypeBreakdown = useMemo(() => {
    if (!venues || venues.length === 0) return '';
    const linked = venues.filter((v) => v.type === 'setmio_club').length;
    const ext = venues.filter((v) => v.type === 'external_manual').length;
    const own = venues.filter((v) => v.type === 'own_court').length;
    const parts: string[] = [];
    if (linked > 0) parts.push(`${linked} club Setmio`);
    if (ext > 0) parts.push(`${ext} externa${ext === 1 ? '' : 's'}`);
    if (own > 0) parts.push(`${own} propia${own === 1 ? '' : 's'}`);
    return parts.join(' · ');
  }, [venues]);

  const sections: Array<{
    id: string;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    badgeTone?: 'accent' | 'warning' | 'neutral';
    onClick: () => void;
  }> = [
    {
      id: 'web_editor',
      title: 'Web de la academia',
      desc: 'Edita los textos públicos de tu web marca blanca. Grupos y precios se publican desde el panel.',
      icon: Globe,
      badge: 'Marca blanca',
      badgeTone: 'accent',
      onClick: () => onOpenRoute({ view: 'web_editor' }),
    },
    {
      id: 'fees',
      title: 'Cuotas y facturación',
      desc: 'Cobrado, pendiente e impagado por mes con recordatorios directos.',
      icon: Receipt,
      badge:
        overdueCount > 0
          ? `${overdueCount} impagada${overdueCount === 1 ? '' : 's'}`
          : pendingAmount > 0
            ? `${formatCompactFee(pendingAmount)} pend.`
            : 'Al día',
      badgeTone: overdueCount > 0 ? 'warning' : 'neutral',
      onClick: () => onOpenRoute({ view: 'fees' }),
    },
    {
      id: 'venues',
      title: 'Sedes',
      desc: venueTypeBreakdown
        ? `${venueTypeBreakdown} · costes de pista y quién los paga.`
        : 'Club Setmio vinculado, sedes externas manuales y pistas propias.',
      icon: Building2,
      badge: `${venuesCount} sede${venuesCount === 1 ? '' : 's'}`,
      badgeTone: 'neutral',
      onClick: () => onOpenRoute({ view: 'venues' }),
    },
    {
      id: 'monitors',
      title: 'Monitores',
      desc: 'Equipo técnico, especialidades, horarios y nóminas.',
      icon: UserCheck,
      badge: `${monitorsCount} monitores`,
      badgeTone: 'neutral',
      onClick: () => onOpenRoute({ view: 'monitors' }),
    },
    {
      id: 'payrolls',
      title: 'Nóminas',
      desc: 'Liquidaciones mensuales del equipo técnico.',
      icon: Banknote,
      onClick: () => onOpenRoute({ view: 'payrolls' }),
    },
    {
      id: 'availability',
      title: 'Horarios',
      desc: 'Disponibilidad semanal por monitor.',
      icon: Clock,
      onClick: () => onOpenRoute({ view: 'availability' }),
    },
    {
      id: 'settings',
      title: 'Ajustes y apariencia',
      desc: 'Tema claro u oscuro, recuperaciones y reglas de admisión.',
      icon: Settings,
      onClick: () => onOpenRoute({ view: 'settings' }),
    },
    {
      id: 'profile',
      title: 'Mi perfil',
      desc: `${directorName} · ${directorEmail}`,
      icon: ShieldCheck,
      onClick: () => onOpenRoute({ view: 'profile' }),
    },
  ];

  return (
    <section
      data-director-page="more"
      className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1">
        <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
          {tenant.shortName} · Dirección de escuela
        </p>
        <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Más opciones
        </h1>
      </header>

      {/* Quick summary strip */}
      <div className="rounded-[22px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-semibold text-[#B7F229] uppercase tracking-wider">
            Web pública marca blanca
          </div>
          <div className="text-base font-extrabold break-words">
            {tenant.shortName}
          </div>
          <div className="text-xs text-slate-300 break-words">
            {groupsCount} grupos activos · {waitlistCount} en lista de espera · {monitorsCount} monitores
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'web_editor' })}
            className="min-h-[42px] px-4 rounded-full bg-[#B7F229] text-[#0B1A2D] text-xs font-extrabold hover:opacity-90 transition cursor-pointer whitespace-nowrap"
          >
            Editar web
          </button>
          <button
            type="button"
            onClick={onOpenPublicWeb}
            className="min-h-[42px] px-4 rounded-full bg-white/12 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span>Abrir web</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Menu cards */}
      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        {sections.map((item) => {
          const Icon = item.icon;
          const badgeClass =
            item.badgeTone === 'accent'
              ? 'bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]'
              : item.badgeTone === 'warning'
                ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300';
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${badgeClass}`}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 leading-snug break-words">
                    {item.desc}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

/* ============================================================================
   2. EDITOR WEB DE LA ACADEMIA (/director/web)
   ============================================================================ */

interface AcademyDirectorWebEditorPageProps {
  tenant: Tenant;
  groups: AcademyGroup[];
  venues?: AcademyVenue[];
  monitorsCount: number;
  onSaveTenant: (updates: Partial<Tenant>) => void;
  onOpenPublicWeb: () => void;
  onCopyWebLink: () => void;
  onEditGroup: (groupId: string) => void;
  onBack: () => void;
}

export const AcademyDirectorWebEditorPage: React.FC<AcademyDirectorWebEditorPageProps> = ({
  tenant,
  groups,
  venues = ACADEMY_ELITE_VENUES,
  monitorsCount,
  onSaveTenant,
  onOpenPublicWeb,
  onCopyWebLink,
  onEditGroup,
  onBack,
}) => {
  const [shortName, setShortName] = useState(tenant.shortName || 'Academia Pádel Élite');
  const [heroTitle, setHeroTitle] = useState(
    tenant.branding.heroTitle ||
      'Formación técnica y grupos por niveles para todas las edades'
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    tenant.branding.heroSubtitle ||
      'Escuela estructurada desde iniciación infantil hasta tecnificación de competición, con monitores titulados y ratios reducidos.'
  );
  const [city, setCity] = useState(tenant.city || 'Narón');
  const [address, setAddress] = useState(tenant.address || '');
  const [contactEmail, setContactEmail] = useState(tenant.contactEmail || '');
  const [contactPhone, setContactPhone] = useState(tenant.contactPhone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(tenant.whatsappNumber || '');
  const [whatsappGreeting, setWhatsappGreeting] = useState(
    tenant.settings.whatsappGreetingMessage || ''
  );

  const liveMetrics = useMemo(() => {
    const totalEnrolled = groups.reduce((acc, g) => acc + g.students.length, 0);
    const totalCapacity = groups.reduce((acc, g) => acc + g.maxStudents, 0);
    return {
      totalEnrolled,
      groupsCount: groups.length,
      openSpots: Math.max(0, totalCapacity - totalEnrolled),
      monitorsCount,
    };
  }, [groups, monitorsCount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveTenant({
      shortName: shortName.trim() || tenant.shortName,
      city: city.trim() || tenant.city,
      address: address.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      whatsappNumber: whatsappNumber.trim(),
      branding: {
        ...tenant.branding,
        heroTitle: heroTitle.trim(),
        heroSubtitle: heroSubtitle.trim(),
      },
      settings: {
        ...tenant.settings,
        whatsappGreetingMessage: whatsappGreeting.trim(),
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-3">
        <div className="space-y-1">
          <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
            Marca blanca · {tenant.slug}
          </p>
          <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Editor de web de la academia
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-slate-400 leading-relaxed">
            Los textos que guardes se reflejan en tu web pública. Los grupos, horarios, plazas y precios salen directamente de este panel.
          </p>
        </div>

        {/* Non-overlapping mobile action buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenPublicWeb}
            className="min-h-[44px] px-4 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-extrabold inline-flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Abrir web de la academia</span>
          </button>
          <button
            type="button"
            onClick={onCopyWebLink}
            className="min-h-[44px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>Copiar enlace</span>
          </button>
        </div>
      </header>

      {/* Public hero text editor */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Portada y textos principales
        </h2>
        <div className="space-y-3.5">
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nombre visible de la academia
            </span>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Titular principal (Hero)
            </span>
            <textarea
              rows={2}
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} resize-y leading-relaxed min-h-[76px]`}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Descripción de la escuela
            </span>
            <textarea
              rows={3}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} resize-y leading-relaxed min-h-[96px]`}
            />
          </label>
        </div>
      </section>

      {/* Contact & location */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Contacto y ubicación
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">Ciudad</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Teléfono de contacto
            </span>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Dirección pública (sede principal)
            </span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Correo de inscripciones
            </span>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              WhatsApp directo
            </span>
            <input
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Mensaje inicial de WhatsApp
            </span>
            <textarea
              rows={2}
              value={whatsappGreeting}
              onChange={(e) => setWhatsappGreeting(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} resize-y leading-relaxed min-h-[76px]`}
            />
          </label>
        </div>
      </section>

      {/* Live mirror of groups & prices published (single source of truth) */}
      <section className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
        <div className="p-5 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
              Datos publicados automáticamente desde el panel
            </h2>
            <span className="text-[11px] font-bold text-[#3F6212] dark:text-[#B7F229] bg-[#ECFCCB] dark:bg-[#B7F229]/15 px-2.5 py-0.5 rounded-full">
              En vivo
            </span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            No se duplican cifras: para cambiar plazas, horarios o tarifas mensuales, edita el grupo directamente.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#071220] p-3 text-center">
              <div className="text-lg font-black tabular-nums">{liveMetrics.totalEnrolled}</div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">Alumnos</div>
            </div>
            <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#071220] p-3 text-center">
              <div className="text-lg font-black tabular-nums">{liveMetrics.groupsCount}</div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">Grupos</div>
            </div>
            <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#071220] p-3 text-center">
              <div className="text-lg font-black tabular-nums">{liveMetrics.openSpots}</div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">Plazas libres</div>
            </div>
            <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#071220] p-3 text-center">
              <div className="text-lg font-black tabular-nums">{liveMetrics.monitorsCount}</div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">Monitores</div>
            </div>
          </div>
        </div>
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          {groups.map((g) => {
            const venue = resolveAcademyVenueForEntity(g, venues);
            const courtStatus = resolveAcademyCourtStatus(g, venue);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onEditGroup(g.id)}
                className="w-full px-5 py-3.5 flex items-start justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {g.name}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {g.levelRange} · {g.students.length}/{g.maxStudents} plazas
                  </div>
                  {venue && (
                    <div className="text-xs text-[#475569] dark:text-slate-300 break-words">
                      {venue.name} · {academyCourtStatusLabel(courtStatus)}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 pt-0.5">
                  <span className="text-xs font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                    {g.monthlyFee} €/mes
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky bottom master form bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:static bg-white/95 dark:bg-[#0E2239]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] md:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Volver
          </button>
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} flex-1 min-h-[46px]`}>
            <Save className="w-4 h-4 shrink-0" />
            <span>Publicar cambios en la web</span>
          </button>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   3. CUOTAS Y FACTURACIÓN (/director/cuotas)
   ============================================================================ */

interface AcademyDirectorFeesPageProps {
  tenantName: string;
  feeRecords: AcademyFeeRecord[];
  onMarkPaid: (recordId: string) => void;
  onSendReminder: (record: AcademyFeeRecord) => void;
  onOpenStudent: (studentId: string) => void;
}

export const AcademyDirectorFeesPage: React.FC<AcademyDirectorFeesPageProps> = ({
  tenantName,
  feeRecords,
  onMarkPaid,
  onSendReminder,
  onOpenStudent,
}) => {
  const m0 = getRelativeMonthMeta(0);
  const m1 = getRelativeMonthMeta(-1);
  const [selectedMonth, setSelectedMonth] = useState<string>(m0.isoPrefix);
  const [statusFilter, setStatusFilter] = useState<'all' | AcademyFeeStatus>('all');

  const totals = useMemo(
    () => computeMonthlyFeeTotals(feeRecords, selectedMonth),
    [feeRecords, selectedMonth]
  );

  const visibleRecords = useMemo(() => {
    const base =
      statusFilter === 'all'
        ? totals.records
        : totals.records.filter((r) => r.status === statusFilter);
    const weight: Record<AcademyFeeStatus, number> = { overdue: 0, pending: 1, paid: 2 };
    return [...base].sort((a, b) => {
      const w = weight[a.status] - weight[b.status];
      return w !== 0 ? w : a.studentName.localeCompare(b.studentName);
    });
  }, [statusFilter, totals.records]);

  const badgeForStatus = (status: AcademyFeeStatus) => {
    if (status === 'paid') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]">
          Cobrada
        </span>
      );
    }
    if (status === 'overdue') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
          Impagada
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300">
        Pendiente
      </span>
    );
  };

  return (
    <section
      data-director-page="fees"
      className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-3">
        <div className="space-y-0.5">
          <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
            {tenantName} · Económico
          </p>
          <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Cuotas y facturación
          </h1>
        </div>

        {/* Month selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[m0, m1].map((meta) => {
            const active = selectedMonth === meta.isoPrefix;
            return (
              <button
                key={meta.isoPrefix}
                type="button"
                onClick={() => setSelectedMonth(meta.isoPrefix)}
                className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {capitalizeLabel(meta.labelEs)}
              </button>
            );
          })}
        </div>

        {/* Strictly derived monthly summary */}
        <div className="rounded-[22px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-4 sm:p-5 grid grid-cols-3 gap-2">
          <div className="text-center min-w-0">
            <div className="text-base sm:text-xl font-black tabular-nums text-[#B7F229]">
              {formatCompactFee(totals.collected)}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Cobrado ({totals.paidCount})
            </div>
          </div>
          <div className="text-center min-w-0 border-x border-white/12">
            <div className="text-base sm:text-xl font-black tabular-nums text-amber-300">
              {formatCompactFee(totals.pending)}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Pendiente ({totals.pendingCount})
            </div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-base sm:text-xl font-black tabular-nums text-rose-300">
              {formatCompactFee(totals.overdue)}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Impagado ({totals.overdueCount})
            </div>
          </div>
        </div>
        <p className="text-xs text-[#64748B] dark:text-slate-400">
          Total previsto en {totals.records.length} cuotas:{' '}
          <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
            {formatEur(totals.expected)}
          </span>
        </p>

        {/* Status filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all' as const, label: 'Todas', count: totals.records.length },
            { id: 'overdue' as const, label: 'Impagadas', count: totals.overdueCount },
            { id: 'pending' as const, label: 'Pendientes', count: totals.pendingCount },
            { id: 'paid' as const, label: 'Cobradas', count: totals.paidCount },
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                    : 'bg-white dark:bg-[#0E2239] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </header>

      {visibleRecords.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
          No hay cuotas en este estado para el mes seleccionado.
        </div>
      ) : (
        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {visibleRecords.map((rec) => (
            <div key={rec.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenStudent(rec.studentId)}
                  className="text-left min-w-0 flex-1 space-y-0.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                      {rec.studentName}
                    </span>
                    {badgeForStatus(rec.status)}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {rec.groupName} · {rec.method}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                    {rec.status === 'paid' && rec.paidDate
                      ? `Cobrada el ${rec.paidDate}`
                      : `Vence el ${rec.dueDate}`}
                    {rec.lastReminderAt && rec.lastReminderAt <= getTodayIso()
                      ? ` · Último aviso ${rec.lastReminderAt}`
                      : ''}
                  </div>
                </button>
                <div className="text-right shrink-0">
                  <div className="text-base font-black tabular-nums text-[#0B1A2D] dark:text-white">
                    {formatEur(rec.amount)}
                  </div>
                </div>
              </div>

              {rec.status !== 'paid' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSendReminder(rec)}
                    className={
                      rec.status === 'overdue'
                        ? 'min-h-[38px] px-3.5 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                        : 'min-h-[38px] px-3.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                    }
                  >
                    <Bell className="w-3.5 h-3.5 shrink-0" />
                    <span>{rec.status === 'overdue' ? 'Recordar impago' : 'Recordar cuota'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkPaid(rec.id)}
                    className="min-h-[38px] px-3.5 rounded-full bg-[#ECFCCB] dark:bg-[#B7F229]/15 border border-[#B7F229]/40 text-[#3F6212] dark:text-[#B7F229] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Marcar cobrada</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

/* ============================================================================
   4. SEDES EXTERNAS (/director/sedes)
   ============================================================================ */

const VENUE_TYPE_OPTIONS: Array<{
  type: AcademyVenueType;
  label: string;
  desc: string;
  defaultStatus: string;
}> = [
  {
    type: 'setmio_club',
    label: 'Club Setmio vinculado',
    desc: 'Reserva directa y pista confirmada en el momento para todos sus bloques.',
    defaultStatus: 'Pista confirmada',
  },
  {
    type: 'external_manual',
    label: 'Sede externa manual',
    desc: 'La pista queda pendiente hasta confirmarla manualmente con la recepción del centro.',
    defaultStatus: 'Pendiente de pista',
  },
  {
    type: 'own_court',
    label: 'Pista propia',
    desc: 'Instalación gestionada directamente por la academia, sin intermediarios.',
    defaultStatus: 'Pista confirmada',
  },
];

const VENUE_PAYER_OPTIONS: Array<{ id: AcademyCourtFeePayer; label: string }> = [
  { id: 'included', label: 'Incluida en la cuota' },
  { id: 'academy', label: 'La paga la academia' },
  { id: 'student', label: 'La paga el alumno' },
];

function venueTypeBadgeClass(type: AcademyVenueType): string {
  if (type === 'setmio_club') {
    return 'bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]';
  }
  if (type === 'own_court') {
    return 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300';
  }
  return 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300';
}

interface AcademyDirectorVenuesPageProps {
  tenantName: string;
  venues: AcademyVenue[];
  groups: AcademyGroup[];
  onOpenVenue: (venueId: string) => void;
  onCreateVenue: () => void;
}

export const AcademyDirectorVenuesPage: React.FC<AcademyDirectorVenuesPageProps> = ({
  tenantName,
  venues,
  groups,
  onOpenVenue,
  onCreateVenue,
}) => {
  const countsByType = useMemo(() => {
    return {
      setmio_club: venues.filter((v) => v.type === 'setmio_club').length,
      external_manual: venues.filter((v) => v.type === 'external_manual').length,
      own_court: venues.filter((v) => v.type === 'own_court').length,
    };
  }, [venues]);

  const totalWeeklyCourtCost = useMemo(
    () =>
      venues.reduce(
        (sum, v) => sum + computeAcademyVenueStats(v, groups, venues).weeklyCourtCost,
        0
      ),
    [venues, groups]
  );

  return (
    <section
      data-director-page="venues"
      className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
            {tenantName} · Instalaciones donde imparte clase la academia
          </p>
          <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Sedes
          </h1>
        </div>
        <button
          type="button"
          onClick={onCreateVenue}
          className={`${ADMIN_BTN_PRIMARY} min-h-[42px] px-4 text-xs whitespace-nowrap`}
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Añadir sede</span>
        </button>
      </header>

      {/* Derived summary strip */}
      <div className="rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white px-4 py-3.5 grid grid-cols-3 gap-2">
        <div className="text-center min-w-0">
          <div className="text-lg font-extrabold tabular-nums leading-none">{venues.length}</div>
          <div className="text-[11px] font-medium text-slate-300 mt-1">Sedes</div>
        </div>
        <div className="text-center min-w-0 border-x border-white/12">
          <div className="text-lg font-extrabold tabular-nums text-[#B7F229] leading-none">
            {groups.length}
          </div>
          <div className="text-[11px] font-medium text-slate-300 mt-1">Grupos</div>
        </div>
        <div className="text-center min-w-0">
          <div className="text-lg font-extrabold tabular-nums leading-none">
            {formatCompactFee(totalWeeklyCourtCost)}
          </div>
          <div className="text-[11px] font-medium text-slate-300 mt-1">Pistas/sem</div>
        </div>
      </div>

      {/* Type legend breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div className={`${ADMIN_CARD_CLASS} px-3.5 py-2.5 flex items-center justify-between gap-2`}>
          <span className="font-semibold text-[#0B1A2D] dark:text-white leading-snug">
            Club Setmio vinculado
          </span>
          <span className="font-extrabold tabular-nums text-[#3F6212] dark:text-[#B7F229]">
            {countsByType.setmio_club}
          </span>
        </div>
        <div className={`${ADMIN_CARD_CLASS} px-3.5 py-2.5 flex items-center justify-between gap-2`}>
          <span className="font-semibold text-[#0B1A2D] dark:text-white leading-snug">
            Sede externa manual
          </span>
          <span className="font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
            {countsByType.external_manual}
          </span>
        </div>
        <div className={`${ADMIN_CARD_CLASS} px-3.5 py-2.5 flex items-center justify-between gap-2`}>
          <span className="font-semibold text-[#0B1A2D] dark:text-white leading-snug">
            Pista propia
          </span>
          <span className="font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
            {countsByType.own_court}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {venues.map((venue) => {
          const stats = computeAcademyVenueStats(venue, groups, venues);
          return (
            <button
              key={venue.id}
              type="button"
              onClick={() => onOpenVenue(venue.id)}
              className={`w-full text-left ${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3 hover:border-[#0B1A2D]/30 dark:hover:border-slate-500 transition cursor-pointer`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-normal leading-snug ${venueTypeBadgeClass(venue.type)}`}
                    >
                      {academyVenueTypeLabel(venue.type)}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                      {venue.type === 'external_manual'
                        ? 'Requiere confirmación'
                        : 'Confirmación automática'}
                    </span>
                  </div>
                  <h2 className="text-base font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                    {venue.name}
                  </h2>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 flex items-start gap-1.5 break-words">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="break-words">{venue.address}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs">
                <div className="space-y-0.5">
                  <div className="text-[#64748B] dark:text-slate-400">Coste de pista</div>
                  <div className="font-bold text-[#0B1A2D] dark:text-white break-words">
                    {formatAcademyVenueCostSummary(venue)}
                  </div>
                </div>
                <div className="space-y-0.5 sm:text-right">
                  <div className="text-[#64748B] dark:text-slate-400">Grupos y pistas</div>
                  <div className="font-bold text-[#0B1A2D] dark:text-white tabular-nums break-words">
                    {stats.groupsCount} grupo{stats.groupsCount === 1 ? '' : 's'} · {venue.courts.length} pista{venue.courts.length === 1 ? '' : 's'} · {stats.totalEnrolled}/{stats.totalCapacity} plazas
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

/* ============================================================================
   4B. DETALLE DE SEDE (/director/sedes/:id)
   ============================================================================ */

interface AcademyVenueDetailPageProps {
  venue: AcademyVenue;
  allVenues: AcademyVenue[];
  groups: AcademyGroup[];
  recoveryNoticeHours: number;
  onEdit: () => void;
  onDelete: () => void;
  onOpenGroup: (groupId: string) => void;
  onBack: () => void;
}

export const AcademyVenueDetailPage: React.FC<AcademyVenueDetailPageProps> = ({
  venue,
  allVenues,
  groups,
  recoveryNoticeHours,
  onEdit,
  onDelete,
  onOpenGroup,
  onBack,
}) => {
  const linkedGroups = useMemo(
    () => groups.filter((g) => resolveAcademyVenueForEntity(g, allVenues)?.id === venue.id),
    [groups, allVenues, venue.id]
  );
  const stats = useMemo(
    () => computeAcademyVenueStats(venue, groups, allVenues),
    [venue, groups, allVenues]
  );
  const policy = useMemo(
    () => formatAcademyDoubleCancellationPolicy(recoveryNoticeHours, venue),
    [recoveryNoticeHours, venue]
  );
  const canDelete = linkedGroups.length === 0;

  return (
    <section
      data-director-page="venue-detail"
      className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold leading-snug ${venueTypeBadgeClass(venue.type)}`}
          >
            {academyVenueTypeLabel(venue.type)}
          </span>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
            {venue.city}
          </span>
        </div>
        <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words">
          {venue.name}
        </h1>
        <div className="space-y-1 text-sm text-[#475569] dark:text-slate-300">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#0B1A2D] dark:text-[#B7F229]" />
            <span className="break-words">{venue.address}</span>
          </div>
          {venue.contactPhone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span className="tabular-nums">{venue.contactPhone}</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onEdit}
            className={`${ADMIN_BTN_PRIMARY} min-h-[42px] px-5 text-xs`}
          >
            <span>Editar sede</span>
          </button>
          <button
            type="button"
            disabled={!canDelete}
            onClick={() => {
              if (canDelete) onDelete();
            }}
            className={`min-h-[42px] px-4 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 ${
              canDelete
                ? 'border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 cursor-pointer'
                : 'border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#94A3B8] cursor-not-allowed'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Eliminar sede</span>
          </button>
        </div>
        {!canDelete && (
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Para eliminar esta sede, reasigna primero sus {linkedGroups.length} grupo{linkedGroups.length === 1 ? '' : 's'} a otra instalación.
          </p>
        )}
      </header>

      {/* Navy derived KPI card */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white space-y-4">
        <div className="text-xs font-semibold text-slate-300 break-words">
          Coste de pista: <span className="text-white font-bold">{formatAcademyVenueCostSummary(venue)}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/12 text-center">
          <div>
            <div className="text-xl font-extrabold tabular-nums">{stats.groupsCount}</div>
            <div className="text-[11px] text-slate-300 mt-0.5">Grupos</div>
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums text-[#B7F229]">
              {stats.totalEnrolled}/{stats.totalCapacity}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">Plazas</div>
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">
              {stats.weeklySessions}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">Sesiones/sem</div>
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">
              {formatCompactFee(stats.monthlyCourtCostApprox)}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">Coste mes aprox.</div>
          </div>
        </div>
      </section>

      {/* Courts list */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Pistas disponibles ({venue.courts.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {venue.courts.map((c) => (
            <span
              key={c}
              className="px-3 py-1.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 break-words"
            >
              {c}
            </span>
          ))}
        </div>
        {venue.notes && (
          <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            {venue.notes}
          </p>
        )}
      </section>

      {/* Double cancellation policy */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-2.5`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Política de cancelación (clase y pista)
        </h2>
        <div className="space-y-2 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
          <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
            {policy.classPolicy}
          </div>
          <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
            {policy.courtPolicy}
          </div>
        </div>
      </section>

      {/* Linked groups with recurring seasonal blocks */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-[16px] font-bold text-[#0B1A2D] dark:text-white">
            Bloques recurrentes por grupo ({linkedGroups.length})
          </h2>
        </div>
        {linkedGroups.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} p-5 text-center text-xs text-[#64748B] dark:text-slate-400`}>
            Ningún grupo asignado a esta sede todavía.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {linkedGroups.map((grp) => {
              const status = resolveAcademyCourtStatus(grp, venue);
              const cost = computeAcademyGroupCourtCost(grp, venue);
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => onOpenGroup(grp.id)}
                  className="w-full px-4 py-4 flex items-start justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          status === 'confirmed'
                            ? 'bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]'
                            : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {academyCourtStatusLabel(status)}
                      </span>
                      <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {grp.students.length}/{grp.maxStudents} plazas
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                      {grp.name}
                    </div>
                    <div className="text-xs text-[#475569] dark:text-slate-300 tabular-nums break-words">
                      {formatAcademyDaysLabel(grp.days)} · {grp.schedule} · {grp.courtName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                      Coste pista del grupo: {formatCompactFee(cost.weekly)}/sem · {academyCourtFeePayerLabel(venue.courtCostPayer)}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="fixed bottom-0 inset-x-0 z-40 md:static bg-white/95 dark:bg-[#0E2239]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] md:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Volver a sedes
          </button>
          <button
            type="button"
            onClick={onEdit}
            className={`${ADMIN_BTN_PRIMARY} flex-1 min-h-[46px]`}
          >
            Editar sede
          </button>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   4C. FORMULARIO MAESTRO DE SEDE (/director/sedes/nueva y /:id/editar)
   ============================================================================ */

interface AcademyVenueFormPageProps {
  initialVenue?: AcademyVenue | null;
  onSubmitVenue: (venue: AcademyVenue, isEdit: boolean) => void;
  onCancel: () => void;
}

export const AcademyVenueFormPage: React.FC<AcademyVenueFormPageProps> = ({
  initialVenue,
  onSubmitVenue,
  onCancel,
}) => {
  const isEdit = Boolean(initialVenue);
  const [type, setType] = useState<AcademyVenueType>(initialVenue?.type || 'external_manual');
  const [name, setName] = useState(initialVenue?.name || '');
  const [city, setCity] = useState(initialVenue?.city || 'Narón');
  const [address, setAddress] = useState(initialVenue?.address || '');
  const [contactPhone, setContactPhone] = useState(initialVenue?.contactPhone || '');
  const [courtsText, setCourtsText] = useState(initialVenue?.courts.join('\n') || '');
  const [courtCost, setCourtCost] = useState(String(initialVenue?.courtCostPerSession ?? 14));
  const [courtCostPayer, setCourtCostPayer] = useState<AcademyCourtFeePayer>(
    initialVenue?.courtCostPayer || 'student'
  );
  const [cancelHours, setCancelHours] = useState(String(initialVenue?.courtCancellationHours ?? 24));
  const [linkedClubSlug, setLinkedClubSlug] = useState(initialVenue?.linkedClubSlug || '');
  const [notes, setNotes] = useState(initialVenue?.notes || '');
  const [error, setError] = useState<string | null>(null);

  const handleTypeChange = (nextType: AcademyVenueType) => {
    setType(nextType);
    if (nextType === 'own_court' && Number(courtCost) > 0 && !isEdit) {
      setCourtCost('0');
      setCourtCostPayer('included');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Introduce el nombre de la sede.');
      return;
    }
    if (!address.trim()) {
      setError('Introduce la dirección de la sede.');
      return;
    }
    const courts = courtsText
      .split(/[\n,]/)
      .map((c) => c.trim())
      .filter(Boolean);
    if (courts.length === 0) {
      setError('Añade al menos una pista para esta sede.');
      return;
    }
    setError(null);
    const saved: AcademyVenue = {
      id: initialVenue?.id || `venue-${Date.now()}`,
      name: name.trim(),
      type,
      address: address.trim(),
      city: city.trim() || 'Narón',
      courts,
      contactPhone: contactPhone.trim(),
      courtCostPerSession: Math.max(0, Number(courtCost) || 0),
      courtCostPayer,
      courtCancellationHours: Math.max(1, Number(cancelHours) || 24),
      linkedClubSlug: type === 'setmio_club' ? linkedClubSlug.trim() || undefined : undefined,
      notes: notes.trim() || undefined,
    };
    onSubmitVenue(saved, isEdit);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1">
        <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
          Sedes · Formulario maestro
        </p>
        <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          {isEdit ? 'Editar sede' : 'Nueva sede'}
        </h1>
      </header>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Wrapped radio cards selector for venue type (never truncates on mobile) */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Tipo de sede
        </h2>
        <div className="grid grid-cols-1 gap-2.5">
          {VENUE_TYPE_OPTIONS.map((opt) => {
            const active = type === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                aria-pressed={active}
                onClick={() => handleTypeChange(opt.type)}
                className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer space-y-1 ${
                  active
                    ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-[#F5F7F8] dark:bg-[#132A45]'
                    : 'border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                    {opt.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${venueTypeBadgeClass(opt.type)}`}
                  >
                    {opt.defaultStatus}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed break-words">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Datos y pistas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nombre de la sede *
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Club Externo Cristal Norte"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Dirección *
            </span>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Calle, número y localidad"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Ciudad
            </span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Teléfono de contacto
            </span>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          {type === 'setmio_club' && (
            <label className="space-y-1.5 block sm:col-span-2">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Identificador del club Setmio vinculado (opcional)
              </span>
              <input
                type="text"
                value={linkedClubSlug}
                onChange={(e) => setLinkedClubSlug(e.target.value)}
                placeholder="Ej. padel-naron"
                className={ADMIN_INPUT_CLASS}
              />
            </label>
          )}
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Pistas de esta sede (una por línea o separadas por coma) *
            </span>
            <textarea
              rows={3}
              value={courtsText}
              onChange={(e) => setCourtsText(e.target.value)}
              placeholder={'Pista 1 — Indoor\nPista 2 — Central'}
              className={`${ADMIN_INPUT_CLASS} resize-y min-h-[84px]`}
            />
          </label>
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Coste de pista y cancelación
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Coste de pista por sesión (€)
            </span>
            <input
              type="number"
              min={0}
              step="0.5"
              value={courtCost}
              onChange={(e) => setCourtCost(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Plazo cancelación de pista (horas)
            </span>
            <input
              type="number"
              min={1}
              max={168}
              value={cancelHours}
              onChange={(e) => setCancelHours(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 block">
            Quién paga la pista
          </span>
          <div className="flex flex-wrap gap-2">
            {VENUE_PAYER_OPTIONS.map((opt) => {
              const active = courtCostPayer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCourtCostPayer(opt.id)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#475569] dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
        <label className="space-y-1.5 block">
          <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
            Notas operativas (opcional)
          </span>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${ADMIN_INPUT_CLASS} resize-y min-h-[72px]`}
          />
        </label>
      </section>

      <div className="fixed bottom-0 inset-x-0 z-40 md:static bg-white/95 dark:bg-[#0E2239]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] md:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Cancelar
          </button>
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} flex-1 min-h-[46px]`}>
            <Save className="w-4 h-4 shrink-0" />
            <span>{isEdit ? 'Guardar cambios' : 'Crear sede'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   5. AJUSTES Y APARIENCIA (/director/ajustes)
   ============================================================================ */

interface AcademyDirectorSettingsPageProps {
  tenantName: string;
  settings: AcademyDirectorSettings;
  onSave: (next: AcademyDirectorSettings) => void;
  onBack: () => void;
}

export const AcademyDirectorSettingsPage: React.FC<AcademyDirectorSettingsPageProps> = ({
  tenantName,
  settings,
  onSave,
  onBack,
}) => {
  const [draft, setDraft] = useState<AcademyDirectorSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1">
        <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
          {tenantName} · Configuración
        </p>
        <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Ajustes y apariencia
        </h1>
      </header>

      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Apariencia global
          </h2>
        </div>
        <p className="text-xs text-[#64748B] dark:text-slate-400">
          El cambio entre tema claro, oscuro o automático se aplica en todo el panel, la web y la vista de alumno.
        </p>
        <div className="pt-1 max-w-xs">
          <ThemeModeSegmented />
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Reglas de la escuela
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Antelación para recuperar clase (h)
            </span>
            <input
              type="number"
              min={1}
              max={72}
              value={draft.recoveryNoticeHours}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  recoveryNoticeHours: Math.max(1, Number(e.target.value) || 24),
                }))
              }
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Prefijo de recibos
            </span>
            <input
              type="text"
              maxLength={8}
              value={draft.invoicePrefix}
              onChange={(e) =>
                setDraft((p) => ({ ...p, invoicePrefix: e.target.value.toUpperCase() }))
              }
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Correo para nuevas altas e inscripciones
            </span>
            <input
              type="email"
              value={draft.admissionsEmail}
              onChange={(e) => setDraft((p) => ({ ...p, admissionsEmail: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] pt-1">
          <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Inscripciones abiertas en la web
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Permite solicitar prueba de nivel desde la página pública.
              </div>
            </div>
            <input
              type="checkbox"
              checked={draft.admissionsOpen}
              onChange={(e) => setDraft((p) => ({ ...p, admissionsOpen: e.target.checked }))}
              className="w-5 h-5 accent-[#0B1A2D] dark:accent-[#B7F229] shrink-0"
            />
          </label>
          <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Recordatorio automático de cuotas vencidas
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Muestra el aviso de impago el día 6 de cada mes.
              </div>
            </div>
            <input
              type="checkbox"
              checked={draft.autoFeeReminders}
              onChange={(e) => setDraft((p) => ({ ...p, autoFeeReminders: e.target.checked }))}
              className="w-5 h-5 accent-[#0B1A2D] dark:accent-[#B7F229] shrink-0"
            />
          </label>
        </div>
      </section>

      <div className="fixed bottom-0 inset-x-0 z-40 md:static bg-white/95 dark:bg-[#0E2239]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] md:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Volver
          </button>
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} flex-1 min-h-[46px]`}>
            <Save className="w-4 h-4 shrink-0" />
            <span>Guardar ajustes</span>
          </button>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   6. ALTA DE ALUMNO (/director/alumnos/nuevo) — FORMATO FORMULARIO MAESTRO
   ============================================================================ */

interface AcademyStudentFormPageProps {
  groups: AcademyGroup[];
  onSubmitStudent: (payload: {
    student: ClubCoachStudent;
    groupId: string | null;
    addToWaitlistIfFull: boolean;
    initialFeeStatus: AcademyFeeStatus;
  }) => void;
  onBack: () => void;
}

export const AcademyStudentFormPage: React.FC<AcademyStudentFormPageProps> = ({
  groups,
  onSubmitStudent,
  onBack,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState('3.0');
  const [hand, setHand] = useState('Diestro/a');
  const [position, setPosition] = useState('Drive');
  const [groupId, setGroupId] = useState<string>(groups[0]?.id || '');
  const [isMinor, setIsMinor] = useState(false);
  const [birthDate, setBirthDate] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('Madre');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [initialFeeStatus, setInitialFeeStatus] = useState<AcademyFeeStatus>('pending');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedGroup = groups.find((g) => g.id === groupId) || null;
  const isSelectedGroupFull = selectedGroup
    ? selectedGroup.students.length >= selectedGroup.maxStudents
    : false;
  const numericLevel = Number(level.replace(',', '.')) || 0;

  const levelIssues = useMemo(() => {
    if (!selectedGroup || !numericLevel) return [];
    return checkStudentsLevelCompatibility(
      [
        {
          id: 'draft',
          coachIds: [],
          name: name || 'Alumno',
          level: numericLevel,
          sessionsCount: 0,
          hand,
          position,
          phone,
          notes: '',
        },
      ],
      [name || 'Alumno'],
      selectedGroup.levelRange
    );
  }, [selectedGroup, numericLevel, name, hand, position, phone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Introduce el nombre completo del alumno.');
      return;
    }
    if (isMinor && (!guardianName.trim() || !guardianPhone.trim())) {
      setError('Para menores de edad es obligatorio indicar nombre y teléfono del tutor.');
      return;
    }
    setError(null);
    const id = slugifyStudentKey(name.trim());
    const coachIds = selectedGroup ? [selectedGroup.coachId] : [ACADEMY_ELITE_MONITORS[0].id];

    onSubmitStudent({
      student: {
        id,
        coachIds,
        name: name.trim(),
        level: numericLevel || 3.0,
        sessionsCount: 0,
        hand,
        position,
        phone: phone.trim() || guardianPhone.trim(),
        email: email.trim() || guardianEmail.trim() || undefined,
        notes: notes.trim() || 'Alta registrada desde dirección de escuela.',
        isMinor,
        birthDate: birthDate || undefined,
        guardianName: isMinor ? guardianName.trim() : undefined,
        guardianRelation: isMinor ? guardianRelation : undefined,
        guardianPhone: isMinor ? guardianPhone.trim() : undefined,
        guardianEmail: isMinor ? guardianEmail.trim() || undefined : undefined,
      },
      groupId: selectedGroup?.id || null,
      addToWaitlistIfFull: isSelectedGroupFull,
      initialFeeStatus,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1">
        <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
          Dirección de escuela · Formulario maestro
        </p>
        <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Alta de alumno
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-slate-400">
          Registra los datos del alumno, tutor si es menor y asígnalo a un grupo (o a su lista de espera si está completo).
        </p>
      </header>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Personal data */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Datos personales
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nombre completo *
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Paula Domínguez"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Teléfono
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+34 600 00 00 00"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Correo electrónico
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alumno@correo.es"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Fecha de nacimiento
            </span>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => {
                setBirthDate(e.target.value);
                if (e.target.value) {
                  const age =
                    (Date.now() - new Date(e.target.value).getTime()) /
                    (365.25 * 24 * 60 * 60 * 1000);
                  if (age < 18) setIsMinor(true);
                }
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nivel inicial
            </span>
            <input
              type="number"
              step="0.1"
              min="0.5"
              max="7"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Mano dominante
            </span>
            <select
              value={hand}
              onChange={(e) => setHand(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Diestro/a">Diestro/a</option>
              <option value="Zurdo/a">Zurdo/a</option>
            </select>
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Lado habitual
            </span>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Drive">Drive</option>
              <option value="Revés">Revés</option>
              <option value="Ambas posiciones">Ambas posiciones</option>
            </select>
          </label>
        </div>

        <label className="pt-2 flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isMinor}
            onChange={(e) => setIsMinor(e.target.checked)}
            className="w-5 h-5 accent-[#0B1A2D] dark:accent-[#B7F229]"
          />
          <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Es menor de edad (requiere datos del tutor/a legal)
          </span>
        </label>
      </section>

      {/* Guardian section when minor */}
      {isMinor && (
        <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4 border-amber-300 dark:border-amber-500/40`}>
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Tutor/a legal y contacto familiar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Nombre del tutor/a *
              </span>
              <input
                type="text"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Parentesco
              </span>
              <select
                value={guardianRelation}
                onChange={(e) => setGuardianRelation(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Madre">Madre</option>
                <option value="Padre">Padre</option>
                <option value="Tutor/a legal">Tutor/a legal</option>
              </select>
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Teléfono del tutor/a *
              </span>
              <input
                type="tel"
                value={guardianPhone}
                onChange={(e) => setGuardianPhone(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Email del tutor/a
              </span>
              <input
                type="email"
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </label>
          </div>
        </section>
      )}

      {/* Group & fee assignment */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Grupo y cuota mensual
        </h2>
        <div className="space-y-3">
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Asignar a grupo
            </span>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="">Sin grupo asignado por ahora</option>
              {groups.map((g) => {
                const full = g.students.length >= g.maxStudents;
                return (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.students.length}/{g.maxStudents} · {g.monthlyFee} €/mes)
                    {full ? ' — COMPLETO (lista de espera)' : ''}
                  </option>
                );
              })}
            </select>
          </label>

          {isSelectedGroupFull && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Este grupo está completo. Al guardar, el alumno quedará registrado y se añadirá en orden de llegada a la <strong>lista de espera</strong> de {selectedGroup?.name}.
              </span>
            </div>
          )}

          {levelIssues.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Atención: el nivel {formatCoachLevel(numericLevel)} está fuera del rango del grupo ({selectedGroup?.levelRange}).
              </span>
            </div>
          )}

          {!isSelectedGroupFull && selectedGroup && (
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Estado de la primera cuota ({selectedGroup.monthlyFee} €/mes)
              </span>
              <select
                value={initialFeeStatus}
                onChange={(e) => setInitialFeeStatus(e.target.value as AcademyFeeStatus)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="pending">Pendiente de cobro</option>
                <option value="paid">Cobrada al dar de alta</option>
              </select>
            </label>
          )}

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Notas técnicas iniciales
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Objetivos, lesiones previas o preferencias de horario..."
              className={`${ADMIN_INPUT_CLASS} resize-y min-h-[88px]`}
            />
          </label>
        </div>
      </section>

      <div className="fixed bottom-0 inset-x-0 z-40 md:static bg-white/95 dark:bg-[#0E2239]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] md:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Cancelar
          </button>
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} flex-1 min-h-[46px]`}>
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>
              {isSelectedGroupFull ? 'Registrar y añadir a espera' : 'Dar de alta alumno'}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   7. CREAR / EDITAR GRUPO (/director/grupos/nuevo y /grupos/:id/editar)
   ============================================================================ */

interface AcademyGroupFormPageProps {
  initialGroup?: AcademyGroup | null;
  allGroups: AcademyGroup[];
  allStudents: ClubCoachStudent[];
  availableCourts?: string[];
  venues?: AcademyVenue[];
  onSubmitGroup: (group: AcademyGroup, isEdit: boolean) => void;
  onBack: () => void;
}

export const AcademyGroupFormPage: React.FC<AcademyGroupFormPageProps> = ({
  initialGroup,
  allGroups,
  allStudents,
  availableCourts = ACADEMY_ELITE_COURTS,
  venues = ACADEMY_ELITE_VENUES,
  onSubmitGroup,
  onBack,
}) => {
  const isEdit = Boolean(initialGroup);
  const parseInitTimes = (schedule?: string) => {
    const m = (schedule || '18:00 - 19:15').match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/);
    return m ? { start: m[1], end: m[2] } : { start: '18:00', end: '19:15' };
  };
  const initTimes = parseInitTimes(initialGroup?.schedule);
  const [initialDefaults] = useState(() =>
    initialGroup ? null : findConflictFreeGroupDefaults(allGroups, availableCourts, venues)
  );
  const initialVenue = useMemo(
    () =>
      initialGroup
        ? resolveAcademyVenueForEntity(initialGroup, venues)
        : venues.find((v) => v.id === initialDefaults?.venueId) || venues[0] || null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [name, setName] = useState(initialGroup?.name || '');
  const [category, setCategory] = useState<AcademyGroupCategory>(
    initialGroup?.category || 'adultos'
  );
  const [levelRange, setLevelRange] = useState(
    initialGroup?.levelRange || 'Nivel 3,0 – 3,75'
  );
  const [coachId, setCoachId] = useState(
    initialGroup?.coachId || initialDefaults?.coachId || ACADEMY_ELITE_MONITORS[0].id
  );
  const [days, setDays] = useState<string[]>(
    initialGroup?.days?.length
      ? initialGroup.days
      : initialDefaults?.days || ['Viernes']
  );
  const [startTime, setStartTime] = useState(
    initialGroup ? initTimes.start : initialDefaults?.startTime || '16:00'
  );
  const [endTime, setEndTime] = useState(
    initialGroup ? initTimes.end : initialDefaults?.endTime || '17:15'
  );
  const [venueId, setVenueId] = useState(initialVenue?.id || venues[0]?.id || '');
  const selectedVenue = useMemo(
    () => venues.find((v) => v.id === venueId) || venues[0] || null,
    [venues, venueId]
  );
  const venueCourts = useMemo(() => {
    if (selectedVenue && selectedVenue.courts.length > 0) return selectedVenue.courts;
    return availableCourts;
  }, [selectedVenue, availableCourts]);
  const [courtName, setCourtName] = useState(
    initialGroup?.courtName || initialDefaults?.courtName || venueCourts[0] || availableCourts[0]
  );
  const [maxStudents, setMaxStudents] = useState(String(initialGroup?.maxStudents ?? 4));
  const [monthlyFee, setMonthlyFee] = useState(String(initialGroup?.monthlyFee ?? 70));
  const [description, setDescription] = useState(initialGroup?.description || '');
  const [nextTopic, setNextTopic] = useState(initialGroup?.nextTopic || '');
  const [assignedNames, setAssignedNames] = useState<string[]>(initialGroup?.students || []);
  const [error, setError] = useState<string | null>(null);

  const computedCourtStatus = useMemo(
    () =>
      selectedVenue
        ? initialGroup && initialGroup.venueId === selectedVenue.id
          ? resolveAcademyCourtStatus(initialGroup, selectedVenue)
          : defaultCourtStatusForVenueType(selectedVenue.type)
        : 'confirmed',
    [selectedVenue, initialGroup]
  );

  const scheduleStr = `${startTime} - ${endTime}`;
  const durationMinutes = useMemo(() => {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    if ([sh, sm, eh, em].some(Number.isNaN)) return 75;
    return Math.max(30, eh * 60 + em - (sh * 60 + sm));
  }, [startTime, endTime]);

  const overlapConflict = useMemo(
    () =>
      checkMonitorScheduleOverlap(
        allGroups,
        { coachId, venueId: selectedVenue?.id, courtName, days, schedule: scheduleStr, durationMinutes },
        initialGroup?.id || null,
        venues
      ),
    [allGroups, coachId, selectedVenue?.id, courtName, days, scheduleStr, durationMinutes, initialGroup?.id, venues]
  );

  const levelIssues = useMemo(
    () => checkStudentsLevelCompatibility(allStudents, assignedNames, levelRange),
    [allStudents, assignedNames, levelRange]
  );

  const handleSelectVenue = (nextVenue: AcademyVenue) => {
    setVenueId(nextVenue.id);
    if (!nextVenue.courts.includes(courtName)) {
      setCourtName(nextVenue.courts[0] || availableCourts[0]);
    }
  };

  const toggleDay = (day: string) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const toggleStudent = (stName: string) => {
    setAssignedNames((prev) =>
      prev.includes(stName) ? prev.filter((n) => n !== stName) : [...prev, stName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Introduce el nombre del grupo.');
      return;
    }
    if (days.length === 0) {
      setError('Selecciona al menos un día de entrenamiento.');
      return;
    }
    if (startTime >= endTime) {
      setError('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }
    if (overlapConflict) {
      setError(
        overlapConflict.conflictType === 'monitor'
          ? `${overlapConflict.coachName} ya tiene el grupo «${overlapConflict.groupName}» (${overlapConflict.sharedDays.join(', ')} · ${overlapConflict.existingSchedule}). Cambia el horario o el monitor.`
          : `La pista «${overlapConflict.courtName}»${overlapConflict.venueName ? ` en ${overlapConflict.venueName}` : ''} ya está ocupada por «${overlapConflict.groupName}» (${overlapConflict.sharedDays.join(', ')} · ${overlapConflict.existingSchedule}). Cambia el horario, la sede o la pista.`
      );
      return;
    }
    const maxCap = Math.max(1, Number(maxStudents) || 4);
    if (assignedNames.length > maxCap) {
      setError(`Has asignado ${assignedNames.length} alumnos pero la capacidad máxima es ${maxCap}.`);
      return;
    }
    if (levelIssues.length > 0) {
      setError(
        `Hay alumnos fuera del rango de nivel ${levelRange}: ${levelIssues
          .map((i) => `${i.studentName} (${formatCoachLevel(i.studentLevel)})`)
          .join(', ')}.`
      );
      return;
    }

    setError(null);
    const fee = Math.max(0, Number(monthlyFee) || 0);
    const nextGroup: AcademyGroup = {
      id: initialGroup?.id || `ag-${Date.now()}`,
      coachId,
      name: name.trim(),
      type: 'course_monthly',
      category,
      categoryLabel: CATEGORY_LABELS[category],
      levelCategory: levelRange.trim(),
      levelRange: levelRange.trim(),
      days,
      daysLabel: formatAcademyDaysLabel(days),
      schedule: scheduleStr,
      hoursLabel: formatAcademyHoursLabel(scheduleStr),
      durationLabel: `${durationMinutes} min`,
      courtName,
      venueId: selectedVenue?.id,
      courtStatus: computedCourtStatus,
      maxStudents: maxCap,
      students: assignedNames,
      currentStudents: assignedNames.length,
      monthlyFee: fee,
      description: description.trim() || 'Grupo formativo estructurado por nivel.',
      nextTopic: nextTopic.trim() || 'Control técnico y transiciones en pista.',
      lastNote: initialGroup?.lastNote,
    };
    onSubmitGroup(nextGroup, isEdit);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1">
        <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
          Dirección de escuela · Formulario maestro
        </p>
        <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          {isEdit ? 'Editar grupo' : 'Crear nuevo grupo'}
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-slate-400">
          Se valida en tiempo real que el monitor no tenga solape horario y que los alumnos encajen en el nivel.
        </p>
      </header>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Basic data */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Identidad, categoría y tarifa
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nombre del grupo *
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Adultos intermedio miércoles"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Categoría / Edad
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AcademyGroupCategory)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="menores">Menores (infantil / juvenil)</option>
              <option value="adultos">Adultos</option>
              <option value="competicion">Competición</option>
            </select>
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nivel / Edad visible
            </span>
            <input
              type="text"
              value={levelRange}
              onChange={(e) => setLevelRange(e.target.value)}
              placeholder="Ej. Nivel 3,0 – 3,75"
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Capacidad máxima
            </span>
            <input
              type="number"
              min={1}
              max={12}
              value={maxStudents}
              onChange={(e) => setMaxStudents(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Cuota mensual (€/mes)
            </span>
            <input
              type="number"
              min={0}
              step="1"
              value={monthlyFee}
              onChange={(e) => setMonthlyFee(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
        </div>
      </section>

      {/* Monitor & Schedule with live overlap validation */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Monitor, días y horario
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Monitor responsable
            </span>
            <select
              value={coachId}
              onChange={(e) => setCoachId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {ACADEMY_ELITE_MONITORS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.roleTitle}
                </option>
              ))}
            </select>
          </label>

          <div className="sm:col-span-2 space-y-1.5">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 block">
              Días de clase
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_WEEKDAYS.map((day) => {
                const active = days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Hora inicio
            </span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Hora fin ({durationMinutes} min)
            </span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </label>

          <div className="sm:col-span-2 space-y-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 block">
              Sede donde se juega este grupo
            </span>
            <div className="grid grid-cols-1 gap-2">
              {venues.map((v) => {
                const active = selectedVenue?.id === v.id;
                const status =
                  initialGroup && initialGroup.venueId === v.id
                    ? resolveAcademyCourtStatus(initialGroup, v)
                    : defaultCourtStatusForVenueType(v.type);
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectVenue(v)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer space-y-1 ${
                      active
                        ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-[#F5F7F8] dark:bg-[#132A45]'
                        : 'border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {v.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold whitespace-normal leading-snug ${venueTypeBadgeClass(v.type)}`}
                      >
                        {academyVenueTypeLabel(v.type)}
                      </span>
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                      {academyCourtStatusLabel(status)} · {formatAcademyVenueCostSummary(v)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2 space-y-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 block">
              Pista asignada en {selectedVenue?.name || 'la sede'}
            </span>
            <div className="flex flex-wrap gap-2">
              {venueCourts.map((c) => {
                const active = courtName === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCourtName(c)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border transition text-left whitespace-normal leading-snug cursor-pointer ${
                      active
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Seasonal recurring block summary */}
        {selectedVenue && (
          <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#0B1A2D] dark:text-white">
                Bloque recurrente de temporada
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                  computedCourtStatus === 'confirmed'
                    ? 'bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]'
                    : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}
              >
                {academyCourtStatusLabel(computedCourtStatus)}
              </span>
            </div>
            <div className="text-[#475569] dark:text-slate-300 break-words">
              {selectedVenue.name} · {courtName} · {days.length > 0 ? formatAcademyDaysLabel(days) : 'Sin días'} · {scheduleStr}
            </div>
            <div className="text-[#64748B] dark:text-slate-400 break-words">
              Coste derivado: {formatCompactFee(computeAcademyGroupCourtCost({ days, venueId: selectedVenue.id, courtName }, selectedVenue).weekly)}/semana · {academyCourtFeePayerLabel(selectedVenue.courtCostPayer)}
            </div>
          </div>
        )}

        {overlapConflict ? (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {overlapConflict.conflictType === 'monitor' ? (
                <>
                  Solape detectado: <strong>{overlapConflict.coachName}</strong> ya imparte «{overlapConflict.groupName}» ({overlapConflict.sharedDays.join(', ')} · {overlapConflict.existingSchedule}).
                </>
              ) : (
                <>
                  Solape detectado: la pista <strong>{overlapConflict.courtName}</strong>{overlapConflict.venueName ? ` (${overlapConflict.venueName})` : ''} ya está ocupada por «{overlapConflict.groupName}» ({overlapConflict.sharedDays.join(', ')} · {overlapConflict.existingSchedule}).
                </>
              )}
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-[#ECFCCB]/70 dark:bg-[#B7F229]/10 text-xs font-semibold text-[#3F6212] dark:text-[#B7F229] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>Sin solapes de horario para el monitor, sede ni pista seleccionados.</span>
          </div>
        )}
      </section>

      {/* Students assignment with live level compatibility */}
      <section className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Alumnos asignados ({assignedNames.length}/{maxStudents})
          </h2>
          <span className="text-xs text-[#64748B] dark:text-slate-400">
            Rango: {levelRange || 'Libre'}
          </span>
        </div>

        {levelIssues.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Nivel incompatible: {levelIssues.map((i) => `${i.studentName} (${formatCoachLevel(i.studentLevel)})`).join(', ')}.
            </span>
          </div>
        )}

        <div className="max-h-60 overflow-y-auto divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border border-[#E5E7EB] dark:border-[#1A314D] rounded-2xl">
          {allStudents.map((st) => {
            const checked = assignedNames.includes(st.name);
            return (
              <label
                key={st.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleStudent(st.name)}
                    className="w-4 h-4 accent-[#0B1A2D] dark:accent-[#B7F229] shrink-0"
                  />
                  <span className="text-sm font-semibold text-[#0B1A2D] dark:text-white break-words">
                    {st.name}
                  </span>
                </div>
                <span className="text-xs font-bold tabular-nums text-[#64748B] dark:text-slate-400 shrink-0">
                  Niv. {formatCoachLevel(st.level)}
                </span>
              </label>
            );
          })}
        </div>

        <label className="space-y-1.5 block pt-2">
          <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
            Descripción pública del grupo
          </span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${ADMIN_INPUT_CLASS} resize-y min-h-[76px]`}
          />
        </label>
        <label className="space-y-1.5 block">
          <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
            Próximo objetivo técnico
          </span>
          <input
            type="text"
            value={nextTopic}
            onChange={(e) => setNextTopic(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </label>
      </section>

      <div className="fixed bottom-0 inset-x-0 z-40 md:static bg-white/95 dark:bg-[#0E2239]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] md:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Cancelar
          </button>
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} flex-1 min-h-[46px]`}>
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>{isEdit ? 'Guardar cambios del grupo' : 'Crear grupo'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   8. SECCIÓN LISTA DE ESPERA (dentro de Detalle de Grupo)
   ============================================================================ */

interface AcademyGroupWaitlistSectionProps {
  group: AcademyGroup;
  entries: AcademyWaitlistEntry[];
  onAddEntry: (entry: Omit<AcademyWaitlistEntry, 'id' | 'createdAt'>) => void;
  onPromoteEntry: (entry: AcademyWaitlistEntry) => void;
  onRemoveEntry: (entryId: string) => void;
}

export const AcademyGroupWaitlistSection: React.FC<AcademyGroupWaitlistSectionProps> = ({
  group,
  entries,
  onAddEntry,
  onPromoteEntry,
  onRemoveEntry,
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [level, setLevel] = useState('3.4');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isMinor, setIsMinor] = useState(group.category === 'menores');
  const [guardianName, setGuardianName] = useState('');
  const [notes, setNotes] = useState('');

  const ordered = useMemo(
    () => [...entries].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [entries]
  );
  const hasFreeSpot = group.students.length < group.maxStudents;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !phone.trim()) return;
    onAddEntry({
      groupId: group.id,
      studentName: studentName.trim(),
      level: Number(level.replace(',', '.')) || 3.0,
      phone: phone.trim(),
      email: email.trim(),
      isMinor,
      guardianName: isMinor ? guardianName.trim() || undefined : undefined,
      guardianPhone: isMinor ? phone.trim() : undefined,
      notes: notes.trim() || undefined,
    });
    setStudentName('');
    setPhone('');
    setEmail('');
    setGuardianName('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <section className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
      <div className="px-4 py-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <h2 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white">
            Lista de espera ({ordered.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer"
        >
          {showAdd ? 'Cancelar' : '+ Añadir'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="p-4 bg-[#F5F7F8] dark:bg-[#071220] border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              placeholder="Nombre completo *"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
            <input
              type="tel"
              required
              placeholder="Teléfono *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
            <input
              type="number"
              step="0.1"
              min="0.5"
              max="7"
              placeholder="Nivel"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="w-4 h-4 accent-[#0B1A2D] dark:accent-[#B7F229]"
            />
            <span>Menor de edad</span>
          </label>
          {isMinor && (
            <input
              type="text"
              placeholder="Nombre del tutor/a"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          )}
          <input
            type="text"
            placeholder="Nota (opcional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} min-h-[40px] px-4 text-xs`}>
            Añadir por orden de llegada
          </button>
        </form>
      )}

      {ordered.length === 0 ? (
        <div className="p-4 text-xs text-[#64748B] dark:text-slate-400">
          No hay alumnos esperando plaza en este grupo.
        </div>
      ) : (
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          {ordered.map((entry, idx) => (
            <div key={entry.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                      {entry.studentName}
                      {entry.isMinor ? ' · Menor' : ''}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                      Nivel {formatCoachLevel(entry.level)} · {entry.phone}
                    </div>
                    {entry.guardianName && (
                      <div className="text-xs text-[#64748B] dark:text-slate-400">
                        Tutor/a: {entry.guardianName}
                      </div>
                    )}
                    {entry.notes && (
                      <div className="text-xs text-[#475569] dark:text-slate-300 break-words">
                        {entry.notes}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveEntry(entry.id)}
                  aria-label="Quitar de lista de espera"
                  className="w-8 h-8 rounded-full text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2 pl-9">
                <button
                  type="button"
                  disabled={!hasFreeSpot}
                  onClick={() => onPromoteEntry(entry)}
                  className="min-h-[34px] px-3 rounded-full bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229] text-[11px] font-bold disabled:opacity-45 cursor-pointer"
                >
                  {hasFreeSpot ? 'Dar alta en grupo' : 'Grupo completo'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

/* ============================================================================
   9. BLOQUE DIRECTOR EN FICHA DE ALUMNO (Cuota + Tutor de menor)
   ============================================================================ */

interface AcademyStudentDirectorMetaSectionProps {
  student: ClubCoachStudent;
  feeRecord: AcademyFeeRecord | null;
  onMarkPaid: (recordId: string) => void;
  onSendReminder: (record: AcademyFeeRecord) => void;
  onOpenFees: () => void;
}

export const AcademyStudentDirectorMetaSection: React.FC<
  AcademyStudentDirectorMetaSectionProps
> = ({ student, feeRecord: rawFeeRecord, onMarkPaid, onSendReminder, onOpenFees }) => {
  const todayIso = getTodayIso();
  const feeRecord = rawFeeRecord ? normalizeFeeRecord(rawFeeRecord, todayIso) : null;
  return (
    <div className="space-y-4">
      {/* Fee status card */}
      <section className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
            <span>Estado de cuota mensual</span>
          </h2>
          {feeRecord ? (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                feeRecord.status === 'paid'
                  ? 'bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]'
                  : feeRecord.status === 'overdue'
                    ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              {feeRecord.status === 'paid'
                ? 'Al día'
                : feeRecord.status === 'overdue'
                  ? 'Impagada'
                  : 'Pendiente'}
            </span>
          ) : (
            <span className="text-xs text-[#64748B]">Sin cuota emitida</span>
          )}
        </div>

        {feeRecord ? (
          <>
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <div className="text-2xl font-black tabular-nums text-[#0B1A2D] dark:text-white">
                {formatEur(feeRecord.amount)}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {feeRecord.periodLabel} · {feeRecord.method}
              </div>
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {feeRecord.groupName} ·{' '}
              {feeRecord.status === 'paid' && feeRecord.paidDate
                ? `Cobrada el ${feeRecord.paidDate}`
                : `Vence el ${feeRecord.dueDate}`}
              {feeRecord.lastReminderAt && feeRecord.lastReminderAt <= todayIso
                ? ` · Último aviso ${feeRecord.lastReminderAt}`
                : ''}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {feeRecord.status !== 'paid' && (
                <>
                  <button
                    type="button"
                    onClick={() => onSendReminder(feeRecord)}
                    className={
                      feeRecord.status === 'overdue'
                        ? 'min-h-[38px] px-3.5 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                        : 'min-h-[38px] px-3.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                    }
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      {feeRecord.status === 'overdue' ? 'Recordar impago' : 'Recordar cuota'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkPaid(feeRecord.id)}
                    className="min-h-[38px] px-3.5 rounded-full bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Marcar cobrada</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onOpenFees}
                className="min-h-[38px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
              >
                Ver todas las cuotas
              </button>
            </div>
          </>
        ) : (
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Este alumno no tiene cuota registrada para el mes actual.
          </p>
        )}
      </section>

      {/* Minor guardian info card */}
      {student.isMinor && (
        <section className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-2.5 border-amber-300 dark:border-amber-500/40`}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Tutor/a legal (alumno menor)</span>
            </h2>
            {student.birthDate && (
              <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                Nac. {student.birthDate}
              </span>
            )}
          </div>
          <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            {student.guardianName || 'Pendiente de completar'}
            {student.guardianRelation ? ` (${student.guardianRelation})` : ''}
          </div>
          <div className="text-xs text-[#64748B] dark:text-slate-300 space-y-1">
            {student.guardianPhone && (
              <div>
                Teléfono:{' '}
                <a href={`tel:${student.guardianPhone.replace(/\s+/g, '')}`} className="font-bold underline">
                  {student.guardianPhone}
                </a>
              </div>
            )}
            {student.guardianEmail && (
              <div className="break-all">
                Correo:{' '}
                <a href={`mailto:${student.guardianEmail}`} className="font-bold underline">
                  {student.guardianEmail}
                </a>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
