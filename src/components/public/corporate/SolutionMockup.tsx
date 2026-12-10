import React from 'react';
import {
  Award,
  Building2,
  Calendar,
  Check,
  CreditCard,
  Globe,
  GraduationCap,
  KeyRound,
  Landmark,
  Lightbulb,
  Medal,
  Shield,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { SetmioProSegmentId } from './corporateData';

interface SolutionMockupProps {
  segmentId: SetmioProSegmentId;
}

const FRAME_META: Record<
  SetmioProSegmentId,
  { domain: string; label: string; contextTag: string }
> = {
  clubes: {
    domain: 'panel.clubpadelsanmateo.es',
    label: 'Vista en directo · Panel de Club y App',
    contextTag: 'Marca blanca del club',
  },
  escuelas: {
    domain: 'escuela.clubpadelsanmateo.es',
    label: 'Vista en directo · Matriz Docente y Alumnos',
    contextTag: 'Grupos, niveles y asistencia',
  },
  profesores: {
    domain: 'agenda.carlosmendezpadel.es',
    label: 'Vista en directo · Agenda del Entrenador',
    contextTag: 'Clases, bonos y seguimiento',
  },
  administraciones: {
    domain: 'deportes.ayuntamientoejemplo.es',
    label: 'Vista en directo · Portal Ciudadano Municipal',
    contextTag: 'Empadronados, PIN y focos',
  },
  federaciones: {
    domain: 'competicion.federacionterritorial.es',
    label: 'Vista en directo · Circuito y Licencias',
    contextTag: 'Censo, actas y ranking',
  },
  equipos: {
    domain: 'equipo.alamedapadel.es',
    label: 'Vista en directo · Convocatoria de Equipo',
    contextTag: 'Plantilla, parejas y bote',
  },
  profesionales: {
    domain: 'martincano-padel.es',
    label: 'Vista en directo · Oficina Digital de Atleta',
    contextTag: 'Gira, partners y clinics',
  },
  'organizador-eventos': {
    domain: 'circuito.openprimavera.es',
    label: 'Vista en directo · Gestor de Competición',
    contextTag: 'Inscripciones, cuadros y ranking',
  },
};

export const SolutionMockup: React.FC<SolutionMockupProps> = ({ segmentId }) => {
  const meta = FRAME_META[segmentId];

  const renderContent = () => {
    switch (segmentId) {
      case 'clubes':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Panel principal multi-pista */}
            <div className="lg:col-span-8 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Club Pádel San Mateo · Cuadrante hoy
                  </div>
                  <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#0B1A2D] font-display">
                    Hola, Mateo
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span>6 pistas sincronizadas</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#E5E7EB]/35 border border-[#E5E7EB]">
                  <div className="text-[10px] sm:text-[11px] text-[#64748B]">Ocupación hoy</div>
                  <div className="mt-0.5 text-base sm:text-lg font-extrabold font-mono tabular-nums text-[#0B1A2D]">
                    86%
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#E5E7EB]/35 border border-[#E5E7EB]">
                  <div className="text-[10px] sm:text-[11px] text-[#64748B]">Pago dividido</div>
                  <div className="mt-0.5 text-base sm:text-lg font-extrabold font-mono tabular-nums text-[#0B1A2D]">
                    4/4 IBAN
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#E5E7EB]/35 border border-[#E5E7EB]">
                  <div className="text-[10px] sm:text-[11px] text-[#64748B]">Focos LED</div>
                  <div className="mt-0.5 text-base sm:text-lg font-extrabold font-mono text-[#0B1A2D]">
                    Auto
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  {
                    court: 'Pista 1 · Panorámica',
                    time: '18:30',
                    status: 'Pagada 4/4',
                    badgeClass: 'bg-[#0B1A2D] text-white',
                  },
                  {
                    court: 'Pista 2 · Indoor',
                    time: '20:00',
                    status: 'Disponible',
                    badgeClass: 'bg-[#B7F229] text-[#0B1A2D] font-bold',
                  },
                  {
                    court: 'Pista 3 · Cristal',
                    time: '21:30',
                    status: 'PIN #4829 · Luz ON',
                    badgeClass: 'bg-[#E5E7EB]/60 text-[#0B1A2D]',
                  },
                ].map((slot) => (
                  <div
                    key={slot.court}
                    className="p-3 rounded-xl bg-white border border-[#E5E7EB] space-y-2"
                  >
                    <div className="font-bold text-[#0B1A2D] truncate">{slot.court}</div>
                    <div
                      className={`px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 text-[11px] ${slot.badgeClass}`}
                    >
                      <span className="font-mono tabular-nums">{slot.time}</span>
                      <span className="truncate">{slot.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Lateral: App blanca del club + TPV barra */}
            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold text-white">App blanca del club · Marca propia</span>
                  <span className="font-mono text-[11px] text-[#B7F229]">PIN #4829</span>
                </div>
                <div className="rounded-xl bg-white text-[#0B1A2D] p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">Cuenta rápida Pista 1</span>
                    <span className="rounded-full bg-[#B7F229] px-2 py-0.5 text-[10px] font-bold text-[#0B1A2D]">
                      TPV
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>1x Bote bolas + 4x Agua</span>
                    <span className="font-mono font-bold text-[#0B1A2D] tabular-nums">12,50 €</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Asistente IA WhatsApp</span>
                </span>
                <span className="font-mono font-semibold text-[#B7F229]">Activo</span>
              </div>
            </div>
          </div>
        );

      case 'escuelas':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Planificación académica · Trimestre actual
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Matriz de grupos y pistas docentes
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>24 grupos activos</span>
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  {
                    group: 'Infantil Sub-12 · Iniciación',
                    schedule: 'Mar / Jue · 17:30 · Pista 4',
                    coach: 'Monitor: Álvaro R.',
                    occupancy: '4/4 alumnos · 2 en espera',
                    state: 'Asistencia 100%',
                  },
                  {
                    group: 'Adultos Nivel 3 · Bandeja y globo',
                    schedule: 'Jue · 19:00 · Pista 2',
                    coach: 'Monitora: Lucía M.',
                    occupancy: '3/4 alumnos · 1 hueco recuperación',
                    state: 'Hueco abierto',
                  },
                  {
                    group: 'Tecnificación Competición',
                    schedule: 'Vie · 18:00 · Pista 1',
                    coach: 'Monitor: Álvaro R.',
                    occupancy: '4/4 alumnos · Cuotas al día',
                    state: 'Evaluación Q2',
                  },
                ].map((row) => (
                  <div
                    key={row.group}
                    className="p-3 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold text-[#0B1A2D]">{row.group}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {row.schedule} · {row.coach}
                      </div>
                    </div>
                    <div className="flex flex-wrap sm:flex-col sm:items-end gap-1.5 shrink-0">
                      <span className="rounded-full bg-[#0B1A2D] text-white px-2.5 py-0.5 text-[10px] font-semibold">
                        {row.state}
                      </span>
                      <span className="text-[11px] text-[#64748B] font-mono">{row.occupancy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Pase de lista desde pista</span>
                  <UserCheck className="w-4 h-4 text-[#B7F229]" />
                </div>
                {[
                  { name: 'Laura Martínez', status: 'Asiste · Cuota al día' },
                  { name: 'Carlos Ruiz', status: 'Asiste · Evaluación enviada' },
                  { name: 'Sofía Gómez', status: 'Falta avisada · Recupera vie 19:00' },
                ].map((pupil) => (
                  <div
                    key={pupil.name}
                    className="p-2.5 rounded-xl bg-white text-[#0B1A2D] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{pupil.name}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{pupil.status}</div>
                    </div>
                    <Check className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>Cobro mensual automático</span>
                <span className="font-mono font-bold text-[#B7F229]">Recibos al día</span>
              </div>
            </div>
          </div>
        );

      case 'profesores':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Carlos Méndez · Entrenador Nacional
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Agenda de clases particulares
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Enlace de reserva activo</span>
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  {
                    time: '17:00',
                    student: 'Elena Castro · Clase individual',
                    club: 'Club Norte · Pista 3',
                    bono: 'Bono 6/10 sesiones',
                    highlight: false,
                  },
                  {
                    time: '18:30',
                    student: 'Pablo y Diego · Dúo Nivel 3.5',
                    club: 'Club Alameda · Pista 2',
                    bono: 'Bono 3/5 sesiones',
                    highlight: false,
                  },
                  {
                    time: '20:00',
                    student: 'Franja disponible para reserva',
                    club: 'Confirmación online directa',
                    bono: 'Libre',
                    highlight: true,
                  },
                ].map((item) => (
                  <div
                    key={item.time}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      item.highlight
                        ? 'bg-[#B7F229]/25 border-[#0B1A2D]/30'
                        : 'bg-[#E5E7EB]/30 border-[#E5E7EB]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="font-mono font-bold text-[#0B1A2D] tabular-nums shrink-0 mt-0.5">
                        {item.time}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D]">{item.student}</div>
                        <div className="text-[11px] text-[#64748B]">{item.club}</div>
                      </div>
                    </div>
                    <span className="self-start sm:self-center rounded-full bg-[#0B1A2D] text-white px-2.5 py-0.5 text-[10px] font-mono shrink-0">
                      {item.bono}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Cuaderno técnico del alumno</span>
                  <span className="text-[11px] font-mono text-[#B7F229]">Última sesión</span>
                </div>
                <div className="rounded-xl bg-white text-[#0B1A2D] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">Elena Castro</span>
                    <span className="rounded-full bg-[#8B5CF6]/15 text-[#0B1A2D] px-2 py-0.5 text-[10px] font-bold">
                      Nivel 3.5
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    Objetivo: ajuste de apoyo en bandeja paralela y subida coordinada tras globo profundo.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 rounded-lg bg-[#E5E7EB]/40">
                      <div className="text-[10px] text-[#64748B]">Volea</div>
                      <div className="font-bold font-mono text-[#0B1A2D]">8.2 / 10</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#E5E7EB]/40">
                      <div className="text-[10px] text-[#64748B]">Globo</div>
                      <div className="font-bold font-mono text-[#0B1A2D]">7.8 / 10</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>Bonos activos este mes</span>
                <span className="font-mono font-bold text-[#B7F229] tabular-nums">18 alumnos</span>
              </div>
            </div>
          </div>
        );

      case 'administraciones':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Patronato Municipal de Deportes · Ordenanza vigente
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Portal ciudadano de pistas públicas
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1A2D] px-3 py-1 text-[11px] font-bold text-[#B7F229]">
                  <Landmark className="w-3.5 h-3.5 shrink-0" />
                  <span>Empadronado verificado</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  {
                    court: 'Polideportivo 1 · Cubierta',
                    rate: 'Tasa empadronado aplicada',
                    slot: '18:00 · Disponible',
                    pin: 'Emite PIN + Luz LED',
                    free: true,
                  },
                  {
                    court: 'Polideportivo 2 · Exterior',
                    rate: 'Escuela Municipal',
                    slot: '17:00 - 19:00 · Cupo público',
                    pin: 'Acceso monitor autorizado',
                    free: false,
                  },
                  {
                    court: 'Anexo Sur · Cristal',
                    rate: 'Tasa general / residente',
                    slot: '20:30 · Disponible',
                    pin: 'Sin recogida de llaves',
                    free: true,
                  },
                ].map((c) => (
                  <div
                    key={c.court}
                    className="p-3 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-[#0B1A2D]">{c.court}</div>
                      <div className="text-[11px] text-[#64748B]">{c.rate}</div>
                    </div>
                    <div className="space-y-1.5">
                      <div
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${
                          c.free
                            ? 'bg-[#B7F229] text-[#0B1A2D] font-bold'
                            : 'bg-[#0B1A2D] text-white'
                        }`}
                      >
                        {c.slot}
                      </div>
                      <div className="text-[10px] font-mono text-[#64748B]">{c.pin}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Apertura autónoma y auditoría</span>
                  <KeyRound className="w-4 h-4 text-[#B7F229]" />
                </div>
                <div className="rounded-xl bg-white text-[#0B1A2D] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">Código temporal de acceso</span>
                    <span className="font-mono font-extrabold text-sm text-[#0B1A2D] bg-[#B7F229] px-2 py-0.5 rounded-md">
                      7314#
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                    <Lightbulb className="w-3.5 h-3.5 text-[#0B1A2D] shrink-0" />
                    <span>Encendido LED solo en franja reservada</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>Alojamiento y RGPD</span>
                <span className="font-mono font-bold text-[#B7F229]">UE · Trazable</span>
              </div>
            </div>
          </div>
        );

      case 'federaciones':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Circuito Autonómico · Prueba puntuable #04
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Mesa arbitral y orden de juego
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Medal className="w-3.5 h-3.5 shrink-0" />
                  <span>4 sedes conectadas</span>
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  {
                    round: 'Cuartos 1ª Absoluta · Sede Club Central',
                    match: 'N. Domínguez / M. Vera vs A. Soler / D. Pardo',
                    score: '6-4  6-3',
                    status: 'Acta validada · Ranking actualizado',
                  },
                  {
                    round: 'Semifinal Sub-18 · Sede Club Atlántico',
                    match: 'L. Gómez / P. Silva vs H. Díaz / R. Blanco',
                    score: '7-6  4-2',
                    status: 'En juego · Juez árbitro en pista',
                  },
                ].map((m) => (
                  <div
                    key={m.round}
                    className="p-3.5 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                      <span className="font-semibold">{m.round}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] tabular-nums">
                        {m.score}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D]">{m.match}</div>
                    <div className="text-[11px] text-[#64748B]">{m.status}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Censo de licencias y ranking</span>
                  <span className="font-mono text-[11px] text-[#B7F229]">Tempo 2026</span>
                </div>
                <div className="space-y-2">
                  {[
                    { pos: '#01', name: 'N. Domínguez / M. Vera', pts: '2.480 pts' },
                    { pos: '#02', name: 'J. Prieto / C. Navarro', pts: '2.210 pts' },
                    { pos: '#03', name: 'A. Soler / D. Pardo', pts: '1.940 pts' },
                  ].map((r) => (
                    <div
                      key={r.pos}
                      className="px-3 py-2.5 rounded-xl bg-white text-[#0B1A2D] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[#0B1A2D] shrink-0">{r.pos}</span>
                        <span className="font-semibold truncate">{r.name}</span>
                      </div>
                      <span className="font-mono font-bold text-[#0B1A2D] tabular-nums shrink-0">
                        {r.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>Verificación al inscribirse</span>
                <span className="font-mono font-bold text-[#B7F229]">Licencia vigente</span>
              </div>
            </div>
          </div>
        );

      case 'equipos':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Liga Interclubes · Domingo 10:30 · Visitante
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Equipo Alameda A · Convocatoria Jornada 6
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span>9 disponibles · Alineación cerrada</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  {
                    pair: 'Pareja 1 · Ranking 1',
                    players: 'M. Prieto (Drive) + A. Soler (Revés)',
                    record: '4 victorias · 1 derrota',
                  },
                  {
                    pair: 'Pareja 2 · Ranking 2',
                    players: 'J. Mena (Drive) + D. Pardo (Revés)',
                    record: '5 victorias · 0 derrotas',
                  },
                  {
                    pair: 'Pareja 3 · Ranking 3',
                    players: 'R. Cano (Drive) + L. Vera (Revés)',
                    record: '3 victorias · 2 derrotas',
                  },
                ].map((p) => (
                  <div
                    key={p.pair}
                    className="p-3.5 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono font-bold text-[#0B1A2D]">
                        {p.pair}
                      </div>
                      <div className="font-bold text-[#0B1A2D] leading-snug">{p.players}</div>
                    </div>
                    <div className="text-[11px] text-[#64748B] pt-2 border-t border-[#E5E7EB]">
                      {p.record}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Bote común y equipación</span>
                  <CreditCard className="w-4 h-4 text-[#B7F229]" />
                </div>
                <div className="rounded-xl bg-white text-[#0B1A2D] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">Cuota inscripción liga</span>
                    <span className="rounded-full bg-[#B7F229] px-2 py-0.5 text-[10px] font-bold text-[#0B1A2D]">
                      11/12 pagados
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Cada jugador confirma disponibilidad y cuota desde su vista de Setmio Player.
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Setmio Player conectado</span>
                </span>
                <span className="font-mono font-bold text-[#B7F229]">Sincronizado</span>
              </div>
            </div>
          </div>
        );

      case 'profesionales':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Web oficial de atleta · Dominio propio
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Martín Cano · Calendario de gira y clinics
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1A2D] px-3 py-1 text-[11px] font-bold text-[#B7F229]">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>Cuadro principal · Drive</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] space-y-2">
                  <div className="text-[11px] font-mono font-bold text-[#64748B]">
                    PRÓXIMA CITA DEL CIRCUITO
                  </div>
                  <div className="font-bold text-[#0B1A2D]">Open Internacional · Cuadro Final</div>
                  <p className="text-[11px] text-[#64748B]">
                    Seguimiento de rondas, horarios de pista y galería oficial actualizada.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] space-y-2">
                  <div className="text-[11px] font-mono font-bold text-[#64748B]">
                    CLINIC EXCLUSIVO EN CLUB
                  </div>
                  <div className="font-bold text-[#0B1A2D]">Jornada Pro-Am · 16 plazas</div>
                  <p className="text-[11px] text-[#64748B]">
                    Inscripción directa de socios del club anfitrión sin intermediarios.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Dossier de patrocinadores y marcas</span>
                  <Globe className="w-4 h-4 text-[#B7F229]" />
                </div>
                <div className="rounded-xl bg-white text-[#0B1A2D] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">Solicitudes corporativas</span>
                    <span className="rounded-full bg-[#B7F229] px-2 py-0.5 text-[10px] font-bold text-[#0B1A2D]">
                      3 activas
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Espacio dedicado para partners técnicos, equipamiento oficial y contratación de exhibiciones.
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>Idiomas del portal</span>
                <span className="font-mono font-bold text-[#B7F229]">ES · EN · PT · FR</span>
              </div>
            </div>
          </div>
        );

      case 'organizador-eventos':
      default:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Open Primavera · 2ª Categoría · 3 sedes anfitrionas
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] font-display">
                    Cuadro automático y marcadores en vivo
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span>128 parejas inscritas · 0% comisión</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  {
                    court: 'Cuartos · Pista Central · 19:00',
                    pairA: 'Navarro / Vidal',
                    pairB: 'Torres / Blanco',
                    score: '6-4  6-3',
                    note: 'Pasan a semifinal · Aviso enviado al móvil',
                  },
                  {
                    court: 'Cuartos · Pista 2 · 20:15',
                    pairA: 'Ramos / Gil',
                    pairB: 'Castro / León',
                    score: '7-5  6-4',
                    note: 'Horario generado sin solape de categorías',
                  },
                ].map((m) => (
                  <div
                    key={m.court}
                    className="p-3.5 rounded-xl bg-[#E5E7EB]/30 border border-[#E5E7EB] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                      <span className="font-semibold">{m.court}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] tabular-nums">
                        {m.score}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D]">
                      {`${m.pairA} vs ${m.pairB}`}
                    </div>
                    <div className="text-[11px] text-[#64748B]">{m.note}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">Ranking acumulado del circuito</span>
                  <span className="font-mono text-[11px] text-[#B7F229]">4 pruebas</span>
                </div>
                <div className="space-y-2">
                  {[
                    { pos: '#01', pair: 'Navarro / Vidal', pts: '1.420 pts' },
                    { pos: '#02', pair: 'Ramos / Gil', pts: '1.280 pts' },
                    { pos: '#03', pair: 'Torres / Blanco', pts: '1.110 pts' },
                  ].map((item) => (
                    <div
                      key={item.pos}
                      className="px-3 py-2 rounded-xl bg-white text-[#0B1A2D] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[#0B1A2D] shrink-0">
                          {item.pos}
                        </span>
                        <span className="font-semibold truncate">{item.pair}</span>
                      </div>
                      <span className="font-mono font-bold text-[#0B1A2D] tabular-nums shrink-0">
                        {item.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>Web y app del torneo</span>
                <span className="font-mono font-bold text-[#B7F229]">Marca propia</span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="rounded-[24px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#142A45] text-white overflow-hidden shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_14px_34px_rgba(0,0,0,0.42)]">
      {/* Cabecera de ventana del mockup */}
      <div className="px-4 sm:px-6 py-3 bg-[#081424] dark:bg-[#0F2138] border-b border-white/[0.12] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-white truncate">{meta.label}</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-300 min-w-0">
          <span className="hidden sm:inline">{meta.contextTag}</span>
          <span className="font-mono text-[#B7F229] truncate">{meta.domain}</span>
        </div>
      </div>

      {/* Cuerpo */}
      <div className="p-4 sm:p-6 bg-[#E5E7EB]/15 dark:bg-[#0B1A2D]/50">{renderContent()}</div>
    </div>
  );
};

export default SolutionMockup;
