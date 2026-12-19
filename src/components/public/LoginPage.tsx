import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { SetmioLogo } from '../common/SetmioLogo';
import { GoogleContinueButton } from './RegisterPage';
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

interface LoginPageProps {
  mode?: 'login' | 'forgot_password';
  onClose?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ mode = 'login', onClose }) => {
  const { loginUser, triggerDemoToast, setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const copy = getPagesCopy(language).login;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [recoverySent, setRecoverySent] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = mode === 'forgot_password' ? copy.forgotPageTitle : copy.loginPageTitle;
    }
    setAuthError(null);
    setRecoverySent(false);
  }, [mode, copy.forgotPageTitle, copy.loginPageTitle]);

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

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const result = await loginUser(email, password);
      if (!result.success) {
        setAuthError(result.error || copy.invalidCredsFallback);
        return;
      }
      onClose?.();
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setRecoverySent(true);
    triggerDemoToast(copy.recoveryToastTitle, copy.recoveryToastDesc, 'success');
  };

  const inputIconClass =
    'w-full min-h-[46px] ps-10 pe-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B]/70 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150';

  return (
    <div className="relative isolate min-h-[100dvh] bg-[#0B1A2D] text-white flex flex-col justify-between overflow-x-clip">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <img
          src="/media/hero.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,26,45,0.88) 0%, rgba(11,26,45,0.84) 55%, rgba(11,26,45,0.96) 100%)',
          }}
        />
      </div>

      <div className="w-full max-w-md mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <button
          type="button"
          onClick={() => navigateRoute('/', 'home')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#B7F229] font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{copy.backHome}</span>
        </button>
      </div>

      <div className="w-full max-w-md mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1 flex items-center justify-center">
        <div className="w-full rounded-3xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/[0.16] shadow-2xl dark:shadow-[0_24px_60px_rgba(3,9,20,0.60)] p-6 sm:p-8 space-y-6 animate-float-in motion-reduce:animate-none">
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
              <SetmioLogo variant="horizontal" size="md" showSubtitle={false} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display">
                {mode === 'forgot_password' ? copy.forgotTitle : copy.loginTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                {mode === 'forgot_password' ? copy.forgotSub : copy.loginSub}
              </p>
            </div>

            {mode === 'login' && (
              <GoogleContinueButton onClick={handleGoogleComingSoon} label={copy.googleBtn} />
            )}
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              {authError}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    className={inputIconClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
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

                <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-[#64748B] dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                    />
                    <span>{copy.rememberMe}</span>
                  </label>

                  <a
                    href="/recuperar-contrasena"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateRoute('/recuperar-contrasena', 'forgot_password');
                    }}
                    className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-2"
                  >
                    {copy.forgotLink}
                  </a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? copy.submittingLogin : copy.submitLogin}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              </button>
            </form>
          ) : recoverySent ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#B7F229] dark:border-[#B7F229]/75 dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex items-start gap-3 text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">
                    {copy.recoverySentTitle}
                  </div>
                  <p className="text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {copy.recoverySentBefore}
                    <strong>{email}</strong>
                    {copy.recoverySentAfter}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateRoute('/login', 'login')}
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0 rtl:rotate-180" />
                <span>{copy.backToAccess}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="recovery-email"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  {copy.recoveryLabel}
                </label>
                <div className="relative">
                  <Mail className="absolute start-3.5 top-3.5 w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <input
                    id="recovery-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    className={inputIconClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{copy.recoverySubmit}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              </button>

              <div className="text-center">
                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateRoute('/login', 'login');
                  }}
                  className="text-xs font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-2"
                >
                  {copy.backToAccess}
                </a>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.12] text-center text-xs text-[#64748B] dark:text-slate-200">
            {copy.noAccount}{' '}
            <button
              type="button"
              onClick={() => navigateRoute('/registro/paso-1', 'register_step_1')}
              className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
            >
              {copy.registerLink}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
