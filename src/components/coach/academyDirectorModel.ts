import { getRelativeMonthMeta, getTodayIso } from '../../lib/format';
import {
  ACADEMY_ELITE_COURTS,
  ACADEMY_ELITE_MONITORS,
  ACADEMY_ELITE_VENUES,
  resolveAcademyVenueForEntity,
  type AcademyGroup,
  type AcademyVenue,
} from '../../data/academyEliteData';
import {
  parseTimeRangeMinutes,
  slugifyStudentKey,
  type ClubCoachStudent,
} from './clubCoachData';

export type AcademyFeeStatus = 'paid' | 'pending' | 'overdue';

export interface AcademyFeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  groupId: string;
  groupName: string;
  monthKey: string; // YYYY-MM
  periodLabel: string;
  amount: number;
  status: AcademyFeeStatus;
  dueDate: string; // YYYY-MM-DD
  paidDate?: string;
  method: string;
  lastReminderAt?: string;
  remindersCount: number;
}

export interface AcademyWaitlistEntry {
  id: string;
  groupId: string;
  studentName: string;
  level: number;
  phone: string;
  email: string;
  isMinor: boolean;
  guardianName?: string;
  guardianPhone?: string;
  notes?: string;
  createdAt: string; // ISO string for arrival order
}

export type AcademyExternalVenue = AcademyVenue;

export interface AcademyDirectorSettings {
  recoveryNoticeHours: number;
  autoFeeReminders: boolean;
  admissionsOpen: boolean;
  admissionsEmail: string;
  invoicePrefix: string;
}

export interface AcademyStudentGuardianSeed {
  isMinor: boolean;
  birthDate?: string;
  guardianName?: string;
  guardianRelation?: string;
  guardianPhone?: string;
  guardianEmail?: string;
}

export interface PersistedAcademyDirectorExtras {
  feeRecords: AcademyFeeRecord[];
  waitlist: AcademyWaitlistEntry[];
  venues: AcademyExternalVenue[];
  settings: AcademyDirectorSettings;
  guardiansByStudentId: Record<string, AcademyStudentGuardianSeed>;
}

export const ACADEMY_DIRECTOR_EXTRAS_KEY = 'setmio_academy_director_extras_v1';
export const ACADEMY_DIRECTOR_EXTRAS_EVENT = 'setmio_academy_director_updated';

const DEFAULT_GUARDIAN_SEEDS: Record<string, AcademyStudentGuardianSeed> = {
  // ag-1: Cantera iniciación (8–12 años)
  'lucia-penedo': {
    isMinor: true,
    birthDate: '2016-04-12',
    guardianName: 'Marta Penedo',
    guardianRelation: 'Madre',
    guardianPhone: '+34 610 21 01 01',
    guardianEmail: 'familia.penedo@correo.es',
  },
  'mateo-cacheda': {
    isMinor: true,
    birthDate: '2015-09-23',
    guardianName: 'Carlos Cacheda',
    guardianRelation: 'Padre',
    guardianPhone: '+34 610 21 01 02',
    guardianEmail: 'familia.cacheda@correo.es',
  },
  'aroa-seoane': {
    isMinor: true,
    birthDate: '2016-11-05',
    guardianName: 'Beatriz Seoane',
    guardianRelation: 'Madre',
    guardianPhone: '+34 610 21 01 03',
    guardianEmail: 'familia.seoane@correo.es',
  },
  'biel-dopico': {
    isMinor: true,
    birthDate: '2017-02-19',
    guardianName: 'Óscar Dopico',
    guardianRelation: 'Padre',
    guardianPhone: '+34 610 21 01 04',
    guardianEmail: 'familia.dopico@correo.es',
  },
  // ag-2: Escuela juvenil competición (13–17 años)
  'xiana-bouza': {
    isMinor: true,
    birthDate: '2011-06-14',
    guardianName: 'Silvia Bouza',
    guardianRelation: 'Madre',
    guardianPhone: '+34 610 22 02 11',
    guardianEmail: 'familia.bouza@correo.es',
  },
  'anton-regueira': {
    isMinor: true,
    birthDate: '2010-03-08',
    guardianName: 'Xosé Regueira',
    guardianRelation: 'Padre',
    guardianPhone: '+34 610 22 02 12',
    guardianEmail: 'familia.regueira@correo.es',
  },
  'martin-lema': {
    isMinor: true,
    birthDate: '2011-10-27',
    guardianName: 'Ana Lema',
    guardianRelation: 'Madre',
    guardianPhone: '+34 610 22 02 13',
    guardianEmail: 'familia.lema@correo.es',
  },
  'uxia-calvo': {
    isMinor: true,
    birthDate: '2012-01-30',
    guardianName: 'Manuel Calvo',
    guardianRelation: 'Padre',
    guardianPhone: '+34 610 22 02 14',
    guardianEmail: 'familia.calvo@correo.es',
  },
  'leo-fraga': {
    isMinor: true,
    birthDate: '2012-07-11',
    guardianName: 'Laura Fraga',
    guardianRelation: 'Madre',
    guardianPhone: '+34 610 22 02 15',
    guardianEmail: 'familia.fraga@correo.es',
  },
};

export function capitalizeLabel(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

export function resolveEffectiveFeeStatus(
  record: AcademyFeeRecord,
  todayIso: string = getTodayIso()
): AcademyFeeStatus {
  if (record.status === 'paid' || Boolean(record.paidDate)) {
    return 'paid';
  }
  if (record.dueDate && record.dueDate < todayIso) {
    return 'overdue';
  }
  return 'pending';
}

export function normalizeFeeRecord(
  record: AcademyFeeRecord,
  todayIso: string = getTodayIso()
): AcademyFeeRecord {
  const effectiveStatus = resolveEffectiveFeeStatus(record, todayIso);
  const validLastReminder =
    record.lastReminderAt && record.lastReminderAt <= todayIso
      ? record.lastReminderAt
      : undefined;
  const validPaidDate =
    record.paidDate && record.paidDate <= todayIso
      ? record.paidDate
      : effectiveStatus === 'paid'
        ? todayIso
        : undefined;
  const nextRemindersCount = validLastReminder ? Math.max(1, record.remindersCount || 0) : 0;

  if (
    effectiveStatus === record.status &&
    validLastReminder === record.lastReminderAt &&
    validPaidDate === record.paidDate &&
    nextRemindersCount === record.remindersCount
  ) {
    return record;
  }

  return {
    ...record,
    status: effectiveStatus,
    paidDate: validPaidDate,
    lastReminderAt: validLastReminder,
    remindersCount: nextRemindersCount,
  };
}

export function buildInitialFeeRecords(
  groups: AcademyGroup[],
  students: ClubCoachStudent[]
): AcademyFeeRecord[] {
  const todayIso = getTodayIso();
  const m0 = getRelativeMonthMeta(0);
  const m1 = getRelativeMonthMeta(-1);
  const studentByName = new Map(students.map((s) => [s.name.toLowerCase(), s]));
  const records: AcademyFeeRecord[] = [];
  let seq = 0;

  for (const grp of groups) {
    const fee = typeof grp.monthlyFee === 'number' ? grp.monthlyFee : 65;
    for (const memberName of grp.students) {
      const matched = studentByName.get(memberName.toLowerCase());
      const stId = matched?.id || slugifyStudentKey(memberName);
      seq += 1;

      // Keep Marcos Pardo paid (matches the student area 100%)
      const isCurrentUnpaid =
        stId === 'diego-carballo' ||
        stId === 'hugo-manso' ||
        stId === 'aroa-seoane' ||
        stId === 'clara-bermudez';

      const dueDate0 = `${m0.isoPrefix}-05`;
      const paidCandidate0 = `${m0.isoPrefix}-02`;
      const paidDate0 = isCurrentUnpaid
        ? undefined
        : paidCandidate0 <= todayIso
          ? paidCandidate0
          : todayIso;

      const methods = [
        'Domiciliación SEPA',
        'Tarjeta bancaria',
        'Bizum',
        'Transferencia',
      ];
      const method = stId === 'marcos-pardo' ? 'Domiciliación SEPA' : methods[seq % methods.length];

      const rec0: AcademyFeeRecord = normalizeFeeRecord(
        {
          id: `fee-${grp.id}-${stId}-${m0.isoPrefix}`,
          studentId: stId,
          studentName: matched?.name || memberName,
          groupId: grp.id,
          groupName: grp.name,
          monthKey: m0.isoPrefix,
          periodLabel: capitalizeLabel(m0.labelEs),
          amount: fee,
          status: isCurrentUnpaid ? 'pending' : 'paid',
          dueDate: dueDate0,
          paidDate: paidDate0,
          method,
          remindersCount: 0,
        },
        todayIso
      );
      records.push(rec0);

      const isPrevUnpaid = stId === 'diego-carballo' || stId === 'hugo-manso';
      const dueDate1 = `${m1.isoPrefix}-05`;
      const prevReminderCandidate = `${m1.isoPrefix}-08`;
      const validPrevReminder =
        isPrevUnpaid && prevReminderCandidate <= todayIso ? prevReminderCandidate : undefined;

      const rec1: AcademyFeeRecord = normalizeFeeRecord(
        {
          id: `fee-${grp.id}-${stId}-${m1.isoPrefix}`,
          studentId: stId,
          studentName: matched?.name || memberName,
          groupId: grp.id,
          groupName: grp.name,
          monthKey: m1.isoPrefix,
          periodLabel: capitalizeLabel(m1.labelEs),
          amount: fee,
          status: isPrevUnpaid ? 'pending' : 'paid',
          dueDate: dueDate1,
          paidDate: isPrevUnpaid ? undefined : `${m1.isoPrefix}-03`,
          method,
          remindersCount: validPrevReminder ? 1 : 0,
          lastReminderAt: validPrevReminder,
        },
        todayIso
      );
      records.push(rec1);
    }
  }

  return records;
}

export function getInitialDirectorExtras(
  groups: AcademyGroup[],
  students: ClubCoachStudent[],
  defaultAddress: string,
  defaultCity: string,
  defaultPhone: string,
  defaultEmail: string
): PersistedAcademyDirectorExtras {
  const today = getTodayIso();
  const baseVenues: AcademyVenue[] = ACADEMY_ELITE_VENUES.map((v, idx) =>
    idx === 0
      ? {
          ...v,
          address: defaultAddress || v.address,
          city: defaultCity || v.city,
          contactPhone: defaultPhone || v.contactPhone,
          courts: [...v.courts],
        }
      : { ...v, courts: [...v.courts] }
  );

  const waitlist: AcademyWaitlistEntry[] = [
    {
      id: 'wl-1',
      groupId: 'ag-4',
      studentName: 'Sonia Míguez',
      level: 3.4,
      phone: '+34 644 12 31 01',
      email: 'sonia.miguez@correo.es',
      isMinor: false,
      notes: 'Disponible martes y jueves a partir de las 19:00.',
      createdAt: `${today}T09:15:00.000Z`,
    },
    {
      id: 'wl-2',
      groupId: 'ag-4',
      studentName: 'Rubén Prieto',
      level: 3.6,
      phone: '+34 644 12 31 02',
      email: 'ruben.prieto@correo.es',
      isMinor: false,
      notes: 'Prueba de nivel ya completada con Noelia Ferreiro.',
      createdAt: `${today}T10:40:00.000Z`,
    },
    {
      id: 'wl-3',
      groupId: 'ag-1',
      studentName: 'Vera Salgado',
      level: 1.4,
      phone: '+34 644 12 31 03',
      email: 'familia.salgado@correo.es',
      isMinor: true,
      guardianName: 'Cristina Salgado',
      guardianPhone: '+34 644 12 31 03',
      notes: '10 años. Busca plaza para empezar con su hermana.',
      createdAt: `${today}T11:20:00.000Z`,
    },
  ];

  return {
    feeRecords: buildInitialFeeRecords(groups, students),
    waitlist,
    venues: baseVenues,
    settings: {
      recoveryNoticeHours: 24,
      autoFeeReminders: true,
      admissionsOpen: true,
      admissionsEmail: defaultEmail || 'hola@academiapadelelite.es',
      invoicePrefix: 'APE',
    },
    guardiansByStudentId: { ...DEFAULT_GUARDIAN_SEEDS },
  };
}

export function loadDirectorExtras(
  groups: AcademyGroup[],
  students: ClubCoachStudent[],
  defaultAddress: string,
  defaultCity: string,
  defaultPhone: string,
  defaultEmail: string
): PersistedAcademyDirectorExtras {
  const fallback = getInitialDirectorExtras(
    groups,
    students,
    defaultAddress,
    defaultCity,
    defaultPhone,
    defaultEmail
  );
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(ACADEMY_DIRECTOR_EXTRAS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedAcademyDirectorExtras>;
    const todayIso = getTodayIso();
    const rawFees =
      Array.isArray(parsed.feeRecords) && parsed.feeRecords.length > 0
        ? parsed.feeRecords
        : fallback.feeRecords;
    return {
      feeRecords: rawFees.map((r) => normalizeFeeRecord(r, todayIso)),
      waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : fallback.waitlist,
      venues:
        Array.isArray(parsed.venues) && parsed.venues.length > 0
          ? parsed.venues
          : fallback.venues,
      settings: parsed.settings
        ? { ...fallback.settings, ...parsed.settings }
        : fallback.settings,
      guardiansByStudentId: parsed.guardiansByStudentId
        ? { ...DEFAULT_GUARDIAN_SEEDS, ...parsed.guardiansByStudentId }
        : fallback.guardiansByStudentId,
    };
  } catch {
    return fallback;
  }
}

export function saveDirectorExtras(extras: PersistedAcademyDirectorExtras): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACADEMY_DIRECTOR_EXTRAS_KEY, JSON.stringify(extras));
    window.dispatchEvent(new CustomEvent(ACADEMY_DIRECTOR_EXTRAS_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function enrichStudentWithGuardian(
  student: ClubCoachStudent,
  guardiansByStudentId: Record<string, AcademyStudentGuardianSeed>
): ClubCoachStudent {
  const seed = guardiansByStudentId[student.id];
  if (!seed) return student;
  return {
    ...student,
    isMinor: student.isMinor ?? seed.isMinor,
    birthDate: student.birthDate || seed.birthDate,
    guardianName: student.guardianName || seed.guardianName,
    guardianRelation: student.guardianRelation || seed.guardianRelation,
    guardianPhone: student.guardianPhone || seed.guardianPhone,
    guardianEmail: student.guardianEmail || seed.guardianEmail,
  };
}

export function deriveStudentFeeStatus(
  feeRecords: AcademyFeeRecord[],
  studentId: string,
  monthKey?: string
): {
  status: AcademyFeeStatus | 'none';
  label: string;
  record: AcademyFeeRecord | null;
} {
  const targetMonth = monthKey || getRelativeMonthMeta(0).isoPrefix;
  const rawRecord =
    feeRecords.find((r) => r.studentId === studentId && r.monthKey === targetMonth) || null;
  if (!rawRecord) {
    return { status: 'none', label: 'Sin cuota', record: null };
  }
  const record = normalizeFeeRecord(rawRecord);
  const label =
    record.status === 'paid'
      ? 'Al día'
      : record.status === 'overdue'
        ? 'Impagada'
        : 'Pendiente';
  return { status: record.status, label, record };
}

export function computeMonthlyFeeTotals(
  feeRecords: AcademyFeeRecord[],
  monthKey: string
): {
  collected: number;
  pending: number;
  overdue: number;
  expected: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
  records: AcademyFeeRecord[];
} {
  const todayIso = getTodayIso();
  const records = feeRecords
    .filter((r) => r.monthKey === monthKey)
    .map((r) => normalizeFeeRecord(r, todayIso));
  let collected = 0;
  let pending = 0;
  let overdue = 0;
  let paidCount = 0;
  let pendingCount = 0;
  let overdueCount = 0;

  for (const r of records) {
    if (r.status === 'paid') {
      collected += r.amount;
      paidCount += 1;
    } else if (r.status === 'overdue') {
      overdue += r.amount;
      overdueCount += 1;
    } else {
      pending += r.amount;
      pendingCount += 1;
    }
  }

  return {
    collected,
    pending,
    overdue,
    expected: collected + pending + overdue,
    paidCount,
    pendingCount,
    overdueCount,
    records,
  };
}

export function parseNumericLevelRange(
  levelRange?: string
): { min: number; max: number } | null {
  if (!levelRange) return null;
  const norm = levelRange.replace(/,/g, '.');
  const plusMatch = norm.match(/(\d+(?:\.\d+)?)\s*\+/);
  if (plusMatch) {
    return { min: Number(plusMatch[1]), max: 7 };
  }
  const rangeMatch = norm.match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    const a = Number(rangeMatch[1]);
    const b = Number(rangeMatch[2]);
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }
  return null;
}

export interface GroupOverlapConflict {
  conflictType: 'monitor' | 'court';
  groupId: string;
  groupName: string;
  coachName: string;
  courtName: string;
  venueId?: string;
  venueName?: string;
  sharedDays: string[];
  existingSchedule: string;
}

function normDay(day: string): string {
  return day
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normCourt(court?: string): string {
  return (court || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function checkMonitorScheduleOverlap(
  groups: AcademyGroup[],
  candidate: {
    coachId: string;
    venueId?: string;
    courtName?: string;
    days: string[];
    schedule: string;
    durationMinutes: number;
  },
  excludeGroupId?: string | null,
  venues: AcademyVenue[] = ACADEMY_ELITE_VENUES
): GroupOverlapConflict | null {
  if (!candidate.coachId || candidate.days.length === 0) return null;
  const candRange = parseTimeRangeMinutes(candidate.schedule, candidate.durationMinutes);
  const candDays = new Set(candidate.days.map(normDay));
  const candCourt = normCourt(candidate.courtName);
  const candVenue = resolveAcademyVenueForEntity(
    { venueId: candidate.venueId, courtName: candidate.courtName },
    venues
  );

  for (const existing of groups) {
    if (excludeGroupId && existing.id === excludeGroupId) continue;

    const existingVenue = resolveAcademyVenueForEntity(existing, venues);
    const sameCoach = existing.coachId === candidate.coachId;
    const sameCourtName = Boolean(candCourt) && normCourt(existing.courtName) === candCourt;
    const sameVenue =
      !candVenue || !existingVenue ? true : candVenue.id === existingVenue.id;
    const sameCourt = sameCourtName && sameVenue;
    if (!sameCoach && !sameCourt) continue;

    const sharedDays = existing.days.filter((d) => candDays.has(normDay(d)));
    if (sharedDays.length === 0) continue;

    const durMatch = existing.durationLabel?.match(/(\d+)/);
    const existingDur = durMatch ? Number(durMatch[1]) : 60;
    const existRange = parseTimeRangeMinutes(existing.schedule, existingDur);

    const overlaps = candRange.start < existRange.end && existRange.start < candRange.end;
    if (overlaps) {
      const coachName =
        ACADEMY_ELITE_MONITORS.find((m) => m.id === existing.coachId)?.name || 'Monitor';
      return {
        conflictType: sameCoach ? 'monitor' : 'court',
        groupId: existing.id,
        groupName: existing.name,
        coachName,
        courtName: existing.courtName,
        venueId: existingVenue?.id,
        venueName: existingVenue?.name,
        sharedDays,
        existingSchedule: existing.schedule,
      };
    }
  }
  return null;
}

export function findConflictFreeGroupDefaults(
  groups: AcademyGroup[],
  availableCourts: string[] = ACADEMY_ELITE_COURTS,
  venues: AcademyVenue[] = ACADEMY_ELITE_VENUES
): {
  coachId: string;
  days: string[];
  startTime: string;
  endTime: string;
  venueId: string;
  courtName: string;
} {
  const courts = availableCourts.length > 0 ? availableCourts : ACADEMY_ELITE_COURTS;
  const dayOptions: string[][] = [
    ['Lunes', 'Miércoles'],
    ['Martes', 'Jueves'],
    ['Viernes'],
    ['Sábado'],
    ['Lunes', 'Viernes'],
    ['Martes', 'Viernes'],
  ];
  const slotOptions: Array<{ start: string; end: string; duration: number }> = [
    { start: '16:00', end: '17:15', duration: 75 },
    { start: '17:15', end: '18:30', duration: 75 },
    { start: '18:30', end: '19:45', duration: 75 },
    { start: '19:45', end: '21:00', duration: 75 },
    { start: '10:00', end: '11:15', duration: 75 },
    { start: '11:15', end: '12:30', duration: 75 },
    { start: '12:30', end: '13:45', duration: 75 },
    { start: '15:00', end: '16:15', duration: 75 },
    { start: '21:00', end: '22:15', duration: 75 },
  ];

  for (const days of dayOptions) {
    for (const slot of slotOptions) {
      for (const monitor of ACADEMY_ELITE_MONITORS) {
        for (const courtName of courts) {
          const venue = resolveAcademyVenueForEntity({ courtName }, venues);
          const conflict = checkMonitorScheduleOverlap(
            groups,
            {
              coachId: monitor.id,
              venueId: venue?.id,
              courtName,
              days,
              schedule: `${slot.start} - ${slot.end}`,
              durationMinutes: slot.duration,
            },
            null,
            venues
          );
          if (!conflict) {
            return {
              coachId: monitor.id,
              days,
              startTime: slot.start,
              endTime: slot.end,
              venueId: venue?.id || venues[0]?.id || '',
              courtName,
            };
          }
        }
      }
    }
  }

  const fallbackVenue = resolveAcademyVenueForEntity({ courtName: courts[0] }, venues);
  return {
    coachId: ACADEMY_ELITE_MONITORS[0].id,
    days: ['Viernes'],
    startTime: '15:00',
    endTime: '16:15',
    venueId: fallbackVenue?.id || venues[0]?.id || '',
    courtName: courts[0],
  };
}

export interface LevelCompatibilityIssue {
  studentName: string;
  studentLevel: number;
  rangeLabel: string;
}

export function checkStudentsLevelCompatibility(
  allStudents: ClubCoachStudent[],
  assignedStudentNames: string[],
  levelRangeLabel: string
): LevelCompatibilityIssue[] {
  const range = parseNumericLevelRange(levelRangeLabel);
  if (!range) return [];
  const byName = new Map(allStudents.map((s) => [s.name.toLowerCase(), s]));
  const issues: LevelCompatibilityIssue[] = [];

  for (const name of assignedStudentNames) {
    const st = byName.get(name.toLowerCase());
    if (!st) continue;
    if (st.level < range.min || st.level > range.max) {
      issues.push({
        studentName: st.name,
        studentLevel: st.level,
        rangeLabel: levelRangeLabel,
      });
    }
  }
  return issues;
}
