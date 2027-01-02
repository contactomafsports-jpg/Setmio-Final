import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  GraduationCap,
  Landmark,
  Lock,
  Mail,
  Medal,
  Phone,
  Trophy,
  User,
  Users,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { SetmioLogo } from '../common/SetmioLogo';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { EcosystemTrack, OnboardingRole, ProProfileId } from './AuthModal';
import { getPagesCopy } from '../../locales/corporate';

function withPreservedLang(path: string): string {
  if (typeof window === 'undefined') return path;
  const currentLang = new URLSearchParams(window.location.search).get('lang');
  if (!currentLang) return path;
  const [pathname, existingQs] = path.split('?');
  const params = new URLSearchParams(existingQs || '');
  if (!params.has('lang')) {
    params.set('lang', currentLang);
  }
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

const REGISTER_DRAFT_KEY = 'setmio_register_draft_v1';

interface RegisterDraft {
  ecosystemTrack: EcosystemTrack;
  selectedProProfile: ProProfileId | '';
  selectedRole: OnboardingRole;
  urlPlan: string | null;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  clubName: string;
  courtCount: number;
  clubCity: string;
  selectedPlan: 'club_base' | 'profesional' | 'enterprise';
  needDomotica: boolean;
  teamCategory: string;
  organizerScope: string;
  proCircuit: string;
  proRanking: string;
  coachType: string;
  coachCertification: string;
  coachExperience: string;
  coachSpecialty: string;
  playLevel: number;
  dominantHand: 'right' | 'left';
  preferredPosition: 'drive' | 'reves' | 'both';
  isTeamCaptain: boolean;
  notifyWhatsapp: boolean;
  acceptTerms: boolean;
}

const DEFAULT_DRAFT: RegisterDraft = {
  ecosystemTrack: 'pro',
  selectedProProfile: '',
  selectedRole: 'club_admin',
  urlPlan: null,
  fullName: '',
  email: '',
  phone: '',
  password: '',
  clubName: '',
  courtCount: 4,
  clubCity: '',
  selectedPlan: 'profesional',
  needDomotica: true,
  teamCategory: '1ª Categoría / Liga Interclubes',
  organizerScope: 'Circuito Autonómico / 4+ sedes',
  proCircuit: 'Premier Padel / FIP',
  proRanking: 'Top 100 · Cuadro Final',
  coachType: 'Independiente / Autónomo',
  coachCertification: 'Monitor Nacional FEP',
  coachExperience: '3 - 6 años',
  coachSpecialty: 'Competición y Perfeccionamiento',
  playLevel: 3.5,
  dominantHand: 'right',
  preferredPosition: 'reves',
  isTeamCaptain: false,
  notifyWhatsapp: false,
  acceptTerms: false,
};

function loadRegisterDraft(): RegisterDraft {
  if (typeof window === 'undefined') return DEFAULT_DRAFT;
  try {
    const raw = window.sessionStorage.getItem(REGISTER_DRAFT_KEY);
    if (!raw) return DEFAULT_DRAFT;
    return { ...DEFAULT_DRAFT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_DRAFT;
  }
}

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

export const GoogleGLogo: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const GoogleContinueButton: React.FC<{ onClick: () => void; label?: string }> = ({
  onClick,
  label = 'Continuar con Google · Próximamente',
}) => (
  <button
    type="button"
    aria-disabled="true"
    onClick={onClick}
    className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-white text-[#0B1A2D] border border-[#E5E7EB] opacity-75 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2.5 cursor-not-allowed transition-opacity"
  >
    <GoogleGLogo />
    <span>{label}</span>
  </button>
);

export const RegisterPage: React.FC<{ step: 1 | 2 | 3 | 4; onClose?: () => void }> = ({
  step,
  onClose,
}) => {
  const {
    currentTenant,
    switchUserRole,
    triggerDemoToast,
    setCurrentView,
    setPublicPage,
  } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const copy = getPagesCopy(language).register;

  const localizedProProfiles = PRO_PROFILES.map((base) => {
    const localized = copy.proProfiles.find((item) => item.id === base.id);
    return {
      ...base,
      title: localized?.title ?? base.title,
      desc: localized?.desc ?? base.desc,
    };
  });

  const [draft, setDraft] = useState<RegisterDraft>(loadRegisterDraft);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const updateDraft = (patch: Partial<RegisterDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(REGISTER_DRAFT_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = copy.pageTitleTemplate.replace('{step}', String(step));
    }
  }, [step, copy.pageTitleTemplate]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const trackParam = params.get('track');
    const planParam = params.get('plan');

    if (trackParam === 'player' || planParam === 'player' || planParam === 'jugador') {
      updateDraft({
        urlPlan: null,
        ecosystemTrack: 'player',
        selectedRole: 'player',
      });
      return;
    }

    if (planParam) {
      if (planParam === 'coach') {
        updateDraft({
          urlPlan: planParam,
          ecosystemTrack: 'pro',
          selectedProProfile: 'coach',
          selectedRole: 'coach',
        });
      } else {
        const mappedPlan: 'club_base' | 'profesional' | 'enterprise' =
          planParam === 'club_base' || planParam === 'club' || planParam === 'esencial'
            ? 'club_base'
            : planParam === 'enterprise' || planParam === 'pro' || planParam === 'pro_360'
            ? 'enterprise'
            : 'profesional';
        updateDraft({
          urlPlan: planParam,
          ecosystemTrack: 'pro',
          selectedPlan: mappedPlan,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    const stepPages = {
      1: 'register_step_1',
      2: 'register_step_2',
      3: 'register_step_3',
      4: 'register_step_4',
    } as const;
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', withPreservedLang(`/registro/paso-${nextStep}`));
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setPublicPage(stepPages[nextStep]);
  };

  const navigateRoute = (path: string, page: Parameters<typeof setPublicPage>[0]) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', withPreservedLang(path));
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setPublicPage(page);
  };

  const handleGoogleComingSoon = () => {
    triggerDemoToast(copy.googleToastTitle, copy.googleToastDesc, 'info');
  };

  const handleSelectTrack = (track: EcosystemTrack) => {
    if (track === 'player') {
      updateDraft({ ecosystemTrack: 'player', selectedRole: 'player' });
    } else {
      const profile = localizedProProfiles.find((p) => p.id === draft.selectedProProfile);
      updateDraft({
        ecosystemTrack: 'pro',
        selectedRole: profile ? profile.mappedRole : 'club_admin',
      });
    }
  };

  const activeProOption =
    localizedProProfiles.find((p) => p.id === draft.selectedProProfile) || null;

  const activeRoleSummaryLabel =
    draft.ecosystemTrack === 'player'
      ? copy.playerSummaryLabel
      : activeProOption
      ? `Setmio Pro · ${activeProOption.title}`
      : copy.proUnselectedSummaryLabel;

  const isFacilityProfile =
    draft.selectedProProfile === 'club' ||
    draft.selectedProProfile === 'academy' ||
    draft.selectedProProfile === 'council';

  const isStep1Valid =
    draft.ecosystemTrack === 'player' ||
    (draft.ecosystemTrack === 'pro' && draft.selectedProProfile !== '');

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim());
  const isPhoneValid = draft.phone.replace(/\D/g, '').length >= 7;

  const isStep2Valid =
    draft.fullName.trim().length > 0 &&
    isEmailValid &&
    isPhoneValid &&
    draft.password.trim().length >= 6;

  const requiresEntityFields =
    draft.ecosystemTrack === 'pro' &&
    (isFacilityProfile ||
      draft.selectedProProfile === 'team' ||
      draft.selectedProProfile === 'organizer' ||
      draft.selectedProProfile === 'federation');

  const isStep3Valid =
    !requiresEntityFields ||
    (draft.clubName.trim().length > 0 && draft.clubCity.trim().length > 0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (step > 1 && !isStep1Valid) {
      window.history.replaceState({}, '', withPreservedLang('/registro/paso-1'));
      setPublicPage('register_step_1');
      return;
    }
    if (step > 2 && !isStep2Valid) {
      window.history.replaceState({}, '', withPreservedLang('/registro/paso-2'));
      setPublicPage('register_step_2');
      return;
    }
    if (step > 3 && !isStep3Valid) {
      window.history.replaceState({}, '', withPreservedLang('/registro/paso-3'));
      setPublicPage('register_step_3');
    }
  }, [step, isStep1Valid, isStep2Valid, isStep3Valid, setPublicPage]);

  const getPasswordStrength = (pw: string) => {
    if (!pw) return { score: 0, label: copy.passStrength.empty };
    if (pw.length < 6) return { score: 1, label: copy.passStrength.short };
    let variety = 0;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) variety += 1;
    if (/\d/.test(pw)) variety += 1;
    if (/[^a-zA-Z0-9]/.test(pw) || pw.length >= 10) variety += 1;
    if (variety >= 2) return { score: 3, label: copy.passStrength.strong };
    return { score: 2, label: copy.passStrength.medium };
  };

  const passwordStrength = getPasswordStrength(draft.password);

  const getLevelLabel = (level: number) => {
    if (level < 2.5) return copy.step3.levelLabels.beginner;
    if (level < 3.5) return copy.step3.levelLabels.intermediateLow;
    if (level < 4.5) return copy.step3.levelLabels.intermediateHigh;
    if (level < 5.5) return copy.step3.levelLabels.competition;
    return copy.step3.levelLabels.pro;
  };

  const handleStepContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (step === 1) {
      if (!isStep1Valid) {
        triggerDemoToast(
          copy.warnings.selectProfileTitle,
          copy.warnings.selectProfileDesc,
          'warning'
        );
        return;
      }
      goToStep(2);
      return;
    }

    if (step === 2) {
      if (!isStep2Valid) {
        triggerDemoToast(
          copy.warnings.fillFieldsTitle,
          copy.warnings.fillFieldsDesc,
          'warning'
        );
        return;
      }
      goToStep(3);
      return;
    }

    if (step === 3) {
      if (!isStep3Valid) {
        triggerDemoToast(
          copy.warnings.entityFieldsTitle,
          copy.warnings.entityFieldsDesc,
          'warning'
        );
        return;
      }
      goToStep(4);
      return;
    }

    // Step 4: Final submission
    if (!draft.acceptTerms) {
      triggerDemoToast(
        copy.warnings.termsTitle,
        copy.warnings.termsDesc,
        'warning'
      );
      return;
    }

    void submitRegistration();
  };

  const submitRegistration = async () => {
    setLoading(true);
    setAuthError(null);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signUp({
          email: draft.email,
          password: draft.password,
          options: {
            data: {
              full_name: draft.fullName,
              tenant_id: currentTenant.id,
              role:
                draft.selectedRole === 'club_admin'
                  ? 'ADMIN'
                  : draft.selectedRole === 'coach'
                  ? 'COACH'
                  : 'PLAYER',
              ecosystem_track: draft.ecosystemTrack,
              pro_profile:
                draft.ecosystemTrack === 'pro' ? draft.selectedProProfile : 'player',
              play_level: draft.playLevel,
              dominant_hand: draft.dominantHand,
              preferred_position: draft.preferredPosition,
              phone: draft.phone,
              club_name: draft.clubName,
              court_count: draft.courtCount,
              plan: draft.selectedPlan,
            },
          },
        });
        if (error) throw error;
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem(REGISTER_DRAFT_KEY);
        }
        triggerDemoToast(copy.success.supabaseTitle, copy.success.supabaseDesc, 'success');
        if (onClose) onClose();
        else navigateRoute('/', 'home');
      } catch (err: unknown) {
        const message = (err as Error)?.message || copy.warnings.authErrorFallback;
        setAuthError(message);
        triggerDemoToast(copy.warnings.authErrorTitle, message, 'warning');
      } finally {
        setLoading(false);
      }
    } else {
      window.setTimeout(() => {
        setLoading(false);
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem(REGISTER_DRAFT_KEY);
        }
        if (draft.ecosystemTrack === 'player' || draft.selectedRole === 'player') {
          switchUserRole('PLAYER');
          setCurrentView('player');
          triggerDemoToast(
            copy.success.playerTitle,
            copy.success.playerDescTemplate.replace('{name}', draft.fullName),
            'success'
          );
        } else if (draft.selectedRole === 'coach') {
          switchUserRole('COACH');
          setCurrentView('coach');
          triggerDemoToast(
            copy.success.coachTitle,
            copy.success.coachDescTemplate
              .replace('{name}', draft.fullName)
              .replace('{target}', activeProOption?.title || 'Setmio Pro'),
            'success'
          );
        } else {
          switchUserRole('TENANT_ADMIN');
          setCurrentView('admin');
          triggerDemoToast(
            copy.success.adminTitle,
            copy.success.adminDescTemplate.replace(
              '{target}',
              draft.clubName || activeProOption?.title || 'Setmio Pro'
            ),
            'success'
          );
        }
      }, 450);
    }
  };

  const stepHeading = copy.headings[step];

  const inputClass =
    'w-full min-h-[46px] px-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B]/70 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150';

  const inputIconClass =
    'w-full min-h-[46px] ps-10 pe-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B]/70 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150';

  const progressWidth = `${step * 25}%`;

  return (
    <div className="relative isolate min-h-[100dvh] bg-[#0B1A2D] text-white flex flex-col justify-between overflow-x-clip">
      {/* Real Padel Background + Dark Veil */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <img
          src="/media/setmio-pro-fondo.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,26,45,0.88) 0%, rgba(11,26,45,0.82) 55%, rgba(11,26,45,0.96) 100%)',
          }}
        />
      </div>

      {/* Top App Progress Header */}
      <div className="w-full max-w-xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-3">
        <div className="flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => navigateRoute('/', 'home')}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#B7F229] font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{copy.backHome}</span>
          </button>
          <span className="font-semibold text-[#B7F229] tabular-nums">
            {copy.stepCounterTemplate.replace('{step}', String(step))}
          </span>
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={4}
        >
          <div
            className="h-full rounded-full bg-[#B7F229] transition-[width] duration-300 ease-out"
            style={{ width: progressWidth }}
          />
        </div>
      </div>

      {/* Centered Mobile-App Card */}
      <div className="w-full max-w-xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 flex items-center justify-center">
        <form
          onSubmit={handleStepContinue}
          className="w-full rounded-3xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/[0.16] shadow-2xl dark:shadow-[0_24px_60px_rgba(3,9,20,0.60)] p-6 sm:p-8 space-y-6 animate-float-in motion-reduce:animate-none"
        >
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
              <SetmioLogo variant="horizontal" size="md" showSubtitle={false} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display">
                {stepHeading.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed max-w-md mx-auto">
                {stepHeading.subtitle}
              </p>
            </div>

            <GoogleContinueButton onClick={handleGoogleComingSoon} label={copy.googleBtn} />
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              {authError}
            </div>
          )}

          {/* STEP 1: Role / Ecosystem */}
          {step === 1 && (
            <div className="space-y-4">
              {draft.urlPlan && (
                <div className="p-3 rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#0B1A2D]/25 dark:border-[#B7F229]/55 text-xs text-[#0B1A2D] dark:text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>
                    {copy.urlPlanRefLabel}{' '}
                    <strong>
                      {draft.urlPlan === 'esencial' ||
                      draft.urlPlan === 'club_base' ||
                      draft.urlPlan === 'coach'
                        ? copy.planNames.essential
                        : draft.urlPlan === 'pro' ||
                          draft.urlPlan === 'pro_360' ||
                          draft.urlPlan === 'enterprise'
                        ? copy.planNames.pro
                        : copy.planNames.club}
                    </strong>
                  </span>
                </div>
              )}

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-300">
                  {copy.ecosystemLabel}
                </span>
                <div role="tablist" aria-label={copy.ecosystemAria} className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={draft.ecosystemTrack === 'pro'}
                    onClick={() => handleSelectTrack('pro')}
                    className={`p-3.5 rounded-2xl border text-start transition-colors duration-150 cursor-pointer ${
                      draft.ecosystemTrack === 'pro'
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-white/[0.20] dark:hover:border-white/[0.35]'
                    }`}
                  >
                    <div className="text-sm font-extrabold font-display">{copy.proTitle}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        draft.ecosystemTrack === 'pro'
                          ? 'text-slate-300 dark:text-[#0B1A2D]/85'
                          : 'text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {copy.proDesc}
                    </div>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={draft.ecosystemTrack === 'player'}
                    onClick={() => handleSelectTrack('player')}
                    className={`p-3.5 rounded-2xl border text-start transition-colors duration-150 cursor-pointer ${
                      draft.ecosystemTrack === 'player'
                        ? 'bg-[#0B1A2D] text-white border-[#8B5CF6] dark:bg-[#8B5CF6] dark:text-white dark:border-[#8B5CF6]'
                        : 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-white/[0.20] dark:hover:border-white/[0.35]'
                    }`}
                  >
                    <div className="text-sm font-extrabold font-display">{copy.playerTitle}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        draft.ecosystemTrack === 'player'
                          ? 'text-slate-200 dark:text-white/90'
                          : 'text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {copy.playerDesc}
                    </div>
                  </button>
                </div>
              </div>

              {draft.ecosystemTrack === 'pro' ? (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="reg-pro-profile"
                      className="block text-xs font-bold text-[#0B1A2D] dark:text-white mb-1.5"
                    >
                      {copy.profileSelectLabel}
                    </label>
                    <div className="relative">
                      <select
                        id="reg-pro-profile"
                        required
                        value={draft.selectedProProfile}
                        onChange={(e) => {
                          const selectedId = e.target.value as ProProfileId | '';
                          const found = localizedProProfiles.find((p) => p.id === selectedId);
                          updateDraft({
                            ecosystemTrack: 'pro',
                            selectedProProfile: selectedId,
                            selectedRole: found ? found.mappedRole : 'club_admin',
                          });
                        }}
                        className={`${inputClass} appearance-none pe-10 cursor-pointer`}
                      >
                        <option value="" className="dark:bg-[#1B2B3E] dark:text-white">{copy.profileSelectPlaceholder}</option>
                        {localizedProProfiles.map((profile) => (
                          <option key={profile.id} value={profile.id} className="dark:bg-[#1B2B3E] dark:text-white">
                            {profile.title}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-slate-300"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {activeProOption ? (
                    <div className="p-3.5 rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#0B1A2D]/20 dark:border-[#B7F229]/45 dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-[#B7F229] dark:text-[#0B1A2D] flex items-center justify-center shrink-0">
                        <activeProOption.icon className="w-4 h-4" />
                      </div>
                      <div className="text-xs space-y-0.5 min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white">
                          {activeProOption.title}
                        </div>
                        <p className="text-[#64748B] dark:text-slate-200 leading-relaxed">
                          {activeProOption.desc}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#64748B] dark:text-slate-300 px-1">
                      {copy.profileHelperText}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#8B5CF6]/45 dark:border-[#8B5CF6]/65 dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {copy.playerCardTitle}
                    </div>
                    <p className="text-[#64748B] dark:text-slate-200 leading-relaxed">
                      {copy.playerCardDesc}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Account Credentials */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] px-4 py-2.5 text-xs border border-[#E5E7EB] dark:border-white/[0.20]">
                <span>
                  {copy.profileBarPrefix} <strong>{activeRoleSummaryLabel}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  {copy.changeBtn}
                </button>
              </div>

              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.nameLabel}
                </label>
                <div className="relative">
                  <User className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={draft.fullName}
                    onChange={(e) => updateDraft({ fullName: e.target.value })}
                    placeholder={copy.namePlaceholder}
                    className={inputIconClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={draft.email}
                    onChange={(e) => updateDraft({ email: e.target.value })}
                    placeholder={copy.emailPlaceholder}
                    className={inputIconClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.phoneLabel}
                </label>
                <div className="relative">
                  <Phone className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={draft.phone}
                    onChange={(e) => updateDraft({ phone: e.target.value })}
                    placeholder={copy.phonePlaceholder}
                    className={inputIconClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={draft.password}
                    onChange={(e) => updateDraft({ password: e.target.value })}
                    placeholder={copy.passwordPlaceholder}
                    className="w-full min-h-[46px] ps-10 pe-11 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B]/70 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? copy.hidePasswordAria : copy.showPasswordAria}
                    className="absolute end-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="mt-2 space-y-1.5 px-1">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 2, 3].map((bar) => (
                      <span
                        key={bar}
                        className={`h-1.5 rounded-full transition-colors duration-200 ${
                          passwordStrength.score >= bar
                            ? passwordStrength.score === 3
                              ? 'bg-[#B7F229]'
                              : passwordStrength.score === 2
                              ? 'bg-[#0B1A2D] dark:bg-white/80'
                              : 'bg-[#64748B] dark:bg-slate-400'
                            : 'bg-[#E5E7EB] dark:bg-white/[0.16]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-300">
                    {passwordStrength.label}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Profile Configuration */}
          {step === 3 && (
            <div className="space-y-4">
              {draft.ecosystemTrack === 'pro' && isFacilityProfile && (
                <>
                  <div>
                    <label
                      htmlFor="reg-club-name"
                      className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                    >
                      {draft.selectedProProfile === 'academy'
                        ? copy.step3.academyNameLabel
                        : draft.selectedProProfile === 'council'
                        ? copy.step3.councilNameLabel
                        : copy.step3.clubNameLabel}
                    </label>
                    <input
                      id="reg-club-name"
                      type="text"
                      required
                      value={draft.clubName}
                      onChange={(e) => updateDraft({ clubName: e.target.value })}
                      placeholder={copy.step3.clubNamePlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-courts"
                        className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                      >
                        {copy.step3.courtsLabel}
                      </label>
                      <select
                        id="reg-courts"
                        value={draft.courtCount}
                        onChange={(e) =>
                          updateDraft({ courtCount: parseInt(e.target.value, 10) || 4 })
                        }
                        className={inputClass}
                      >
                        {[2, 4, 6, 8].map((n) => (
                          <option key={n} value={n} className="dark:bg-[#1B2B3E] dark:text-white">
                            {copy.step3.courtOptionSingleTemplate.replace('{n}', String(n))}
                          </option>
                        ))}
                        <option value={12} className="dark:bg-[#1B2B3E] dark:text-white">{copy.step3.courtOptionPlus}</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-city"
                        className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                      >
                        {copy.step3.cityLabel}
                      </label>
                      <input
                        id="reg-city"
                        type="text"
                        required
                        value={draft.clubCity}
                        onChange={(e) => updateDraft({ clubCity: e.target.value })}
                        placeholder={copy.step3.cityPlaceholder}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs p-3.5 rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]">
                    <input
                      type="checkbox"
                      checked={draft.needDomotica}
                      onChange={(e) => updateDraft({ needDomotica: e.target.checked })}
                      className="mt-0.5 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                    />
                    <span className="text-[#64748B] dark:text-slate-200 leading-relaxed">
                      <strong className="text-[#0B1A2D] dark:text-white block">
                        {copy.step3.domoticaTitle}
                      </strong>
                      {copy.step3.domoticaDesc}
                    </span>
                  </label>
                </>
              )}

              {draft.ecosystemTrack === 'pro' &&
                (draft.selectedProProfile === 'team' ||
                  draft.selectedProProfile === 'organizer' ||
                  draft.selectedProProfile === 'federation') && (
                  <>
                    <div>
                      <label
                        htmlFor="reg-entity-name"
                        className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                      >
                        {draft.selectedProProfile === 'team'
                          ? copy.step3.teamNameLabel
                          : draft.selectedProProfile === 'federation'
                          ? copy.step3.federationNameLabel
                          : copy.step3.organizerNameLabel}
                      </label>
                      <input
                        id="reg-entity-name"
                        type="text"
                        required
                        value={draft.clubName}
                        onChange={(e) => updateDraft({ clubName: e.target.value })}
                        placeholder={copy.step3.entityPlaceholder}
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="reg-scope"
                          className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                        >
                          {draft.selectedProProfile === 'team'
                            ? copy.step3.categoryLabel
                            : copy.step3.scopeLabel}
                        </label>
                        <input
                          id="reg-scope"
                          type="text"
                          value={
                            draft.selectedProProfile === 'team'
                              ? draft.teamCategory
                              : draft.organizerScope
                          }
                          onChange={(e) =>
                            draft.selectedProProfile === 'team'
                              ? updateDraft({ teamCategory: e.target.value })
                              : updateDraft({ organizerScope: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-org-city"
                          className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                        >
                          {copy.step3.cityScopeLabel}
                        </label>
                        <input
                          id="reg-org-city"
                          type="text"
                          required
                          value={draft.clubCity}
                          onChange={(e) => updateDraft({ clubCity: e.target.value })}
                          placeholder={copy.step3.cityScopePlaceholder}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </>
                )}

              {draft.ecosystemTrack === 'pro' && draft.selectedProProfile === 'coach' && (
                <>
                  <div>
                    <label
                      htmlFor="reg-coach-type"
                      className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                    >
                      {copy.step3.coachModeLabel}
                    </label>
                    <select
                      id="reg-coach-type"
                      value={draft.coachType}
                      onChange={(e) => updateDraft({ coachType: e.target.value })}
                      className={inputClass}
                    >
                      {[
                        'Independiente / Autónomo',
                        'En Plantilla de Club Deportivo',
                        'Director de Escuela de Pádel',
                      ].map((val, idx) => (
                        <option key={val} value={val} className="dark:bg-[#1B2B3E] dark:text-white">
                          {copy.step3.coachModes[idx] ?? val}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-coach-cert"
                        className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                      >
                        {copy.step3.coachCertLabel}
                      </label>
                      <select
                        id="reg-coach-cert"
                        value={draft.coachCertification}
                        onChange={(e) => updateDraft({ coachCertification: e.target.value })}
                        className={inputClass}
                      >
                        {[
                          'Monitor Nacional FEP',
                          'Entrenador Regional',
                          'Graduado en CAFYD / TAFAD',
                        ].map((val, idx) => (
                          <option key={val} value={val} className="dark:bg-[#1B2B3E] dark:text-white">
                            {copy.step3.coachCerts[idx] ?? val}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="reg-coach-exp"
                        className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                      >
                        {copy.step3.coachExpLabel}
                      </label>
                      <select
                        id="reg-coach-exp"
                        value={draft.coachExperience}
                        onChange={(e) => updateDraft({ coachExperience: e.target.value })}
                        className={inputClass}
                      >
                        {['1 - 3 años', '3 - 6 años', 'Más de 6 años'].map((val, idx) => (
                          <option key={val} value={val} className="dark:bg-[#1B2B3E] dark:text-white">
                            {copy.step3.coachExps[idx] ?? val}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {draft.ecosystemTrack === 'pro' && draft.selectedProProfile === 'pro_player' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-circuit"
                      className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                    >
                      {copy.step3.proCircuitLabel}
                    </label>
                    <select
                      id="reg-circuit"
                      value={draft.proCircuit}
                      onChange={(e) => updateDraft({ proCircuit: e.target.value })}
                      className={inputClass}
                    >
                      {[
                        'Premier Padel / FIP',
                        'FIP Tour / A1 Padel',
                        'Circuito Nacional Absoluto',
                      ].map((val, idx) => (
                        <option key={val} value={val} className="dark:bg-[#1B2B3E] dark:text-white">
                          {copy.step3.proCircuits[idx] ?? val}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="reg-ranking"
                      className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                    >
                      {copy.step3.proRankingLabel}
                    </label>
                    <input
                      id="reg-ranking"
                      type="text"
                      value={draft.proRanking}
                      onChange={(e) => updateDraft({ proRanking: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {draft.ecosystemTrack === 'player' && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5 text-xs">
                      <label
                        htmlFor="reg-level"
                        className="font-semibold text-[#0B1A2D] dark:text-slate-200"
                      >
                        {copy.step3.playerLevelLabel}
                      </label>
                      <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                        {draft.playLevel.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <input
                      id="reg-level"
                      type="range"
                      min="1.0"
                      max="7.0"
                      step="0.25"
                      value={draft.playLevel}
                      onChange={(e) => updateDraft({ playLevel: parseFloat(e.target.value) })}
                      className="w-full accent-[#8B5CF6] h-2 bg-[#E5E7EB] dark:bg-white/[0.18] rounded-full cursor-pointer"
                    />
                    <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-300">
                      {getLevelLabel(draft.playLevel)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                        {copy.step3.handLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => updateDraft({ dominantHand: 'right' })}
                          className={`min-h-[42px] px-3 rounded-full text-xs font-semibold border cursor-pointer ${
                            draft.dominantHand === 'right'
                              ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                              : 'border-[#E5E7EB] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] dark:border-white/[0.22] text-[#64748B] dark:text-slate-200'
                          }`}
                        >
                          {copy.step3.handRight}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDraft({ dominantHand: 'left' })}
                          className={`min-h-[42px] px-3 rounded-full text-xs font-semibold border cursor-pointer ${
                            draft.dominantHand === 'left'
                              ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                              : 'border-[#E5E7EB] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] dark:border-white/[0.22] text-[#64748B] dark:text-slate-200'
                          }`}
                        >
                          {copy.step3.handLeft}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                        {copy.step3.positionLabel}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['drive', 'reves', 'both'] as const).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => updateDraft({ preferredPosition: pos })}
                            className={`min-h-[42px] px-2 rounded-full text-xs font-semibold border cursor-pointer ${
                              draft.preferredPosition === pos
                                ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                                : 'border-[#E5E7EB] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] dark:border-white/[0.22] text-[#64748B] dark:text-slate-200'
                            }`}
                          >
                            {pos === 'drive'
                              ? copy.step3.posDrive
                              : pos === 'reves'
                              ? copy.step3.posReves
                              : copy.step3.posBoth}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Summary & Confirmation */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] space-y-2.5 text-xs">
                <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{copy.step4.summaryTitle}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#64748B] dark:text-slate-200 pt-1">
                  <div>
                    {copy.step4.profileLabel} <strong className="text-[#0B1A2D] dark:text-white">{activeRoleSummaryLabel}</strong>
                  </div>
                  <div>
                    {copy.step4.nameLabel} <strong className="text-[#0B1A2D] dark:text-white">{draft.fullName || copy.step4.pendingValue}</strong>
                  </div>
                  <div>
                    {copy.step4.emailLabel} <strong className="text-[#0B1A2D] dark:text-white">{draft.email || copy.step4.pendingValue}</strong>
                  </div>
                  <div>
                    {copy.step4.phoneLabel} <strong className="text-[#0B1A2D] dark:text-white">{draft.phone || copy.step4.pendingValue}</strong>
                  </div>
                  {draft.ecosystemTrack === 'pro' && draft.clubName && (
                    <div>
                      {copy.step4.entityLabel} <strong className="text-[#0B1A2D] dark:text-white">{draft.clubName}</strong>
                    </div>
                  )}
                  {draft.ecosystemTrack === 'pro' && draft.clubCity && (
                    <div>
                      {copy.step4.cityLabel} <strong className="text-[#0B1A2D] dark:text-white">{draft.clubCity}</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 text-xs text-[#64748B] dark:text-slate-200">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.notifyWhatsapp}
                    onChange={(e) => updateDraft({ notifyWhatsapp: e.target.checked })}
                    className="mt-0.5 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                  />
                  <span>{copy.step4.whatsappOptIn}</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={draft.acceptTerms}
                    onChange={(e) => updateDraft({ acceptTerms: e.target.checked })}
                    className="mt-0.5 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                  />
                  <span>
                    {copy.step4.acceptPre}
                    <a
                      href="/legal?tab=terms"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateRoute('/legal?tab=terms', 'legal');
                      }}
                      className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] underline underline-offset-2"
                    >
                      {copy.step4.termsLink}
                    </a>
                    {copy.step4.acceptMid}
                    <a
                      href="/legal?tab=privacy"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateRoute('/legal?tab=privacy', 'legal');
                      }}
                      className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] underline underline-offset-2"
                    >
                      {copy.step4.privacyLink}
                    </a>
                    {copy.step4.acceptPost}
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="sticky bottom-0 z-10 -mx-6 sm:mx-0 px-6 sm:px-0 py-3.5 sm:py-0 sm:pt-2 bg-white/95 dark:bg-[#19283B]/95 sm:bg-transparent sm:dark:bg-transparent backdrop-blur-sm sm:backdrop-blur-none border-t border-[#E5E7EB] dark:border-white/[0.14] sm:border-t-0 rounded-b-3xl sm:rounded-none flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => goToStep((step - 1) as 1 | 2 | 3)}
                className="w-1/3 min-h-[46px] px-4 py-2.5 rounded-full border-2 border-[#E5E7EB] dark:border-white/[0.24] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] font-semibold text-xs sm:text-sm text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0 rtl:rotate-180" />
                <span>{copy.backBtn}</span>
              </button>
            )}

            <button
              type="submit"
              disabled={loading || (step === 4 && !draft.acceptTerms)}
              className={`${
                step > 1 ? 'w-2/3' : 'w-full'
              } min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60`}
            >
              <span>
                {step === 4
                  ? loading
                    ? copy.submittingBtn
                    : copy.submitBtn
                  : copy.continueBtn}
              </span>
              {step === 4 ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              )}
            </button>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.12] text-center text-xs text-[#64748B] dark:text-slate-200">
            {copy.alreadyAccount}{' '}
            <button
              type="button"
              onClick={() => navigateRoute('/login', 'login')}
              className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
            >
              {copy.accessBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
