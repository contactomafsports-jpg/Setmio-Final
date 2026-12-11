import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Calendar,
  Check,
  CreditCard,
  Globe,
  GraduationCap,
  MessageCircle,
  Shield,
  ShoppingBag,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { FeatureModuleDetail } from './corporateData';

interface FeatureModulePreviewProps {
  module: FeatureModuleDetail;
  reducedMotion: boolean;
}

const SingleFadeIn: React.FC<{
  children: React.ReactNode;
  reducedMotion: boolean;
  delayMs?: number;
  className?: string;
}> = ({ children, reducedMotion, delayMs = 240, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (reducedMotion || typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    if (visible || typeof window === 'undefined') return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, reducedMotion]);

  const show = reducedMotion || visible;

  return (
    <div
      ref={ref}
      style={!reducedMotion && delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[500ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const FeatureModulePreview: React.FC<FeatureModulePreviewProps> = ({
  module,
  reducedMotion,
}) => {
  const renderBody = () => {
    switch (module.id) {
      case 'asistente-ia':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Conversación realista en marca blanca del club */}
            <div className="lg:col-span-8 rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden flex flex-col">
              <div className="px-4 sm:px-5 py-3.5 bg-[#0B1A2D] dark:bg-[#142A45] text-white flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.12]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#8B5CF6] text-white inline-flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      Club Pádel Norte · Asistente IA
                    </div>
                    <div className="text-[11px] text-slate-300">
                      WhatsApp oficial y widget web · Marca blanca
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D] shrink-0">
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp oficial · Atención continua</span>
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-[13px] flex-1">
                {/* Mensaje del jugador */}
                <div className="flex justify-end">
                  <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-br-sm bg-[#0B1A2D] dark:bg-[#1B3657] text-white px-4 py-3 space-y-1 shadow-xs">
                    <p className="leading-relaxed">
                      Buenos días, ¿qué horario tenéis libre mañana a las 11:00 para una pista cubierta?
                    </p>
                    <div className="text-[10px] text-slate-300 text-right font-mono">10:22</div>
                  </div>
                </div>

                {/* Respuesta del asistente (micro-movimiento único con fade) */}
                <SingleFadeIn reducedMotion={reducedMotion} delayMs={260}>
                  <div className="flex items-start gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#8B5CF6]/15 dark:bg-[#8B5CF6]/25 text-[#8B5CF6] inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </span>
                    <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl rounded-tl-sm bg-white dark:bg-[#142A45] border border-slate-200/90 dark:border-white/[0.12] text-[#0B1A2D] dark:text-white px-4 py-3 space-y-3 shadow-xs">
                      <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                        ¡Buenos días! Mañana a las <strong className="text-[#0B1A2D] dark:text-white">11:00</strong> tienes disponible la <strong className="text-[#0B1A2D] dark:text-white">Pista 2 Cubierta</strong> y la <strong className="text-[#0B1A2D] dark:text-white">Pista 4 Panorámica</strong>. La tarifa socio en franja valle es de <strong className="text-[#0B1A2D] dark:text-white">18,00 €</strong> (4,50 € por jugador con pago dividido).
                      </p>
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] px-3 py-1.5 text-[11px] font-bold">
                          <Check className="w-3 h-3 shrink-0" />
                          <span>Reservar Pista 2 · 11:00</span>
                        </span>
                        <span className="inline-flex items-center rounded-full border border-slate-300 dark:border-white/20 px-3 py-1.5 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                          Ver tarifas punta
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        10:22 · Respuesta automática según cuadrante del club
                      </div>
                    </div>
                  </div>
                </SingleFadeIn>
              </div>
            </div>

            {/* Contexto conectado en tiempo real */}
            <div className="lg:col-span-4 rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 flex flex-col justify-between gap-4 text-xs">
              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  Conectado al centro
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">Disponibilidad real</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Consulta pistas libres, luz incluida y suplementos sin intervención manual.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">Derivación a recepción</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Si el socio solicita factura especial o evento, transfiere el hilo con todo el contexto.
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Identidad del club</span>
                <span className="font-mono font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                  clubpadelnorte.es
                </span>
              </div>
            </div>
          </div>
        );

      case 'cuadrante-reservas':
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Calendar className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Cuadrante multi-sede · Hoy</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                Tarifa valle / punta activa
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {[
                {
                  court: 'Pista 1 · Indoor',
                  slots: [
                    { time: '18:00', status: 'Socio · Pagada', type: 'booked' },
                    { time: '19:30', status: 'Libre · 22 €', type: 'free' },
                  ],
                },
                {
                  court: 'Pista 2 · Cristal',
                  slots: [
                    { time: '18:00', status: 'Escuela Nivel 3', type: 'school' },
                    { time: '19:30', status: 'Pago dividido 4/4', type: 'booked' },
                  ],
                },
                {
                  court: 'Pista 3 · Panorámica',
                  slots: [
                    { time: '18:00', status: 'Libre · 18 €', type: 'free' },
                    { time: '19:30', status: 'Partido abierto 3/4', type: 'school' },
                  ],
                },
              ].map((row, idx) => (
                <SingleFadeIn key={row.court} reducedMotion={reducedMotion} delayMs={idx * 70}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-2.5 h-full">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">{row.court}</div>
                    <div className="space-y-2">
                      {row.slots.map((slot) => (
                        <div
                          key={slot.time}
                          className={`px-3 py-2 rounded-lg flex items-center justify-between gap-2 font-medium ${
                            slot.type === 'free'
                              ? 'bg-[#B7F229] text-[#0B1A2D] font-bold'
                              : slot.type === 'booked'
                              ? 'bg-[#0B1A2D] dark:bg-[#1B3657] text-white'
                              : 'bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#244163] text-[#0B1A2D] dark:text-slate-200'
                          }`}
                        >
                          <span className="font-mono tabular-nums">{slot.time}</span>
                          <span className="truncate">{slot.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'escuela-academias':
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <GraduationCap className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Grupo Adulto Nivel 3 · Jueves 18:30 · Pista 4</span>
              </div>
              <span className="rounded-full bg-[#B7F229] text-[#0B1A2D] px-2.5 py-0.5 text-[10px] font-bold">
                Remesa SEPA activa
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                { name: 'Laura Martínez', note: 'Asiste hoy · Bandeja y globo', badge: 'Confirmada' },
                { name: 'Carlos Ruiz', note: 'Asiste hoy · Cuota mensual al día', badge: 'Confirmada' },
                { name: 'Sofía Gómez', note: 'Recuperación en hueco viernes 19:00', badge: 'Recuperación' },
              ].map((st, idx) => (
                <SingleFadeIn key={st.name} reducedMotion={reducedMotion} delayMs={idx * 70}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-2 h-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0B1A2D] dark:text-white">{st.name}</span>
                      <UserCheck className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{st.note}</p>
                    <span className="inline-block rounded-full bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#244163] px-2.5 py-0.5 text-[10px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                      {st.badge}
                    </span>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'torneos-ligas':
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Trophy className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Open Primavera · 2ª Categoría · Cuartos de Final</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                Acta arbitral en directo
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                {
                  court: 'Pista Central · 19:00',
                  pairA: 'Navarro / Vidal',
                  pairB: 'Torres / Blanco',
                  score: '6-4  6-3',
                  state: 'Finalizado · Pasan a semifinal',
                },
                {
                  court: 'Pista 2 · 20:15',
                  pairA: 'Ramos / Gil',
                  pairB: 'Castro / León',
                  score: '7-5  3-2',
                  state: 'En juego · Ranking actualizado al cierre',
                },
              ].map((match, idx) => (
                <SingleFadeIn key={match.court} reducedMotion={reducedMotion} delayMs={idx * 90}>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
                      <span className="font-semibold">{match.court}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {match.score}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {`${match.pairA} vs ${match.pairB}`}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">{match.state}</div>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'equipos-convocatorias':
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Shield className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Equipo Alameda A · Convocatoria Jornada 6</span>
              </div>
              <span className="rounded-full bg-[#B7F229] text-[#0B1A2D] px-2.5 py-0.5 text-[10px] font-bold">
                Alineación publicada
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                { label: 'Pareja 1 · Ranking 1', players: 'M. Prieto (Drive) + A. Soler (Revés)' },
                { label: 'Pareja 2 · Ranking 2', players: 'J. Mena (Drive) + D. Pardo (Revés)' },
                { label: 'Pareja 3 · Ranking 3', players: 'R. Cano (Drive) + L. Vera (Revés)' },
              ].map((pair, idx) => (
                <SingleFadeIn key={pair.label} reducedMotion={reducedMotion} delayMs={idx * 70}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-1.5 h-full">
                    <div className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {pair.label}
                    </div>
                    <div className="font-semibold text-[#0B1A2D] dark:text-white leading-snug">
                      {pair.players}
                    </div>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'pagos-divididos':
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Reserva #4821 · Pista 2 Cristal · 24,00 € total</span>
              </div>
              <span className="text-[11px] font-mono font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                0 € comisiones por pista
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                { player: 'Jugador 1 (Titular)', method: 'Bizum · 6,00 €', paid: true },
                { player: 'Jugador 2', method: 'Monedero club · 6,00 €', paid: true },
                { player: 'Jugador 3', method: 'Tarjeta · 6,00 €', paid: true },
                { player: 'Jugador 4', method: 'Enlace enviado · 6,00 €', paid: false },
              ].map((p, idx) => (
                <SingleFadeIn key={p.player} reducedMotion={reducedMotion} delayMs={idx * 65}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-2 h-full">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">{p.player}</div>
                    <div className="text-slate-600 dark:text-slate-300 font-mono">{p.method}</div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        p.paid
                          ? 'bg-[#B7F229] text-[#0B1A2D]'
                          : 'bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-300 dark:border-[#244163] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {p.paid ? 'Cobrado al IBAN' : 'Pendiente antes de entrar'}
                    </span>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'tpv-facturacion':
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <ShoppingBag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>TPV Recepción · Cargo rápido a Pista 3</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                Veri*factu · Cierre diario unificado
              </span>
            </div>
            <SingleFadeIn reducedMotion={reducedMotion} delayMs={150}>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                <div className="md:col-span-8 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] divide-y divide-slate-100 dark:divide-white/[0.08]">
                  {[
                    { item: '3x Agua mineral 500 ml', price: '4,50 €' },
                    { item: '1x Bote bolas Pro', price: '6,50 €' },
                    { item: '1x Prueba de pala Test Center', price: '5,00 €' },
                  ].map((line) => (
                    <div key={line.item} className="px-4 py-2.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-[#0B1A2D] dark:text-white">{line.item}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229]">{line.price}</span>
                    </div>
                  ))}
                </div>
                <div className="md:col-span-4 rounded-xl bg-[#0B1A2D] dark:bg-[#142A45] border border-[#1A314D] p-4 text-white flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-300">Total cuenta de pista</div>
                    <div className="text-xl font-extrabold font-mono text-[#B7F229] mt-0.5">16,00 €</div>
                  </div>
                  <div className="text-[11px] text-slate-200">
                    Ticket fiscal emitido y conciliado en caja del turno tarde.
                  </div>
                </div>
              </div>
            </SingleFadeIn>
          </div>
        );

      case 'marca-blanca':
      default:
        return (
          <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[#0B1A2D] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Globe className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Entorno propio · https://reservas.clubpadelalameda.es</span>
              </div>
              <span className="rounded-full bg-[#B7F229] text-[#0B1A2D] px-2.5 py-0.5 text-[10px] font-bold">
                SSL + App instalable
              </span>
            </div>
            <SingleFadeIn reducedMotion={reducedMotion} delayMs={150}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-2">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">Web pública bajo tu dominio</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Tus jugadores reservan pistas, clases y bonos dentro de tu propia web, sin escaparates de otros clubes.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-[#142A45] border border-slate-200/80 dark:border-white/[0.12] space-y-2">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">Icono e identidad en el móvil</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    El socio instala la app directa del club con tu logotipo, colores corporativos y acceso por PIN.
                  </p>
                </div>
              </div>
            </SingleFadeIn>
          </div>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] p-5 sm:p-7 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Ejemplo en entorno real
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {module.title}
        </span>
      </div>
      {renderBody()}
    </div>
  );
};
