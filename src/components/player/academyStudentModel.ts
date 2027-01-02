import {
  ACADEMY_DEFAULT_STUDENT_GROUP_ID,
  ACADEMY_DEFAULT_STUDENT_ID,
  ACADEMY_ELITE_MONITORS,
  ACADEMY_ELITE_VENUES,
  academyCourtStatusLabel,
  academyVenueTypeLabel,
  buildAcademyMonitorNameById,
  buildInitialAcademySessions,
  formatAcademyDoubleCancellationPolicy,
  resolveAcademyCourtStatus,
  resolveAcademyRecoveryNoticeHours,
  resolveAcademyVenueForEntity,
  type AcademyCourtFeePayer,
  type AcademyCourtStatus,
  type AcademyGroup,
  type AcademyMonitor,
  type AcademyVenue,
  type AcademyVenueType,
  type PersistedAcademyState,
} from '../../data/academyEliteData';
import {
  formatSessionDate,
  isSessionPast,
  parseTimeRangeMinutes,
  slugifyStudentKey,
  type ClubCoachSession,
  type ClubCoachStudent,
} from '../coach/clubCoachData';
import { getRelativeMonthMeta, getTodayIso } from '../../lib/format';

export type AttendanceStatus = 'attended' | 'excused_absence' | 'upcoming' | 'canceled';

export interface AcademyStudentSessionView {
  id: string;
  date: string;
  dateLabel: string;
  timeRange: string;
  startTime: string;
  durationMinutes: number;
  title: string;
  objective: string;
  coachName: string;
  coachId: string;
  courtName: string;
  venueName: string;
  venueType: AcademyVenueType;
  venueTypeLabel: string;
  venueAddress: string;
  courtStatus: AcademyCourtStatus;
  courtStatusLabel: string;
  courtCancellationHours: number;
  courtCostPerSession: number;
  courtCostPayer: AcademyCourtFeePayer;
  groupName: string;
  groupId: string;
  isPast: boolean;
  attendance: AttendanceStatus;
  attendanceLabel: string;
  coachNotePrivate: string;
  groupNote: string;
  drills: string[];
  makeupRequested?: boolean;
}

export interface AcademyStudentPayment {
  id: string;
  periodLabel: string;
  shortPeriod: string;
  amount: number;
  status: 'paid' | 'pending';
  statusLabel: string;
  dueDate: string;
  paidDate?: string;
  method: string;
  reference: string;
  concept: string;
}

export interface AcademyStudentNotice {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  author: string;
  read: boolean;
  kind: 'class' | 'group' | 'payment' | 'makeup';
  targetSessionId?: string;
}

export interface AcademyMakeupOption {
  id: string;
  groupId: string;
  groupName: string;
  levelRange: string;
  coachName: string;
  date: string;
  dateLabel: string;
  timeRange: string;
  courtName: string;
  venueName: string;
  venueTypeLabel: string;
  courtStatus: AcademyCourtStatus;
  courtStatusLabel: string;
  spotsLabel: string;
}

export interface AcademyMakeupRequest {
  id: string;
  missedSessionId: string;
  targetOptionId: string;
  targetLabel: string;
  reason: string;
  createdAt: string;
  status: 'pending' | 'confirmed';
}

export interface AcademyStudentPreferences {
  name: string;
  phone: string;
  email: string;
  hand: string;
  position: string;
  emergencyContact: string;
  paymentMethod: string;
  notifyCoachNotes: boolean;
  notifyClassReminders: boolean;
  notifyScheduleChanges: boolean;
  notifyPaymentReceipts: boolean;
  notifyMakeupSlots: boolean;
  channelPush: boolean;
  channelWhatsapp: boolean;
  channelEmail: boolean;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
  readNoticeIds: string[];
  excusedUpcomingIds: string[];
  makeupRequests: AcademyMakeupRequest[];
}

export const ACADEMY_STUDENT_PREFS_KEY = 'setmio_acad_student_state_v1';

export function buildDefaultStudentPrefs(student?: ClubCoachStudent | null): AcademyStudentPreferences {
  return {
    name: student?.name || 'Marcos Pardo',
    phone: student?.phone || '+34 610 24 04 01',
    email: student?.email || 'marcos.pardo@correo.es',
    hand: student?.hand || 'Diestro/a',
    position: student?.position || 'Revés',
    emergencyContact: '+34 610 24 04 99',
    paymentMethod: 'Domiciliación SEPA · ES42 ···· 3910',
    notifyCoachNotes: true,
    notifyClassReminders: true,
    notifyScheduleChanges: true,
    notifyPaymentReceipts: true,
    notifyMakeupSlots: true,
    channelPush: true,
    channelWhatsapp: true,
    channelEmail: true,
    quietHoursEnabled: true,
    quietStart: '23:00',
    quietEnd: '08:30',
    readNoticeIds: [],
    excusedUpcomingIds: [],
    makeupRequests: [],
  };
}

export function loadAcademyStudentPrefs(student?: ClubCoachStudent | null): AcademyStudentPreferences {
  const defaults = buildDefaultStudentPrefs(student);
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(ACADEMY_STUDENT_PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AcademyStudentPreferences>;
    return {
      ...defaults,
      ...parsed,
      readNoticeIds: Array.isArray(parsed.readNoticeIds) ? parsed.readNoticeIds : [],
      excusedUpcomingIds: Array.isArray(parsed.excusedUpcomingIds) ? parsed.excusedUpcomingIds : [],
      makeupRequests: Array.isArray(parsed.makeupRequests) ? parsed.makeupRequests : [],
    };
  } catch {
    return defaults;
  }
}

export function saveAcademyStudentPrefs(prefs: AcademyStudentPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACADEMY_STUDENT_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export interface AcademyClassmateView {
  id: string;
  name: string;
  isCurrentStudent: boolean;
  level: number;
  position: string;
  hand: string;
  sessionsCount: number;
}

export interface AcademyStudentDashboardData {
  student: ClubCoachStudent;
  group: AcademyGroup;
  monitor: AcademyMonitor;
  venueAddress: string;
  groupVenue: AcademyVenue | null;
  groupCourtStatus: AcademyCourtStatus;
  groupCourtStatusLabel: string;
  recoveryNoticeHours: number;
  cancellationPolicy: {
    classPolicy: string;
    courtPolicy: string;
  };
  classmates: AcademyClassmateView[];
  allSessions: AcademyStudentSessionView[];
  upcomingSessions: AcademyStudentSessionView[];
  pastSessions: AcademyStudentSessionView[];
  nextSession: AcademyStudentSessionView | null;
  allMissedSessions: AcademyStudentSessionView[];
  recoverableSessions: AcademyStudentSessionView[];
  attendedCount: number;
  missedCount: number;
  currentMonthPayment: AcademyStudentPayment;
  payments: AcademyStudentPayment[];
  notices: AcademyStudentNotice[];
  makeupOptions: AcademyMakeupOption[];
}

export function parseGroupLevelRange(levelRange: string): { min: number; max: number } | null {
  const normalized = levelRange.replace(/,/g, '.');
  const plusMatch = normalized.match(/(\d+(?:\.\d+)?)\s*\+/);
  if (plusMatch) {
    return { min: Number(plusMatch[1]), max: 7 };
  }
  const rangeMatch = normalized.match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    const a = Number(rangeMatch[1]);
    const b = Number(rangeMatch[2]);
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }
  return null;
}

export function isStudentLevelCompatibleWithGroup(
  studentLevel: number,
  group: AcademyGroup
): boolean {
  const range = parseGroupLevelRange(group.levelRange);
  if (!range) return false;
  return studentLevel >= range.min && studentLevel <= range.max;
}

export function getMakeupOptionsForMissedSession(
  options: AcademyMakeupOption[],
  missedSession?: AcademyStudentSessionView | null
): AcademyMakeupOption[] {
  if (!missedSession) return [];
  return options.filter((opt) => opt.date > missedSession.date);
}

function getSessionStartHm(session: ClubCoachSession): string {
  const m = session.time.match(/(\d{1,2}:\d{2})/);
  return m ? m[0] : '19:30';
}

function buildPrivateCoachNote(
  session: ClubCoachSession,
  student: ClubCoachStudent,
  attendance: AttendanceStatus,
  monitorName: string
): string {
  if (attendance === 'excused_absence') {
    if (isSessionPast(session)) {
      return `${monitorName} registró tu ausencia justificada en esta sesión. Puedes solicitar recuperación en una plaza compatible posterior sin coste adicional.`;
    }
    return `Has avisado de tu ausencia para esta sesión. En cuanto pase su fecha aparecerá disponible para recuperar en un grupo compatible.`;
  }
  if (attendance === 'attended') {
    return (
      student.notes ||
      `Buen ritmo en "${session.focusTopic}". Seguir reforzando profundidad de globo y posición en red.`
    );
  }
  return `Objetivo individual para esta sesión: mantener la estabilidad de muñeca en el bloque de "${session.focusTopic}" y comunicar cada bola al medio.`;
}

function buildDrillsForTopic(topic: string, durationMinutes: number): string[] {
  const warmup = Math.max(10, Math.round(durationMinutes * 0.16));
  const main = Math.max(25, Math.round(durationMinutes * 0.56));
  const matchplay = Math.max(15, durationMinutes - warmup - main);
  return [
    `Activación técnica y movilidad articular (${warmup} min)`,
    `Bloque principal: ${topic} (${main} min)`,
    `Puntos condicionados 2v2 y corrección táctica (${matchplay} min)`,
  ];
}

export function buildAcademyStudentDashboardData(
  state: PersistedAcademyState,
  prefs: AcademyStudentPreferences,
  venueAddress: string
): AcademyStudentDashboardData {
  // 1. Resolve canonical student (Marcos Pardo) and his live group (ag-4)
  const student =
    state.students.find((s) => s.id === ACADEMY_DEFAULT_STUDENT_ID) ||
    state.students.find((s) => slugifyStudentKey(s.name) === ACADEMY_DEFAULT_STUDENT_ID) ||
    state.students[0];

  const studentGroup =
    state.groups.find((g) =>
      g.students.some((name) => slugifyStudentKey(name) === student.id || name === student.name)
    ) ||
    state.groups.find((g) => g.id === ACADEMY_DEFAULT_STUDENT_GROUP_ID) ||
    state.groups[0];

  const monitor =
    ACADEMY_ELITE_MONITORS.find((m) => m.id === studentGroup.coachId) ||
    ACADEMY_ELITE_MONITORS[0];

  const allVenues: AcademyVenue[] =
    state.venues && state.venues.length > 0 ? state.venues : ACADEMY_ELITE_VENUES;
  const groupVenue = resolveAcademyVenueForEntity(studentGroup, allVenues) || null;
  const groupCourtStatus = resolveAcademyCourtStatus(studentGroup, groupVenue);
  const groupCourtStatusLabel = academyCourtStatusLabel(groupCourtStatus);
  const recoveryNoticeHours = resolveAcademyRecoveryNoticeHours();
  const cancellationPolicy = formatAcademyDoubleCancellationPolicy(
    recoveryNoticeHours,
    groupVenue || ACADEMY_ELITE_VENUES[0]
  );

  // 2. Build classmates directly from the group's live roster
  const classmates: AcademyClassmateView[] = studentGroup.students.map((memberName) => {
    const matched = state.students.find(
      (s) =>
        s.name.toLowerCase() === memberName.toLowerCase() ||
        slugifyStudentKey(s.name) === slugifyStudentKey(memberName)
    );
    const id = matched?.id || slugifyStudentKey(memberName);
    return {
      id,
      name: matched?.name || memberName,
      isCurrentStudent: id === student.id,
      level: matched?.level ?? 3.5,
      position: matched?.position || 'Ambas posiciones',
      hand: matched?.hand || 'Diestro/a',
      sessionsCount: matched?.sessionsCount ?? 0,
    };
  });

  // 3. Derive sessions strictly from academyState.sessions for the student's group.
  // If persisted sessions are strictly from an older month, regenerate in memory for the active month
  // without mutating Director's localStorage state.
  const todayIso = getTodayIso();
  const currentMonthPrefix = todayIso.slice(0, 7);
  const rawPool = state.sessions.some((s) => s.date.startsWith(currentMonthPrefix))
    ? state.sessions
    : buildInitialAcademySessions(state.groups);

  let groupRawSessions = rawPool
    .filter(
      (s) =>
        s.groupId === studentGroup.id ||
        s.studentName.toLowerCase() === studentGroup.name.toLowerCase()
    )
    .sort((a, b) => {
      const byDate = a.date.localeCompare(b.date);
      if (byDate !== 0) return byDate;
      return (
        parseTimeRangeMinutes(a.time, a.durationMinutes).start -
        parseTimeRangeMinutes(b.time, b.durationMinutes).start
      );
    });

  // Safety check: if all sessions of this month are already in the past (e.g. very end of month),
  // also append next month's generated sessions from the same group schedule so the student
  // always sees accurate real upcoming sessions when future classes exist on the calendar.
  const hasFutureInPool = groupRawSessions.some((s) => s.status !== 'completed' && !isSessionPast(s));
  if (!hasFutureInPool) {
    const nextMonth = getRelativeMonthMeta(1);
    const [ny, nm] = nextMonth.isoPrefix.split('-').map(Number);
    const daysInNext = new Date(ny, nm, 0).getDate();
    const spanishDays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const norm = (v: string) =>
      v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const groupDaysSet = new Set(studentGroup.days.map(norm));
    const extras: ClubCoachSession[] = [];
    for (let d = 1; d <= daysInNext; d++) {
      const dt = new Date(ny, nm - 1, d);
      if (!groupDaysSet.has(norm(spanishDays[dt.getDay()]))) continue;
      const iso = `${nextMonth.isoPrefix}-${String(d).padStart(2, '0')}`;
      const durMatch = studentGroup.durationLabel.match(/(\d+)/);
      extras.push({
        id: `acad-ses-${studentGroup.id}-${iso}`,
        coachId: studentGroup.coachId,
        type: 'group_monthly',
        studentName: studentGroup.name,
        studentPhone: monitor.phone,
        courtName: studentGroup.courtName,
        venueId: studentGroup.venueId,
        courtStatus: groupCourtStatus,
        date: iso,
        time: studentGroup.schedule,
        durationMinutes: durMatch ? Number(durMatch[1]) : 75,
        status: 'confirmed',
        focusTopic: studentGroup.nextTopic,
        groupNote: studentGroup.lastNote,
        groupId: studentGroup.id,
      });
    }
    groupRawSessions = [...groupRawSessions, ...extras];
  }

  // Pick a deterministic past session to represent an excused absence when there are past sessions,
  // so the student has a real missed class available to recover.
  const rawPastList = groupRawSessions.filter((s) => s.status === 'completed' || isSessionPast(s));
  const defaultMissedSessionId =
    rawPastList.length > 0 ? rawPastList[rawPastList.length - 1].id : null;

  const makeupByMissedId = new Map(
    prefs.makeupRequests.map((req) => [req.missedSessionId, req])
  );

  const allSessions: AcademyStudentSessionView[] = groupRawSessions.map((ses) => {
    const past = ses.status === 'completed' || isSessionPast(ses);
    const excusedByUser = prefs.excusedUpcomingIds.includes(ses.id);
    const isDefaultMissed = past && ses.id === defaultMissedSessionId;
    const attendance: AttendanceStatus =
      (ses.status as string) === 'canceled'
        ? 'canceled'
        : excusedByUser || isDefaultMissed
          ? 'excused_absence'
          : past
            ? 'attended'
            : 'upcoming';

    const attendanceLabel =
      attendance === 'attended'
        ? 'Asistió'
        : attendance === 'excused_absence'
          ? 'Falta justificada'
          : attendance === 'canceled'
            ? 'Cancelada'
            : 'Próxima';

    const startTime = getSessionStartHm(ses);
    const coachName = buildAcademyMonitorNameById(ses.coachId, ACADEMY_ELITE_MONITORS);
    const sesVenue =
      resolveAcademyVenueForEntity(
        { venueId: ses.venueId || studentGroup.venueId, courtName: ses.courtName },
        allVenues
      ) || groupVenue;
    const sesCourtStatus = resolveAcademyCourtStatus(
      { courtStatus: ses.courtStatus || studentGroup.courtStatus },
      sesVenue
    );
    const sesAddress = sesVenue
      ? `${sesVenue.address}${sesVenue.city ? `, ${sesVenue.city}` : ''}`
      : venueAddress;

    return {
      id: ses.id,
      date: ses.date,
      dateLabel: `${formatSessionDate(ses.date)} · ${startTime} h`,
      timeRange: ses.time.replace(/\s*-\s*/, ' – '),
      startTime,
      durationMinutes: ses.durationMinutes,
      title: ses.focusTopic,
      objective: ses.focusTopic,
      coachName,
      coachId: ses.coachId,
      courtName: ses.courtName,
      venueName: sesVenue?.name || 'Sede de la academia',
      venueType: sesVenue?.type || 'own_court',
      venueTypeLabel: sesVenue ? academyVenueTypeLabel(sesVenue.type) : 'Pista propia',
      venueAddress: sesAddress,
      courtStatus: sesCourtStatus,
      courtStatusLabel: academyCourtStatusLabel(sesCourtStatus),
      courtCancellationHours: sesVenue?.courtCancellationHours ?? 24,
      courtCostPerSession: sesVenue?.courtCostPerSession ?? 0,
      courtCostPayer: sesVenue?.courtCostPayer ?? 'included',
      groupName: studentGroup.name,
      groupId: studentGroup.id,
      isPast: past,
      attendance,
      attendanceLabel,
      coachNotePrivate: buildPrivateCoachNote(ses, student, attendance, coachName),
      groupNote:
        ses.groupNote ||
        studentGroup.lastNote ||
        'Sesión incluida en la planificación mensual del grupo.',
      drills: buildDrillsForTopic(ses.focusTopic, ses.durationMinutes),
      makeupRequested: makeupByMissedId.has(ses.id),
    };
  });

  const upcomingSessions = allSessions.filter((s) => !s.isPast && s.attendance !== 'canceled');
  const pastSessions = allSessions.filter((s) => s.isPast).reverse();
  const nextSession = upcomingSessions[0] || null;

  // Only PAST sessions with a marked absence can be recovered.
  // Pending recovery sessions exclude ones that already have a makeup request submitted.
  const allMissedSessions = allSessions.filter(
    (s) => s.isPast && s.attendance === 'excused_absence'
  );
  const recoverableSessions = allMissedSessions.filter((s) => !s.makeupRequested);

  const attendedCount = allSessions.filter((s) => s.attendance === 'attended').length;
  const missedCount = recoverableSessions.length;

  // 4. Payments derived directly from group.monthlyFee (exact same price as Director & Web)
  const m0 = getRelativeMonthMeta(0);
  const m1 = getRelativeMonthMeta(-1);
  const m2 = getRelativeMonthMeta(-2);
  const fee = studentGroup.monthlyFee;
  const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

  const payments: AcademyStudentPayment[] = [
    {
      id: `pay-${studentGroup.id}-${m0.isoPrefix}`,
      periodLabel: cap(m0.labelEs),
      shortPeriod: cap(m0.monthNameEs),
      amount: fee,
      status: 'paid',
      statusLabel: 'Pagada',
      dueDate: `05/${m0.isoPrefix.slice(5, 7)}/${m0.isoPrefix.slice(0, 4)}`,
      paidDate: `02/${m0.isoPrefix.slice(5, 7)}/${m0.isoPrefix.slice(0, 4)}`,
      method: prefs.paymentMethod,
      reference: `APE-${m0.isoPrefix}-MP`,
      concept: `Cuota mensual · ${studentGroup.name}`,
    },
    {
      id: `pay-${studentGroup.id}-${m1.isoPrefix}`,
      periodLabel: cap(m1.labelEs),
      shortPeriod: cap(m1.monthNameEs),
      amount: fee,
      status: 'paid',
      statusLabel: 'Pagada',
      dueDate: `05/${m1.isoPrefix.slice(5, 7)}/${m1.isoPrefix.slice(0, 4)}`,
      paidDate: `03/${m1.isoPrefix.slice(5, 7)}/${m1.isoPrefix.slice(0, 4)}`,
      method: prefs.paymentMethod,
      reference: `APE-${m1.isoPrefix}-MP`,
      concept: `Cuota mensual · ${studentGroup.name}`,
    },
    {
      id: `pay-${studentGroup.id}-${m2.isoPrefix}`,
      periodLabel: cap(m2.labelEs),
      shortPeriod: cap(m2.monthNameEs),
      amount: fee,
      status: 'paid',
      statusLabel: 'Pagada',
      dueDate: `05/${m2.isoPrefix.slice(5, 7)}/${m2.isoPrefix.slice(0, 4)}`,
      paidDate: `02/${m2.isoPrefix.slice(5, 7)}/${m2.isoPrefix.slice(0, 4)}`,
      method: prefs.paymentMethod,
      reference: `APE-${m2.isoPrefix}-MP`,
      concept: `Cuota mensual · ${studentGroup.name}`,
    },
  ];

  // 5. Real monitor notices tied strictly to the student's monitor, group, and real sessions
  const readSet = new Set(prefs.readNoticeIds);
  const notices: AcademyStudentNotice[] = [];

  if (nextSession) {
    notices.push({
      id: `acad-notice-next-${nextSession.id}`,
      title: `Próxima clase con ${monitor.name}`,
      message: `${nextSession.dateLabel} · ${nextSession.venueName} (${nextSession.courtName} · ${nextSession.courtStatusLabel}). Trabajaremos: ${nextSession.objective}`,
      timestamp: 'Hoy',
      author: monitor.name,
      read: readSet.has(`acad-notice-next-${nextSession.id}`),
      kind: 'class',
      targetSessionId: nextSession.id,
    });
  }

  notices.push({
    id: `acad-notice-group-${studentGroup.id}`,
    title: 'Nota de tu monitora para el grupo',
    message: studentGroup.lastNote || 'Grupo compensado en ritmo. Recordad llegar 10 minutos antes.',
    timestamp: 'Esta semana',
    author: monitor.name,
    read: readSet.has(`acad-notice-group-${studentGroup.id}`),
    kind: 'group',
  });

  if (recoverableSessions.length > 0) {
    notices.push({
      id: `acad-notice-makeup-${studentGroup.id}`,
      title:
        recoverableSessions.length === 1
          ? 'Tienes 1 clase pasada disponible para recuperar'
          : `Tienes ${recoverableSessions.length} clases pasadas disponibles para recuperar`,
      message: 'Elige una plaza libre posterior en un grupo compatible con tu nivel avisando con al menos 24 h de antelación.',
      timestamp: 'Pendiente',
      author: 'Coordinación de academia',
      read: readSet.has(`acad-notice-makeup-${studentGroup.id}`),
      kind: 'makeup',
    });
  }

  notices.push({
    id: `acad-notice-fee-${m0.isoPrefix}`,
    title: `Cuota de ${cap(m0.monthNameEs)} al día`,
    message: `Pago registrado (${fee.toFixed(2).replace('.', ',')} €) por ${prefs.paymentMethod}.`,
    timestamp: `02/${m0.isoPrefix.slice(5, 7)}`,
    author: 'Administración',
    read: readSet.has(`acad-notice-fee-${m0.isoPrefix}`),
    kind: 'payment',
  });

  // 6. Compatible makeup class options: same category, numeric level range matching student level,
  // real free spot, and strictly future session dates.
  const compatibleGroups = state.groups.filter(
    (g) =>
      g.id !== studentGroup.id &&
      g.category === studentGroup.category &&
      isStudentLevelCompatibleWithGroup(student.level, g) &&
      g.maxStudents - g.students.length > 0
  );
  const makeupOptions: AcademyMakeupOption[] = [];
  for (const grp of compatibleGroups) {
    const free = Math.max(0, grp.maxStudents - grp.students.length);
    if (free === 0) continue;
    let nextGrpSessions = rawPool
      .filter(
        (s) =>
          (s.groupId === grp.id || s.studentName.toLowerCase() === grp.name.toLowerCase()) &&
          s.status !== 'completed' &&
          !isSessionPast(s)
      )
      .sort((a, b) => a.date.localeCompare(b.date));

    // If current month has no future sessions left for this compatible group,
    // generate the upcoming ones from its real weekly schedule.
    if (nextGrpSessions.length === 0) {
      const nextMonth = getRelativeMonthMeta(1);
      const [ny, nm] = nextMonth.isoPrefix.split('-').map(Number);
      const daysInNext = new Date(ny, nm, 0).getDate();
      const spanishDays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const norm = (v: string) =>
        v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const grpDaysSet = new Set(grp.days.map(norm));
      const grpCoachName = buildAcademyMonitorNameById(grp.coachId, ACADEMY_ELITE_MONITORS);
      const durMatch = grp.durationLabel.match(/(\d+)/);
      const generated: ClubCoachSession[] = [];
      for (let d = 1; d <= daysInNext && generated.length < 3; d++) {
        const dt = new Date(ny, nm - 1, d);
        if (!grpDaysSet.has(norm(spanishDays[dt.getDay()]))) continue;
        const iso = `${nextMonth.isoPrefix}-${String(d).padStart(2, '0')}`;
        generated.push({
          id: `acad-ses-${grp.id}-${iso}`,
          coachId: grp.coachId,
          type: 'group_monthly',
          studentName: grp.name,
          studentPhone: grpCoachName,
          courtName: grp.courtName,
          date: iso,
          time: grp.schedule,
          durationMinutes: durMatch ? Number(durMatch[1]) : 75,
          status: 'confirmed',
          focusTopic: grp.nextTopic,
          groupNote: grp.lastNote,
          groupId: grp.id,
        });
      }
      nextGrpSessions = generated;
    }

    for (const s of nextGrpSessions.slice(0, 3)) {
      const startHm = getSessionStartHm(s);
      const optVenue = resolveAcademyVenueForEntity(
        { venueId: s.venueId || grp.venueId, courtName: s.courtName },
        allVenues
      );
      const optCourtStatus = resolveAcademyCourtStatus(
        { courtStatus: s.courtStatus || grp.courtStatus },
        optVenue
      );
      makeupOptions.push({
        id: s.id,
        groupId: grp.id,
        groupName: grp.name,
        levelRange: grp.levelRange,
        coachName: buildAcademyMonitorNameById(s.coachId, ACADEMY_ELITE_MONITORS),
        date: s.date,
        dateLabel: `${formatSessionDate(s.date)} · ${startHm} h`,
        timeRange: s.time.replace(/\s*-\s*/, ' – '),
        courtName: s.courtName,
        venueName: optVenue?.name || 'Sede de la academia',
        venueTypeLabel: optVenue ? academyVenueTypeLabel(optVenue.type) : 'Pista propia',
        courtStatus: optCourtStatus,
        courtStatusLabel: academyCourtStatusLabel(optCourtStatus),
        spotsLabel: free === 1 ? '1 plaza libre' : `${free} plazas libres`,
      });
    }
  }
  makeupOptions.sort((a, b) => a.date.localeCompare(b.date));

  return {
    student: {
      ...student,
      name: prefs.name || student.name,
      phone: prefs.phone || student.phone,
      email: prefs.email || student.email,
      hand: prefs.hand || student.hand,
      position: prefs.position || student.position,
    },
    group: studentGroup,
    monitor,
    venueAddress: groupVenue
      ? `${groupVenue.address}${groupVenue.city ? `, ${groupVenue.city}` : ''}`
      : venueAddress,
    groupVenue,
    groupCourtStatus,
    groupCourtStatusLabel,
    recoveryNoticeHours,
    cancellationPolicy,
    classmates,
    allSessions,
    upcomingSessions,
    pastSessions,
    nextSession,
    allMissedSessions,
    recoverableSessions,
    attendedCount,
    missedCount,
    currentMonthPayment: payments[0],
    payments,
    notices,
    makeupOptions,
  };
}
