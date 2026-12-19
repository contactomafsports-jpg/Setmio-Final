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
import { usePublicLanguage } from '../../../context/PublicLanguageContext';
import { getSolutionsCopy } from '../../../locales/corporate';
import { SetmioProSegmentId } from './corporateData';

interface SolutionMockupProps {
  segmentId: SetmioProSegmentId;
}

export const SolutionMockup: React.FC<SolutionMockupProps> = ({ segmentId }) => {
  const { publicLanguage: language } = usePublicLanguage();
  const copy = getSolutionsCopy(language);
  const meta = copy.mockupMeta[segmentId];
  const L = copy.mockupLabels;
  const isEn = language === 'en';

  const renderContent = () => {
    switch (segmentId) {
      case 'clubes':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            {/* Panel principal multi-pista */}
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.clubsSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display">
                    {L.clubsGreeting}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.clubsBadge}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20]">
                  <div className="text-[10px] sm:text-[11px] text-[#64748B] dark:text-slate-300">{L.clubsOcc}</div>
                  <div className="mt-0.5 text-base sm:text-lg font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                    86%
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20]">
                  <div className="text-[10px] sm:text-[11px] text-[#64748B] dark:text-slate-300">{L.clubsSplit}</div>
                  <div className="mt-0.5 text-base sm:text-lg font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                    4/4 IBAN
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20]">
                  <div className="text-[10px] sm:text-[11px] text-[#64748B] dark:text-slate-300">{L.clubsLed}</div>
                  <div className="mt-0.5 text-base sm:text-lg font-extrabold font-mono text-[#0B1A2D] dark:text-[#B7F229]">
                    Auto
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  {
                    court: 'Pista 1 · Panorámica',
                    time: '18:30',
                    status: '4/4',
                    badgeClass: 'bg-[#0B1A2D] dark:bg-white/[0.16] dark:border dark:border-white/[0.20] text-white',
                  },
                  {
                    court: 'Pista 2 · Indoor',
                    time: '20:00',
                    status: L.available,
                    badgeClass: 'bg-[#B7F229] text-[#0B1A2D] font-bold',
                  },
                  {
                    court: 'Pista 3 · Cristal',
                    time: '21:30',
                    status: 'PIN #4829 · LED ON',
                    badgeClass: 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.22] text-[#0B1A2D] dark:text-slate-100',
                  },
                ].map((slot) => (
                  <div
                    key={slot.court}
                    className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-2"
                  >
                    <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{slot.court}</div>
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
            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold text-white">{L.clubsWlApp}</span>
                  <span className="font-mono text-[11px] text-[#B7F229]">PIN #4829</span>
                </div>
                <div className="rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{L.clubsPos}</span>
                    <span className="rounded-full bg-[#B7F229] px-2 py-0.5 text-[10px] font-bold text-[#0B1A2D]">
                      TPV
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] dark:text-slate-300">
                    <span>{isEn ? '1x Balls + 4x Water' : '1x Bote bolas + 4x Agua'}</span>
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">12,50 €</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B7F229]" />
                  <span>{L.clubsAi}</span>
                </span>
                <span className="font-mono font-semibold text-[#B7F229]">{L.active}</span>
              </div>
            </div>
          </div>
        );

      case 'escuelas':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.escuelasSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.escuelasTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.escuelasBadge}</span>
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
                    className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold text-[#0B1A2D] dark:text-white">{row.group}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-300">
                        {row.schedule} · {row.coach}
                      </div>
                    </div>
                    <div className="flex flex-wrap sm:flex-col sm:items-end gap-1.5 shrink-0">
                      <span className="rounded-full bg-[#0B1A2D] dark:bg-white/[0.16] dark:border dark:border-white/[0.22] text-white px-2.5 py-0.5 text-[10px] font-semibold">
                        {row.state}
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-slate-300 font-mono">{row.occupancy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.escuelasRoll}</span>
                  <UserCheck className="w-4 h-4 text-[#B7F229]" />
                </div>
                {[
                  { name: 'Laura Martínez', status: 'Asistencia · OK' },
                  { name: 'Carlos Ruiz', status: 'Asistencia · OK' },
                  { name: 'Sofía Gómez', status: 'Vie 19:00' },
                ].map((pupil) => (
                  <div
                    key={pupil.name}
                    className="p-2.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{pupil.name}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-300 truncate">{pupil.status}</div>
                    </div>
                    <Check className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>{L.escuelasAuto}</span>
                <span className="font-mono font-bold text-[#B7F229]">SEPA · OK</span>
              </div>
            </div>
          </div>
        );

      case 'profesores':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.profesSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.profesTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.profesBadge}</span>
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  {
                    time: '17:00',
                    student: 'Elena Castro · 1:1',
                    club: 'Club Norte · Pista 3',
                    bono: '6 / 10',
                    highlight: false,
                  },
                  {
                    time: '18:30',
                    student: 'Pablo & Diego · 3.5',
                    club: 'Club Alameda · Pista 2',
                    bono: '3 / 5',
                    highlight: false,
                  },
                  {
                    time: '20:00',
                    student: L.available,
                    club: L.profesBadge,
                    bono: L.available,
                    highlight: true,
                  },
                ].map((item) => (
                  <div
                    key={item.time}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      item.highlight
                        ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 border-[#0B1A2D]/30 dark:border-[#B7F229]/45'
                        : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border-[#E5E7EB] dark:border-white/[0.20]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums shrink-0 mt-0.5">
                        {item.time}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white">{item.student}</div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-300">{item.club}</div>
                      </div>
                    </div>
                    <span className="self-start sm:self-center rounded-full bg-[#0B1A2D] dark:bg-white/[0.16] dark:border dark:border-white/[0.22] text-white px-2.5 py-0.5 text-[10px] font-mono shrink-0">
                      {item.bono}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.profesNotebook}</span>
                  <span className="text-[11px] font-mono text-[#B7F229]">{L.profesLastSession}</span>
                </div>
                <div className="rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">Elena Castro</span>
                    <span className="rounded-full bg-[#B7F229]/30 dark:bg-[#B7F229] text-[#0B1A2D] px-2 py-0.5 text-[10px] font-bold">
                      3.5
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 rounded-lg bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB]/60 dark:border-white/[0.16]">
                      <div className="text-[10px] text-[#64748B] dark:text-slate-300">{isEn ? 'Volley' : 'Volea'}</div>
                      <div className="font-bold font-mono tabular-nums text-[#0B1A2D] dark:text-white">8.2 / 10</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB]/60 dark:border-white/[0.16]">
                      <div className="text-[10px] text-[#64748B] dark:text-slate-300">{isEn ? 'Lob' : 'Globo'}</div>
                      <div className="font-bold font-mono tabular-nums text-[#0B1A2D] dark:text-white">7.8 / 10</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>{L.profesActiveStudents}</span>
                <span className="font-mono font-bold text-[#B7F229] tabular-nums">18</span>
              </div>
            </div>
          </div>
        );

      case 'administraciones':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.adminSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.adminTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#B7F229] dark:text-[#0B1A2D]">
                  <Landmark className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.adminBadge}</span>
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
                    className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-[#0B1A2D] dark:text-white">{c.court}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-300">{c.rate}</div>
                    </div>
                    <div className="space-y-1.5">
                      <div
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${
                          c.free
                            ? 'bg-[#B7F229] text-[#0B1A2D] font-bold'
                            : 'bg-[#0B1A2D] dark:bg-white/[0.16] dark:border dark:border-white/[0.22] text-white'
                        }`}
                      >
                        {c.slot}
                      </div>
                      <div className="text-[10px] font-mono text-[#64748B] dark:text-slate-300">{c.pin}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.adminGateTitle}</span>
                  <KeyRound className="w-4 h-4 text-[#B7F229]" />
                </div>
                <div className="rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{L.adminTempCode}</span>
                    <span className="font-mono font-extrabold text-sm text-[#0B1A2D] bg-[#B7F229] px-2 py-0.5 rounded-md">
                      7314#
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-300">
                    <Lightbulb className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>{L.adminLedRule}</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>{L.adminRgpd}</span>
                <span className="font-mono font-bold text-[#B7F229]">UE · GDPR</span>
              </div>
            </div>
          </div>
        );

      case 'federaciones':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.fedSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.fedTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Medal className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.fedBadge}</span>
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  {
                    round: 'QF · Club Central',
                    match: 'N. Domínguez / M. Vera vs A. Soler / D. Pardo',
                    score: '6-4  6-3',
                    status: '2.480 pts',
                  },
                  {
                    round: 'SF Sub-18 · Club Atlántico',
                    match: 'L. Gómez / P. Silva vs H. Díaz / R. Blanco',
                    score: '7-6  4-2',
                    status: isEn ? 'Live' : 'En juego',
                  },
                ].map((m) => (
                  <div
                    key={m.round}
                    className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-300">
                      <span className="font-semibold">{m.round}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                        {m.score}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">{m.match}</div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300">{m.status}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.fedCensus}</span>
                  <span className="font-mono text-[11px] text-[#B7F229]">2026</span>
                </div>
                <div className="space-y-2">
                  {[
                    { pos: '#01', name: 'N. Domínguez / M. Vera', pts: '2.480 pts' },
                    { pos: '#02', name: 'J. Prieto / C. Navarro', pts: '2.210 pts' },
                    { pos: '#03', name: 'A. Soler / D. Pardo', pts: '1.940 pts' },
                  ].map((r) => (
                    <div
                      key={r.pos}
                      className="px-3 py-2.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">{r.pos}</span>
                        <span className="font-semibold truncate">{r.name}</span>
                      </div>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                        {r.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>{L.fedCheck}</span>
                <span className="font-mono font-bold text-[#B7F229]">{L.fedValid}</span>
              </div>
            </div>
          </div>
        );

      case 'equipos':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.equiposSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.equiposTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.equiposBadge}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  {
                    pair: '#1 · Ranking 1',
                    players: 'M. Prieto + A. Soler',
                    record: isEn ? '4W · 1L' : '4V · 1D',
                  },
                  {
                    pair: '#2 · Ranking 2',
                    players: 'J. Mena + D. Pardo',
                    record: isEn ? '5W · 0L' : '5V · 0D',
                  },
                  {
                    pair: '#3 · Ranking 3',
                    players: 'R. Cano + L. Vera',
                    record: isEn ? '3W · 2L' : '3V · 2D',
                  },
                ].map((p) => (
                  <div
                    key={p.pair}
                    className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {p.pair}
                      </div>
                      <div className="font-bold text-[#0B1A2D] dark:text-white leading-snug">{p.players}</div>
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 pt-2 border-t border-[#E5E7EB] dark:border-white/[0.14]">
                      {p.record}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.equiposFund}</span>
                  <CreditCard className="w-4 h-4 text-[#B7F229]" />
                </div>
                <div className="rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{L.equiposLeagueFee}</span>
                    <span className="rounded-full bg-[#B7F229] px-2 py-0.5 text-[10px] font-bold text-[#0B1A2D]">
                      {L.equiposPaidRatio}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-300">
                    {L.equiposSyncNote}
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>{L.equiposPlayerLink}</span>
                </span>
                <span className="font-mono font-bold text-[#B7F229]">{L.equiposSynced}</span>
              </div>
            </div>
          </div>
        );

      case 'profesionales':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.proSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.proTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#B7F229] dark:text-[#0B1A2D]">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.proBadge}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-2">
                  <div className="text-[11px] font-mono font-bold text-[#64748B] dark:text-slate-300">
                    {L.proNextStop}
                  </div>
                  <div className="font-bold text-[#0B1A2D] dark:text-white">Open Internacional</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-2">
                  <div className="text-[11px] font-mono font-bold text-[#64748B] dark:text-slate-300">
                    {L.proClinic}
                  </div>
                  <div className="font-bold text-[#0B1A2D] dark:text-white">Pro-Am · 16</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.proDossier}</span>
                  <Globe className="w-4 h-4 text-[#B7F229]" />
                </div>
                <div className="rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{L.proRequests}</span>
                    <span className="rounded-full bg-[#B7F229] px-2 py-0.5 text-[10px] font-bold text-[#0B1A2D]">
                      {L.proActiveCount}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>{L.proPortalLangs}</span>
                <span className="font-mono font-bold text-[#B7F229]">ES · EN · PT · FR</span>
              </div>
            </div>
          </div>
        );

      case 'organizador-eventos':
      default:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch text-start">
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white p-4 sm:p-5 space-y-4 border border-[#E5E7EB] dark:border-white/[0.16]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-white/[0.14]">
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                    {L.orgSub}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {L.orgTitle}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D]">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span>{L.orgBadge}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  {
                    court: 'QF · Pista Central · 19:00',
                    pairA: 'Navarro / Vidal',
                    pairB: 'Torres / Blanco',
                    score: '6-4  6-3',
                  },
                  {
                    court: 'QF · Pista 2 · 20:15',
                    pairA: 'Ramos / Gil',
                    pairB: 'Castro / León',
                    score: '7-5  6-4',
                  },
                ].map((m) => (
                  <div
                    key={m.court}
                    className="p-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-300">
                      <span className="font-semibold">{m.court}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                        {m.score}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {`${m.pairA} vs ${m.pairB}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.12]">
                  <span className="font-bold">{L.orgRanking}</span>
                  <span className="font-mono text-[11px] text-[#B7F229]">{L.orgEventsCount}</span>
                </div>
                <div className="space-y-2">
                  {[
                    { pos: '#01', pair: 'Navarro / Vidal', pts: '1.420 pts' },
                    { pos: '#02', pair: 'Ramos / Gil', pts: '1.280 pts' },
                    { pos: '#03', pair: 'Torres / Blanco', pts: '1.110 pts' },
                  ].map((item) => (
                    <div
                      key={item.pos}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-transparent dark:border-white/[0.20] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                          {item.pos}
                        </span>
                        <span className="font-semibold truncate">{item.pair}</span>
                      </div>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                        {item.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                <span>{L.orgSiteFooter}</span>
                <span className="font-mono font-bold text-[#B7F229]">{L.orgOwnBrand}</span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="rounded-[24px] border border-[#E5E7EB] dark:border-white/[0.15] bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-white overflow-hidden shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_14px_34px_rgba(3,9,20,0.48)]">
      {/* Cabecera de ventana del mockup */}
      <div className="px-4 sm:px-6 py-3 bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] border-b border-white/[0.12] dark:border-white/[0.16] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-white">{meta.label}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300 dark:text-slate-200">
          <span className="hidden sm:inline">{meta.contextTag}</span>
          <span className="font-mono text-[#B7F229] break-all sm:whitespace-nowrap">{meta.domain}</span>
        </div>
      </div>

      {/* Cuerpo */}
      <div className="p-4 sm:p-6 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_5%,#0B1A2D)]">{renderContent()}</div>
    </div>
  );
};

export default SolutionMockup;
