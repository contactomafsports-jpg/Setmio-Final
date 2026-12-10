import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SetmioLogo } from '../common/SetmioLogo';
import { GoogleContinueButton } from './RegisterPage';

interface LoginPageProps {
  mode?: 'login' | 'forgot_password';
  onClose?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ mode = 'login', onClose }) => {
  const { loginUser, triggerDemoToast, setPublicPage, t } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [recoverySent, setRecoverySent] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title =
        mode === 'forgot_password'
          ? 'Recuperar contraseña — Setmio'
          : 'Acceso usuarios — Setmio';
    }
    setAuthError(null);
    setRecoverySent(false);
  }, [mode]);

  const navigateRoute = (path: string, page: Parameters<typeof setPublicPage>[0]) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setPublicPage(page);
  };

  const handleGoogleComingSoon = () => {
    triggerDemoToast('Google', 'El inicio con Google llegará próximamente', 'info');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const result = await loginUser(email, password);
      if (!result.success) {
        setAuthError(result.error || 'Error de autenticación. Verifica tus credenciales.');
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
    triggerDemoToast(
      'Solicitud enviada',
      'Si existe una cuenta asociada a ese correo, recibirás las instrucciones para restablecer tu contraseña.',
      'success'
    );
  };

  const inputIconClass =
    'w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B]/70 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150';

  return (
    <div className="relative isolate min-h-[calc(100dvh-4rem)] bg-[#0B1A2D] text-white flex flex-col justify-between overflow-x-clip">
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
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Volver a Inicio</span>
        </button>
      </div>

      <div className="w-full max-w-md mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1 flex items-center justify-center">
        <div className="w-full rounded-3xl bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl p-6 sm:p-8 space-y-6 animate-float-in motion-reduce:animate-none">
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
              <SetmioLogo variant="horizontal" size="md" showSubtitle={false} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display">
                {mode === 'forgot_password'
                  ? 'Recuperar contraseña'
                  : t('auth.titleLogin', 'Acceso Usuarios Setmio')}
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                {mode === 'forgot_password'
                  ? 'Introduce el correo electrónico de tu cuenta y te enviaremos un enlace para restablecer tu acceso.'
                  : t(
                      'auth.subtitleLogin',
                      'Accede a tus reservas, partidas abiertas, torneos y panel de gestión'
                    )}
              </p>
            </div>

            {mode === 'login' && <GoogleContinueButton onClick={handleGoogleComingSoon} />}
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
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-[#64748B]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className={inputIconClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-[#64748B]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B]/70 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-[#64748B] dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-[#0B1A2D]"
                    />
                    <span>Recordarme</span>
                  </label>

                  <a
                    href="/recuperar-contrasena"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateRoute('/recuperar-contrasena', 'forgot_password');
                    }}
                    className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-2"
                  >
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? 'Iniciando sesión...' : 'Entrar a mi Cuenta'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </form>
          ) : recoverySent ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-[#B7F229] flex items-start gap-3 text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">
                    Instrucciones enviadas
                  </div>
                  <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                    Si hay una cuenta vinculada a <strong>{email}</strong>, recibirás un correo con el enlace para restablecer tu contraseña.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateRoute('/login', 'login')}
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Volver a Acceso</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="recovery-email"
                  className="block text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5"
                >
                  Correo electrónico de tu cuenta
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-[#64748B]" />
                  <input
                    id="recovery-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className={inputIconClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Enviar enlace de recuperación</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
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
                  Volver a Acceso
                </a>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] text-center text-xs text-[#64748B] dark:text-slate-300">
            ¿No tienes una cuenta aún?{' '}
            <button
              type="button"
              onClick={() => navigateRoute('/registro/paso-1', 'register_step_1')}
              className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
            >
              Solicitar alta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
