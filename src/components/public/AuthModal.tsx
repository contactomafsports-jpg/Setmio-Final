import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Lock,
  Mail,
  User,
  ArrowRight,
  ArrowLeft,
  Phone,
  CheckCircle2,
  Trophy,
  Building2,
  GraduationCap,
  Users,
  Layers,
  Landmark,
  Award,
  Medal,
  Eye,
  EyeOff,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { SetmioLogo } from '../common/SetmioLogo';
import { GoogleContinueButton } from './RegisterPage';
import { getClubThemeCssVars, getClubMonogram } from '../../lib/clubTheme';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRoleModal?: () => void;
  initialMode?: 'login' | 'register';
}

export type OnboardingRole = 'club_admin' | 'coach' | 'player';
export type EcosystemTrack = 'pro' | 'player';
export type ProProfileId =
  | 'club'
  | 'academy'
  | 'coach'
  | 'council'
  | 'federation'
  | 'team'
  | 'pro_player'
  | 'organizer';

interface ProProfileOption {
  id: ProProfileId;
  mappedRole: OnboardingRole;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

const PRO_PROFILES: ProProfileOption[] = [
  {
    id: 'club',
    mappedRole: 'club_admin',
    icon: Building2,
    title: 'Clubes',
    desc: 'Pistas, reservas, TPV, domótica y marca blanca.',
  },
  {
    id: 'academy',
    mappedRole: 'club_admin',
    icon: GraduationCap,
    title: 'Escuelas',
    desc: 'Grupos, matrículas, profesores y evaluaciones.',
  },
  {
    id: 'coach',
    mappedRole: 'coach',
    icon: Users,
    title: 'Profesores',
    desc: 'Agenda particular, alumnos, bonos y cobros.',
  },
  {
    id: 'council',
    mappedRole: 'club_admin',
    icon: Landmark,
    title: 'Administraciones Públicas',
    desc: 'Instalación municipal, tasas y empadronados.',
  },
  {
    id: 'federation',
    mappedRole: 'club_admin',
    icon: Medal,
    title: 'Federaciones',
    desc: 'Licencias oficiales, circuitos, actas y rankings.',
  },
  {
    id: 'team',
    mappedRole: 'club_admin',
    icon: Layers,
    title: 'Equipos',
    desc: 'Plantillas, convocatorias, actas y alineaciones.',
  },
  {
    id: 'pro_player',
    mappedRole: 'coach',
    icon: Award,
    title: 'Jugador Profesional',
    desc: 'Circuito, patrocinadores, clinics y marca propia.',
  },
  {
    id: 'organizer',
    mappedRole: 'club_admin',
    icon: Trophy,
    title: 'Organizador de eventos',
    desc: 'Torneos, inscripciones, cuadros y circuitos.',
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const {
    currentTenant,
    isCorporateLanding,
    currentView,
    loginUser,
    switchUserRole,
    triggerDemoToast,
    setCurrentView,
    t,
    currentLanguage,
  } = useApp();
  void currentLanguage;
  const isClubWhiteLabel = !isCorporateLanding && currentView === 'public';
  const clubMonogram = getClubMonogram(currentTenant.name, currentTenant.shortName);

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [registerStep, setRegisterStep] = useState<1 | 2 | 3 | 4>(1);
  const [ecosystemTrack, setEcosystemTrack] = useState<EcosystemTrack>('pro');
  const [selectedProProfile, setSelectedProProfile] = useState<ProProfileId>('club');
  const [selectedRole, setSelectedRole] = useState<OnboardingRole>('club_admin');
  const [urlPlan, setUrlPlan] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [clubName, setClubName] = useState('Pádel Club Central');
  const [courtCount, setCourtCount] = useState(4);
  const [clubCity, setClubCity] = useState('Madrid');
  const [selectedPlan, setSelectedPlan] = useState<'club_base' | 'profesional' | 'enterprise'>('profesional');
  const [needDomotica, setNeedDomotica] = useState(true);

  const [teamCategory, setTeamCategory] = useState('1ª Categoría / Liga Interclubes');
  const [organizerScope, setOrganizerScope] = useState('Circuito Autonómico / 4+ sedes');
  const [proCircuit, setProCircuit] = useState('Premier Padel / FIP');
  const [proRanking, setProRanking] = useState('Top 100 · Cuadro Final');

  const [coachType, setCoachType] = useState('Independiente / Autónomo');
  const [coachCertification, setCoachCertification] = useState('Monitor Nacional FEP');
  const [coachExperience, setCoachExperience] = useState('3 - 6 años');
  const [coachSpecialty, setCoachSpecialty] = useState('Competición y Perfeccionamiento');

  const [playLevel, setPlayLevel] = useState(3.5);
  const [dominantHand, setDominantHand] = useState<'right' | 'left'>('right');
  const [preferredPosition, setPreferredPosition] = useState<'drive' | 'reves' | 'both'>('reves');
  const [isTeamCaptain, setIsTeamCaptain] = useState(false);

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setRegisterStep(1);
    setAuthError(null);
    setAcceptTerms(false);
    setRememberMe(false);
    setShowLoginPassword(false);
    setShowRegisterPassword(false);

    if (isClubWhiteLabel) {
      setEcosystemTrack('player');
      setSelectedRole('player');
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const planParam = params.get('plan');
      if (planParam) {
        setUrlPlan(planParam);
        setEcosystemTrack('pro');
        if (planParam === 'coach') {
          setSelectedProProfile('coach');
          setSelectedRole('coach');
        } else {
          setSelectedProProfile('club');
          setSelectedRole('club_admin');
          if (planParam === 'club_base' || planParam === 'club' || planParam === 'esencial') {
            setSelectedPlan('club_base');
          } else if (planParam === 'enterprise' || planParam === 'pro') {
            setSelectedPlan('enterprise');
          } else {
            setSelectedPlan('profesional');
          }
        }
      }
    }
  }, [isOpen, initialMode, isClubWhiteLabel]);

  const handleSelectTrack = (track: EcosystemTrack) => {
    setEcosystemTrack(track);
    if (track === 'player') {
      setSelectedRole('player');
    } else {
      const profile = PRO_PROFILES.find((p) => p.id === selectedProProfile) || PRO_PROFILES[0];
      setSelectedRole(profile.mappedRole);
    }
  };

  const handleSelectProProfile = (profile: ProProfileOption) => {
    setEcosystemTrack('pro');
    setSelectedProProfile(profile.id);
    setSelectedRole(profile.mappedRole);
  };

  const activeProOption =
    PRO_PROFILES.find((p) => p.id === selectedProProfile) || PRO_PROFILES[0];

  const activeRoleSummaryLabel =
    ecosystemTrack === 'player'
      ? isClubWhiteLabel
        ? `Socio · ${currentTenant.shortName || currentTenant.name}`
        : 'Setmio Player · Jugador y Socio'
      : `Setmio Pro · ${activeProOption.title}`;

  const handleClose = () => {
    onClose();
    if (mode === 'register') {
      if (
        typeof window !== 'undefined' &&
        (window.location.pathname === '/registro' || window.location.pathname === '/register')
      ) {
        window.history.pushState({}, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!isOpen) return null;

  const handleGoogleComingSoon = () => {
    triggerDemoToast('Google', 'El inicio con Google llegará próximamente', 'info');
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);

    if (mode === 'login') {
      try {
        const result = await loginUser(email, password);
        if (!result.success) {
          setAuthError(result.error || 'Error de autenticación. Verifica tus credenciales.');
          return;
        }
        onClose();
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              tenant_id: currentTenant.id,
              role: selectedRole === 'club_admin' ? 'ADMIN' : selectedRole === 'coach' ? 'COACH' : 'PLAYER',
              ecosystem_track: ecosystemTrack,
              pro_profile: ecosystemTrack === 'pro' ? selectedProProfile : 'player',
              play_level: playLevel,
              dominant_hand: dominantHand,
              preferred_position: preferredPosition,
              phone,
              club_name: clubName,
              court_count: courtCount,
              plan: selectedPlan,
            },
          },
        });
        if (error) throw error;
        triggerDemoToast('Registro completado', 'Cuenta creada con éxito. Perfil vinculado.', 'success');
        handleClose();
      } catch (err: unknown) {
        const message = (err as Error)?.message || 'Fallo en el registro.';
        setAuthError(message);
        triggerDemoToast('Error de Autenticación', message, 'warning');
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => {
        setLoading(false);
        if (ecosystemTrack === 'player' || selectedRole === 'player') {
          switchUserRole('PLAYER');
          setCurrentView('player');
          triggerDemoToast(
            isClubWhiteLabel
              ? `Perfil de Socio Creado`
              : t('register.toast.playerTitle', 'Perfil Setmio Player Creado'),
            t('register.toast.playerDesc', `Bienvenido ${fullName}. Ficha deportiva activada para reservas y partidos.`),
            'success'
          );
        } else if (selectedRole === 'coach') {
          switchUserRole('COACH');
          setCurrentView('coach');
          triggerDemoToast(
            t('register.toast.coachTitle', 'Perfil Setmio Pro Activado'),
            t('register.toast.coachDesc', `Bienvenido ${fullName}. Entorno ${activeProOption.title} preparado.`),
            'success'
          );
        } else {
          switchUserRole('TENANT_ADMIN');
          setCurrentView('admin');
          triggerDemoToast(
            t('register.toast.adminTitle', 'Entorno Setmio Pro Activado'),
            t('register.toast.adminDesc', `Bienvenido a Setmio Pro. Has activado ${clubName || activeProOption.title}.`),
            'success'
          );
        }
        handleClose();
      }, 500);
    }
  };

  const getLevelLabel = (level: number) => {
    if (level < 2.5) return t('register.level.beginner', 'Iniciación (1.0 - 2.0)');
    if (level < 3.5) return t('register.level.intermediateLow', 'Intermedio Bajo (2.5 - 3.0)');
    if (level < 4.5) return t('register.level.intermediateHigh', 'Intermedio Avanzado (3.5 - 4.0)');
    if (level < 5.5) return t('register.level.competition', 'Competición (4.5 - 5.0)');
    return t('register.level.pro', 'Alta Competición / Pro (5.5+)');
  };

  const isFacilityProfile =
    selectedProProfile === 'club' ||
    selectedProProfile === 'academy' ||
    selectedProProfile === 'council';

  return (
    <div
      style={isClubWhiteLabel ? getClubThemeCssVars(currentTenant.branding) : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#071220]/80 sm:p-4 backdrop-blur-xs"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:max-w-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border-0 sm:border sm:border-slate-200/90 sm:dark:border-white/[0.16] rounded-none sm:rounded-2xl px-4 py-6 sm:p-7 text-[#0B1A2D] dark:text-white dark:shadow-[0_24px_60px_rgba(3,9,20,0.60)] overflow-y-auto overscroll-contain animate-float-in"
      >
        <button
          type="button"
          aria-label={t('common.close', 'Cerrar')}
          onClick={handleClose}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center absolute top-4 right-4 p-2 rounded-full text-slate-400 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.10] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5 pt-1 space-y-3">
          <div className="flex justify-center">
            {isClubWhiteLabel ? (
              <div className="inline-flex items-center gap-2.5">
                {currentTenant.branding.logoUrl ? (
                  <img
                    src={currentTenant.branding.logoUrl}
                    alt={currentTenant.name}
                    className="h-8 w-auto max-w-[120px] object-contain"
                  />
                ) : (
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-[11px]"
                    style={{
                      backgroundColor: 'var(--club-primary)',
                      color: 'var(--club-accent)',
                    }}
                  >
                    {clubMonogram}
                  </span>
                )}
                <span className="text-base font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  {currentTenant.name}
                </span>
              </div>
            ) : (
              <SetmioLogo variant="horizontal" size="sm" showSubtitle={false} />
            )}
          </div>
          <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
            {mode === 'login'
              ? isClubWhiteLabel
                ? `Acceso Socios · ${currentTenant.shortName || currentTenant.name}`
                : t('auth.titleLogin', 'Acceso Usuarios Setmio')
              : isClubWhiteLabel
              ? `Alta de Socio · ${currentTenant.shortName || currentTenant.name}`
              : t('register.title', 'Registro y Alta por Rol')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-200 max-w-md mx-auto leading-relaxed">
            {mode === 'login'
              ? t('auth.subtitleLogin', 'Accede a tus reservas, partidas abiertas, torneos y monedero')
              : isClubWhiteLabel
              ? `Crea tu ficha de jugador en ${currentTenant.name} para reservar pistas y unirte a partidas.`
              : t('register.subtitle', 'Configura paso a paso tu cuenta o entorno en Setmio según tu rol.')}
          </p>

          <GoogleContinueButton onClick={handleGoogleComingSoon} />

          {mode === 'register' && (
            <div className="mt-4 grid grid-cols-2 min-[520px]:grid-cols-4 gap-1.5 w-full">
              {[
                { step: 1, label: t('register.steps.role', '1. Rol') },
                { step: 2, label: t('register.steps.account', '2. Cuenta') },
                { step: 3, label: t('register.steps.profile', '3. Perfil') },
                { step: 4, label: t('register.steps.confirm', '4. Confirmar') },
              ].map((s) => (
                <div
                  key={s.step}
                  className={`flex items-center justify-center text-center px-2 py-2 rounded-full text-[11px] font-semibold leading-tight transition-colors motion-reduce:transition-none border ${
                    registerStep === s.step
                      ? isClubWhiteLabel
                        ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-[var(--club-accent)]'
                        : 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                      : registerStep > s.step
                      ? isClubWhiteLabel
                        ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] border-[var(--club-primary)]'
                        : 'bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#B7F229] border-[#0B1A2D] dark:border-white/[0.24]'
                      : 'bg-[#F7F9FC] text-slate-500 border-slate-200/80 dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] dark:text-slate-300 dark:border-white/[0.16]'
                  }`}
                >
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleCustomSubmit} className="space-y-4">
          {authError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              {authError}
            </div>
          )}
          {mode === 'login' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-200 mb-1.5">
                  {t('auth.emailLabel', 'Correo Electrónico')}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400 dark:text-slate-300" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('auth.emailPlaceholder', 'tu-correo@ejemplo.com')}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-full text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-200 mb-1.5">
                  {t('auth.passwordLabel', 'Contraseña')}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400 dark:text-slate-300" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] pl-10 pr-10 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-full text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-500 hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                  />
                  <span>{t('auth.rememberMe', 'Recordarme')}</span>
                </label>
                <a
                  href="/recuperar-contrasena"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    if (typeof window !== 'undefined') {
                      window.history.pushState({}, '', '/recuperar-contrasena');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                  className={`text-xs font-semibold hover:underline underline-offset-2 ${
                    isClubWhiteLabel
                      ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                      : 'text-[#0B1A2D] dark:text-[#B7F229]'
                  }`}
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full min-h-[46px] py-3 rounded-full font-bold text-xs sm:text-sm transition duration-200 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer ${
                  isClubWhiteLabel
                    ? 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                    : 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                }`}
              >
                {loading ? t('auth.loading', 'Iniciando sesión...') : t('auth.submit', 'Entrar a mi Cuenta')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              {registerStep === 1 && (
                <div key="step-1" className="space-y-4 animate-float-in motion-reduce:animate-none">
                  {urlPlan && (
                    <div className="p-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#0B1A2D]/25 dark:border-[#B7F229]/55 text-xs text-[#0B1A2D] dark:text-slate-100 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                      <span>
                        {t('register.preselectedPlan', 'Plan preseleccionado:')}{' '}
                        <strong className="font-mono">
                          {urlPlan === 'esencial' || urlPlan === 'club_base' || urlPlan === 'coach'
                            ? 'Esencial'
                            : urlPlan === 'pro' || urlPlan === 'pro_360' || urlPlan === 'enterprise'
                            ? 'Pro 360'
                            : urlPlan === 'a_medida' || urlPlan === 'custom'
                            ? 'A medida'
                            : 'Club & Academia'}
                        </strong>
                      </span>
                    </div>
                  )}

                  {/* Ecosystem Compact Selector: Setmio Pro vs Setmio Player */}
                  <div className="space-y-1.5 text-left">
                    <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-300">
                      Elige tu ecosistema
                    </span>
                    <div
                      role="tablist"
                      aria-label="Seleccionar ecosistema de Setmio"
                      className="grid grid-cols-2 gap-2"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={ecosystemTrack === 'pro'}
                        onClick={() => handleSelectTrack('pro')}
                        className={`p-3 rounded-xl border text-left transition-colors motion-reduce:transition-none cursor-pointer ${
                          ecosystemTrack === 'pro'
                            ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                            : 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border-slate-200/90 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50'
                        }`}
                      >
                        <div className="text-xs font-extrabold font-display leading-tight">
                          Setmio Pro
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 leading-snug ${
                            ecosystemTrack === 'pro'
                              ? 'text-slate-300 dark:text-[#0B1A2D]/85'
                              : 'text-slate-500 dark:text-slate-300'
                          }`}
                        >
                          Organizaciones y profesionales
                        </div>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={ecosystemTrack === 'player'}
                        onClick={() => handleSelectTrack('player')}
                        className={`p-3 rounded-xl border text-left transition-colors motion-reduce:transition-none cursor-pointer ${
                          ecosystemTrack === 'player'
                            ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                            : 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border-slate-200/90 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50'
                        }`}
                      >
                        <div className="text-xs font-extrabold font-display leading-tight">
                          Setmio Player
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 leading-snug ${
                            ecosystemTrack === 'player'
                              ? 'text-slate-300 dark:text-[#0B1A2D]/85'
                              : 'text-slate-500 dark:text-slate-300'
                          }`}
                        >
                          Jugadores y socios
                        </div>
                      </button>
                    </div>
                  </div>

                  {ecosystemTrack === 'pro' ? (
                    <div className="space-y-2 text-left">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0B1A2D] dark:text-white font-display">
                          Selecciona tu perfil en Setmio Pro
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300">
                          8 perfiles
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PRO_PROFILES.map((profile) => {
                          const Icon = profile.icon;
                          const isSelected = selectedProProfile === profile.id;
                          return (
                            <button
                              key={profile.id}
                              type="button"
                              onClick={() => handleSelectProProfile(profile)}
                              className={`w-full p-2.5 sm:p-3 rounded-xl border text-left transition-colors motion-reduce:transition-none flex items-start gap-2.5 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#B7F229_10%,#1D2D42)] border-[#0B1A2D] dark:border-[#B7F229] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]'
                                  : 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border-slate-200/90 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50'
                              }`}
                            >
                              <div
                                className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                                  isSelected
                                    ? 'bg-[#0B1A2D] dark:bg-[#B7F229] text-[#B7F229] dark:text-[#0B1A2D]'
                                    : 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-white/[0.18]'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[#0B1A2D] dark:text-white leading-snug truncate">
                                  {profile.title}
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-200 mt-0.5 leading-snug line-clamp-2">
                                  {profile.desc}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.16] text-left space-y-2.5">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            isClubWhiteLabel
                              ? 'bg-[var(--club-primary)] text-[var(--club-accent)]'
                              : 'bg-[#0B1A2D] dark:bg-[#B7F229] text-[#B7F229] dark:text-[#0B1A2D]'
                          }`}
                        >
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                            {isClubWhiteLabel ? `Cuenta de Socio · ${currentTenant.name}` : 'Cuenta Personal Setmio Player'}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5 leading-relaxed">
                            Reserva pistas en segundos, únete a partidos abiertos por nivel, consulta tus estadísticas y participa en torneos del club.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setRegisterStep(2)}
                    className={`w-full min-h-[46px] py-3 rounded-full font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer ${
                      isClubWhiteLabel
                        ? 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                        : 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                    }`}
                  >
                    <span>{t('register.nextAccount', 'Continuar con este Rol')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {registerStep === 2 && (
                <div key="step-2" className="space-y-4 animate-float-in motion-reduce:animate-none">
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] px-3.5 py-2.5 text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]">
                    <span className="truncate">
                      {t('register.roleBadge', 'Rol:')}{' '}
                      <strong>{activeRoleSummaryLabel}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setRegisterStep(1)}
                      className="text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline cursor-pointer shrink-0"
                    >
                      {t('register.change', 'Cambiar')}
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      {t('register.fullName', 'Nombre y Apellidos / Responsable')} *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-300" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t('register.fullNamePlaceholder', 'Ej. Nombre y apellidos')}
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      {t('register.email', 'Correo Electrónico (Obligatorio)')} *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-300" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu-correo@ejemplo.com"
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      {t('register.phone', 'Teléfono de Contacto (Obligatorio)')} *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-300" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+34 600 000 000"
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      {t('auth.passwordLabel', 'Contraseña')} *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-300" />
                      <input
                        type={showRegisterPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t('register.passwordMin', 'Mínimo 6 caracteres')}
                        className="w-full min-h-[42px] pl-9 pr-10 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword((prev) => !prev)}
                        aria-label={showRegisterPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setRegisterStep(1)}
                      className="w-1/3 min-h-[44px] py-2.5 rounded-full border border-slate-200/90 dark:border-white/[0.24] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] font-semibold text-xs text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-white/[0.16] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t('register.back', 'Atrás')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
                          triggerDemoToast(
                            t('register.fillFields', 'Campos obligatorios incompletos'),
                            t('register.fillFieldsDesc', 'Por favor introduce tu nombre, correo electrónico, teléfono y contraseña.'),
                            'warning'
                          );
                          return;
                        }
                        setRegisterStep(3);
                      }}
                      className={`w-2/3 min-h-[44px] py-2.5 rounded-full font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
                        isClubWhiteLabel
                          ? 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                          : 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                      }`}
                    >
                      <span>{t('register.nextProfile', 'Siguiente: Perfil')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {registerStep === 3 && (
                <div key="step-3" className="space-y-4 animate-float-in motion-reduce:animate-none">
                  {ecosystemTrack === 'pro' && isFacilityProfile && (
                    <div className="space-y-3.5 text-left">
                      <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-xs">
                        <span className="font-bold text-[#0B1A2D] dark:text-white block mb-0.5">
                          {selectedProProfile === 'academy'
                            ? 'Datos de la Academia o Escuela'
                            : selectedProProfile === 'council'
                            ? 'Datos de la Instalación Municipal'
                            : t('register.club.headerTitle', 'Datos de la Instalación Deportiva')}
                        </span>
                        <span className="text-slate-600 dark:text-slate-200 text-[11px]">
                          {t('register.club.headerDesc', 'Configura tu entorno para reservas, cobros y automatización.')}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          {selectedProProfile === 'academy'
                            ? 'Nombre de la Academia / Escuela'
                            : selectedProProfile === 'council'
                            ? 'Ayuntamiento o Patronato Deportivo'
                            : t('register.club.name', 'Nombre del Club o Centro Deportivo')}{' '}
                          *
                        </label>
                        <input
                          type="text"
                          required
                          value={clubName}
                          onChange={(e) => setClubName(e.target.value)}
                          placeholder="Ej: Pádel Costa Verde"
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {t('register.club.courts', 'Nº de Pistas')}
                          </label>
                          <select
                            value={courtCount}
                            onChange={(e) => setCourtCount(parseInt(e.target.value))}
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          >
                            <option className="dark:bg-[#1B2B3E] dark:text-white" value={2}>2 pistas</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white" value={4}>4 pistas</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white" value={6}>6 pistas</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white" value={8}>8 pistas</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white" value={12}>12+ pistas</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {t('register.club.city', 'Ciudad')} *
                          </label>
                          <input
                            type="text"
                            required
                            value={clubCity}
                            onChange={(e) => setClubCity(e.target.value)}
                            placeholder="Ej: A Coruña"
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          {t('register.club.plan', 'Plan de Suscripción')}
                        </label>
                        <select
                          value={selectedPlan}
                          onChange={(e) => setSelectedPlan(e.target.value as typeof selectedPlan)}
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        >
                          <option className="dark:bg-[#1B2B3E] dark:text-white" value="club_base">Plan Esencial (desde 79 €/mes)</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white" value="profesional">Plan Club &amp; Academia (desde 149 €/mes)</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white" value="enterprise">Plan Pro 360 / A medida (desde 249 €/mes)</option>
                        </select>
                      </div>

                      <label className="flex items-start gap-2.5 cursor-pointer text-xs p-3 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:hover:border-white/[0.34] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]">
                        <input
                          type="checkbox"
                          checked={needDomotica}
                          onChange={(e) => setNeedDomotica(e.target.checked)}
                          className="mt-0.5 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                        />
                        <div className="text-[11px] text-slate-600 dark:text-slate-200">
                          <strong className="text-[#0B1A2D] dark:text-white block font-bold">
                            {t('register.club.domoticaTitle', 'Automatización de Luces y Accesos')}
                          </strong>
                          {t('register.club.domoticaDesc', 'Conectar encendido automático de focos y cerraduras inteligentes con PIN para cada reserva.')}
                        </div>
                      </label>
                    </div>
                  )}

                  {ecosystemTrack === 'pro' && (selectedProProfile === 'team' || selectedProProfile === 'organizer' || selectedProProfile === 'federation') && (
                    <div className="space-y-3.5 text-left">
                      <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-xs">
                        <span className="font-bold text-[#0B1A2D] dark:text-white block mb-0.5">
                          {selectedProProfile === 'team'
                            ? 'Configuración de Equipo y Competición'
                            : selectedProProfile === 'federation'
                            ? 'Configuración de Federación y Licencias'
                            : 'Configuración de Torneos y Circuitos'}
                        </span>
                        <span className="text-slate-600 dark:text-slate-200 text-[11px]">
                          {selectedProProfile === 'team'
                            ? 'Centraliza convocatorias, actas de jornada, alineaciones y cuotas de plantilla.'
                            : selectedProProfile === 'federation'
                            ? 'Centraliza licencias federativas, clubes afiliados, actas arbitrales y rankings.'
                            : 'Gestiona inscripciones online, cuadros automáticos, horarios y rankings.'}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          {selectedProProfile === 'team'
                            ? 'Nombre del Equipo'
                            : selectedProProfile === 'federation'
                            ? 'Nombre de la Federación'
                            : 'Nombre del Circuito o Torneo'} *
                        </label>
                        <input
                          type="text"
                          required
                          value={clubName}
                          onChange={(e) => setClubName(e.target.value)}
                          placeholder={selectedProProfile === 'team' ? 'Ej: Equipo Masculino 1ª' : 'Ej: Circuito Regional de Pádel'}
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {selectedProProfile === 'team' ? 'Categoría' : 'Alcance'}
                          </label>
                          <input
                            type="text"
                            value={selectedProProfile === 'team' ? teamCategory : organizerScope}
                            onChange={(e) =>
                              selectedProProfile === 'team'
                                ? setTeamCategory(e.target.value)
                                : setOrganizerScope(e.target.value)
                            }
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Ciudad / Ámbito *
                          </label>
                          <input
                            type="text"
                            required
                            value={clubCity}
                            onChange={(e) => setClubCity(e.target.value)}
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          Plan de Suscripción
                        </label>
                        <select
                          value={selectedPlan}
                          onChange={(e) => setSelectedPlan(e.target.value as typeof selectedPlan)}
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        >
                          <option className="dark:bg-[#1B2B3E] dark:text-white" value="club_base">Plan Esencial (desde 79 €/mes)</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white" value="profesional">Plan Club &amp; Academia (desde 149 €/mes)</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white" value="enterprise">Plan Pro 360 / A medida (desde 249 €/mes)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {ecosystemTrack === 'pro' && selectedProProfile === 'coach' && (
                    <div className="space-y-3.5 text-left">
                      <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-xs">
                        <span className="font-bold text-[#0B1A2D] dark:text-white block mb-0.5">
                          {t('register.coach.headerTitle', 'Perfil Profesional del Entrenador')}
                        </span>
                        <span className="text-slate-600 dark:text-slate-200 text-[11px]">
                          {t('register.coach.headerDesc', 'Información docente para tu cuadrante de clases y alumnos.')}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          {t('register.coach.type', 'Modalidad de Trabajo')}
                        </label>
                        <select
                          value={coachType}
                          onChange={(e) => setCoachType(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        >
                          <option className="dark:bg-[#1B2B3E] dark:text-white">Independiente / Autónomo</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white">En Plantilla de Club Deportivo</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white">Director de Escuela de Pádel</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {t('register.coach.certification', 'Titulación Oficial')}
                          </label>
                          <select
                            value={coachCertification}
                            onChange={(e) => setCoachCertification(e.target.value)}
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          >
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Monitor Nacional FEP</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Entrenador Regional FGP</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Certificación RPT Pádel</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Graduado en CAFYD / TAFAD</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {t('register.coach.experience', 'Experiencia')}
                          </label>
                          <select
                            value={coachExperience}
                            onChange={(e) => setCoachExperience(e.target.value)}
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          >
                            <option className="dark:bg-[#1B2B3E] dark:text-white">1 - 3 años</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">3 - 6 años</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Más de 6 años</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          {t('register.coach.specialty', 'Especialidad Principal')}
                        </label>
                        <select
                          value={coachSpecialty}
                          onChange={(e) => setCoachSpecialty(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        >
                          <option className="dark:bg-[#1B2B3E] dark:text-white">Competición y Perfeccionamiento</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white">Iniciación y Adultos</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white">Menores y Cantera</option>
                          <option className="dark:bg-[#1B2B3E] dark:text-white">Preparación Física y Biomecánica</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {ecosystemTrack === 'pro' && selectedProProfile === 'pro_player' && (
                    <div className="space-y-3.5 text-left">
                      <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-xs">
                        <span className="font-bold text-[#0B1A2D] dark:text-white block mb-0.5">
                          Entorno Profesional del Jugador
                        </span>
                        <span className="text-slate-600 dark:text-slate-200 text-[11px]">
                          Calendario de circuito, acuerdos comerciales, clinics privados y web de marca personal.
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Circuito Principal
                          </label>
                          <select
                            value={proCircuit}
                            onChange={(e) => setProCircuit(e.target.value)}
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          >
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Premier Padel / FIP</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">FIP Tour / A1 Padel</option>
                            <option className="dark:bg-[#1B2B3E] dark:text-white">Circuito Nacional Absoluto</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Categoría / Ranking
                          </label>
                          <input
                            type="text"
                            value={proRanking}
                            onChange={(e) => setProRanking(e.target.value)}
                            className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          Ciudad Base
                        </label>
                        <input
                          type="text"
                          value={clubCity}
                          onChange={(e) => setClubCity(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        />
                      </div>
                    </div>
                  )}

                  {ecosystemTrack === 'player' && (
                    <div className="space-y-3.5 text-left">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                            {t('register.levelEstimated', 'Nivel de Juego Estimado')}
                          </label>
                          <span className="font-mono tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] text-sm">
                            {playLevel.toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="1.0"
                          max="7.0"
                          step="0.25"
                          value={playLevel}
                          onChange={(e) => setPlayLevel(parseFloat(e.target.value))}
                          className="w-full accent-[#0B1A2D] dark:accent-[#B7F229] h-2 bg-slate-200 dark:bg-white/[0.18] rounded-lg cursor-pointer"
                        />
                        <div className="mt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {getLevelLabel(playLevel)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {t('register.dominantHand', 'Mano Dominante')}
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setDominantHand('right')}
                              className={`min-h-[40px] py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                dominantHand === 'right'
                                  ? 'bg-[#0B1A2D] dark:bg-[#B7F229] border-[#0B1A2D] dark:border-[#B7F229] text-white dark:text-[#0B1A2D]'
                                  : 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border-slate-200/90 dark:border-white/[0.22] text-slate-600 dark:text-slate-200 dark:hover:border-white/[0.34]'
                              }`}
                            >
                              {t('register.rightHanded', 'Diestro')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDominantHand('left')}
                              className={`min-h-[40px] py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                dominantHand === 'left'
                                  ? 'bg-[#0B1A2D] dark:bg-[#B7F229] border-[#0B1A2D] dark:border-[#B7F229] text-white dark:text-[#0B1A2D]'
                                  : 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border-slate-200/90 dark:border-white/[0.22] text-slate-600 dark:text-slate-200 dark:hover:border-white/[0.34]'
                              }`}
                            >
                              {t('register.leftHanded', 'Zurdo')}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            {t('register.preferredPosition', 'Posición')}
                          </label>
                          <div className="grid grid-cols-3 gap-1">
                            {(['drive', 'reves', 'both'] as const).map((pos) => (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => setPreferredPosition(pos)}
                                className={`min-h-[40px] py-2 px-1 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                                  preferredPosition === pos
                                    ? 'bg-[#0B1A2D] dark:bg-[#B7F229] border-[#0B1A2D] dark:border-[#B7F229] text-white dark:text-[#0B1A2D]'
                                    : 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border-slate-200/90 dark:border-white/[0.22] text-slate-600 dark:text-slate-200 dark:hover:border-white/[0.34]'
                                }`}
                              >
                                {pos === 'drive' ? 'Drive' : pos === 'reves' ? 'Revés' : 'Ambas'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:hover:border-white/[0.34] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isTeamCaptain}
                            onChange={(e) => setIsTeamCaptain(e.target.checked)}
                            className="mt-1 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                          />
                          <div className="text-xs">
                            <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                              <Trophy className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                              <span>{t('register.captainTitle', 'Habilitar perfil de Capitán de Equipo')}</span>
                            </div>
                            <div className="text-slate-600 dark:text-slate-200 text-[11px] mt-0.5">
                              {t('register.captainDesc', 'Te permite inscribir y gestionar convocatorias para equipos del club.')}
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setRegisterStep(2)}
                      className="w-1/3 min-h-[44px] py-2.5 rounded-full border border-slate-200/90 dark:border-white/[0.24] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] font-semibold text-xs text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-white/[0.16] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t('register.back', 'Atrás')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegisterStep(4)}
                      className={`w-2/3 min-h-[44px] py-2.5 rounded-full font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
                        isClubWhiteLabel
                          ? 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                          : 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                      }`}
                    >
                      <span>{t('register.nextConfirm', 'Siguiente: Confirmación')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {registerStep === 4 && (
                <div key="step-4" className="space-y-4 animate-float-in motion-reduce:animate-none">
                  <div className="p-4 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] space-y-2.5 text-xs text-left">
                    <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{t('register.summaryTitle', 'Resumen de Registro')}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-200 text-[11px] pt-1">
                      <div className="truncate">
                        {t('register.roleLabel', 'Perfil:')}{' '}
                        <strong className="text-[#0B1A2D] dark:text-white">{activeRoleSummaryLabel}</strong>
                      </div>
                      <div className="truncate">
                        {t('register.nameLabel', 'Nombre:')} <strong className="text-[#0B1A2D] dark:text-white">{fullName}</strong>
                      </div>
                      <div className="truncate">
                        {t('register.emailLabel', 'Email:')} <strong className="text-[#0B1A2D] dark:text-white">{email}</strong>
                      </div>
                      <div className="truncate">
                        {t('register.phoneLabel', 'Teléfono:')} <strong className="font-mono tabular-nums text-[#0B1A2D] dark:text-white">{phone}</strong>
                      </div>

                      {ecosystemTrack === 'pro' && isFacilityProfile && (
                        <>
                          <div className="truncate">
                            Entidad: <strong className="text-[#0B1A2D] dark:text-white">{clubName}</strong> ({courtCount} pistas)
                          </div>
                          <div className="truncate">
                            {t('register.planLabel', 'Plan:')}{' '}
                            <strong className="font-mono text-[#0B1A2D] dark:text-[#B7F229]">
                              {selectedPlan === 'club_base'
                                ? 'Esencial'
                                : selectedPlan === 'enterprise'
                                ? 'Pro 360 / A medida'
                                : 'Club & Academia'}
                            </strong>
                          </div>
                        </>
                      )}

                      {ecosystemTrack === 'pro' && (selectedProProfile === 'team' || selectedProProfile === 'organizer' || selectedProProfile === 'federation') && (
                        <>
                          <div className="truncate">
                            Entidad: <strong className="text-[#0B1A2D] dark:text-white">{clubName}</strong>
                          </div>
                          <div className="truncate">
                            Ámbito: <strong className="text-[#0B1A2D] dark:text-white">{clubCity}</strong>
                          </div>
                        </>
                      )}

                      {ecosystemTrack === 'pro' && selectedProProfile === 'coach' && (
                        <>
                          <div className="truncate">
                            {t('register.certLabel', 'Titulación:')} <strong className="text-[#0B1A2D] dark:text-white">{coachCertification}</strong>
                          </div>
                          <div className="truncate">
                            {t('register.expLabel', 'Exp:')} <strong className="text-[#0B1A2D] dark:text-white">{coachExperience}</strong>
                          </div>
                        </>
                      )}

                      {ecosystemTrack === 'pro' && selectedProProfile === 'pro_player' && (
                        <>
                          <div className="truncate">
                            Circuito: <strong className="text-[#0B1A2D] dark:text-white">{proCircuit}</strong>
                          </div>
                          <div className="truncate">
                            Categoría: <strong className="text-[#0B1A2D] dark:text-white">{proRanking}</strong>
                          </div>
                        </>
                      )}

                      {ecosystemTrack === 'player' && (
                        <>
                          <div>
                            {t('register.levelLabel', 'Nivel:')} <strong className="font-mono tabular-nums text-[#0B1A2D] dark:text-white">{playLevel.toFixed(2).replace('.', ',')}</strong>
                          </div>
                          <div>
                            {t('register.posLabel', 'Posición:')} <strong className="font-mono text-[#0B1A2D] dark:text-white">{preferredPosition.toUpperCase()}</strong>
                          </div>
                        </>
                      )}
                    </div>

                    {ecosystemTrack === 'pro' && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-300 pt-2 border-t border-slate-200/80 dark:border-white/[0.14] leading-relaxed">
                        Las suscripciones profesionales incluyen puesta en marcha asistida y migración inicial.
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 pt-1 text-left">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={notifyWhatsapp}
                        onChange={(e) => setNotifyWhatsapp(e.target.checked)}
                        className="mt-0.5 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                      />
                      <span>{t('register.notifyWhatsapp', 'Recibir confirmaciones de reservas y alertas operativas por WhatsApp.')}</span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        required
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="mt-0.5 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                      />
                      <span>
                        {isClubWhiteLabel
                          ? `Acepto los términos de servicio y la política de privacidad de ${currentTenant.name}.`
                          : t('register.acceptTerms', 'Acepto los términos de servicio y la política de privacidad de Setmio.')}
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setRegisterStep(3)}
                      className="w-1/3 min-h-[44px] py-2.5 rounded-full border border-slate-200/90 dark:border-white/[0.24] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] font-semibold text-xs text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-white/[0.16] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t('register.back', 'Atrás')}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !acceptTerms}
                      className={`w-2/3 min-h-[44px] py-2.5 rounded-full font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
                        isClubWhiteLabel
                          ? 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                          : 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                      }`}
                    >
                      {loading ? t('register.submitting', 'Activando Cuenta...') : t('register.submitConfirm', 'Confirmar y Activar Cuenta')}
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.12] text-center text-xs text-slate-600 dark:text-slate-200">
          {mode === 'login' ? (
            <p>
              {t('auth.noAccount', '¿No tienes una cuenta aún?')}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setRegisterStep(1);
                }}
                className={`font-bold hover:underline cursor-pointer ${
                  isClubWhiteLabel
                    ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                    : 'text-[#0B1A2D] dark:text-[#B7F229]'
                }`}
              >
                {t('auth.registerAction', 'Regístrate')}
              </button>
            </p>
          ) : (
            <p>
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`font-bold hover:underline cursor-pointer ${
                  isClubWhiteLabel
                    ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                    : 'text-[#0B1A2D] dark:text-[#B7F229]'
                }`}
              >
                {t('register.already_account', '¿Ya tienes una cuenta? Iniciar Sesión')}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
