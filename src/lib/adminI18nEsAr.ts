/**
 * Variante lingüística Español (Argentina) (`es-AR`) para la demo admin de club.
 *
 * Hereda íntegramente los diccionarios de español (`es`) y solo adapta el vocabulario
 * deportivo y operativo propio de Argentina (cancha, paleta, partido, turno) con
 * concordancia gramatical natural y tono profesional, sin voseo forzado ni duplicación
 * completa de traducciones.
 */

export const ES_AR_EXACT_OVERRIDES: Record<string, string> = {
  // Ajustes / configuración donde "reserva y turnos" no debe duplicar "turno"
  'settings.general.policiesTitle': 'Políticas de Turnos y Horarios',
  'settings.general.policiesDesc': 'Reglas de anticipación, cancelaciones gratuitas y duración permitida en canchas.',
  'settings.general.durations': 'Duración permitida en turnos',
  'settings.general.scheduleDesc': 'Franja semanal operativa para turnos online y recepción.',
  'settings.general.gatewaysDesc': 'Proveedores habilitados para turnos online y cobros móviles.',
  'settings.general.toastPoliciesTitle': 'Políticas de turnos guardadas',
  'settings.venues.customRuleDesc': 'Sobrescribe reglas de turno, cobro y contacto solo para {name}.',
  'settings.lang.name.es-AR': 'Español (Argentina)',

  // Agenda / Turnos
  'dock.agenda': 'Turnos',
  'nav.agenda.label': 'Turnos',
  'nav.agenda.desc': 'Canchas y ocupación diaria',
  'nav.all_bookings.label': 'Todos los turnos',
  'page.agenda.title': 'Turnos',
  'page.allBookings.title': 'Todos los turnos',
  'agenda.title': 'Turnos',
  'agenda.headerCount': '{bookings} turnos · {courts} canchas',
  'agenda.newBooking': 'Nuevo turno',
  'agenda.gridTitle': 'Grilla de canchas',
  'agenda.dayBookingsTitle': 'Turnos del día',
  'agenda.emptyTitle': 'No hay turnos para este filtro',
  'agenda.emptyAll': 'Todas las canchas están disponibles en esta fecha y sede.',
  'agenda.createBooking': 'Crear turno',
  'agenda.courtSheet.bookedHours': '{hours} h con turno',
  'agenda.drawer.defaultBookingTitle': 'Turno {court}',
  'allBookings.title': 'Todos los turnos',
  'allBookings.countOne': '{count} turno',
  'allBookings.countMany': '{count} turnos',
  'allBookings.kpi.bookings': 'Turnos',
  'allBookings.searchAria': 'Buscador y filtros rápidos de turnos',
  'allBookings.searchPlaceholder': 'Buscar turno, cancha o sede',
  'allBookings.emptyTitle': 'Sin turnos disponibles',
  'allBookings.emptySearchWithDate': 'No encontramos turnos para «{query}» ({date}) en {venue}.',
  'allBookings.emptySearch': 'No encontramos turnos para «{query}» en {venue}.',
  'allBookings.emptyWithDate': 'No hay turnos registrados para {date} en {venue}.',
  'allBookings.emptyDefault': 'No hay turnos registrados en {venue}.',
  'allBookings.filter.court': 'Cancha',
  'allBookings.filter.allCourts': 'Todas las canchas',
  'allBookings.filter.bookingStatus': 'Estado del turno',

  // Modales de reserva / turno
  'nb.title.edit': 'Editar turno',
  'nb.title.new': 'Nuevo turno',
  'nb.error.noCourt': 'Selecciona una cancha disponible.',
  'nb.error.clubReason': 'Indica el motivo oficial del turno.',
  'nb.toast.updated': 'Turno actualizado',
  'nb.toast.blocked': 'Cancha bloqueada',
  'nb.toast.confirmed': 'Turno confirmado',
  'nb.titular.label': 'Titular del turno',
  'nb.status.label': 'Estado del turno',
  'nb.opType.club': 'Turno Club',
  'nb.opType.block': 'Bloqueo de cancha',
  'nb.club.reason.institutional': 'Turno Institucional / Patrocinadores',
  'nb.club.customPlaceholder': 'Escribe el motivo oficial del turno...',
  'nb.block.info': 'La cancha quedará bloqueada en la grilla y no se ofrecerá en la web pública.',
  'nb.schedule.title': 'Fecha, horario y cancha',
  'nb.schedule.date': 'Fecha del turno',
  'nb.schedule.court': 'Cancha asignada',
  'nb.conflict.allBusy': 'Todas las canchas de {venue} están ocupadas en esta franja. Prueba otro horario.',
  'nb.edit.price': 'Importe cancha (€)',
  'nb.split.helper': 'Cada jugador abona su cuota de 1/4 de cancha',
  'nb.split.holderStatus': 'Titular del turno',
  'nb.note.block': 'Bloqueo técnico de cancha.',
  'nb.note.clubInternal': 'Turno institucional interno del club.',

  // Inicio / Dashboard
  'dash.newBooking': 'Nuevo turno',
  'dash.newMatch': 'Nuevo partido',
  'dash.qa.bookings': 'Turnos',
  'dash.qa.matches': 'Partidos',
  'dash.qa.courts': 'Canchas',
  'dash.metric.shiftHint': '{occupied}/{total} canchas ahora · {count} turnos hoy',
  'dash.metric.collectedCount': '{count} turnos cobrados',
  'dash.metric.occupancyHint': '{occupied}/{total} canchas en curso ahora',
  'dash.metric.bookingsToday': 'Turnos hoy',
  'dash.openMatchesTitle': 'Partidos con cupos libres',
  'dash.viewMatches': 'Ver partidos',
  'dash.noOpenMatchesTitle': 'No hay partidos futuros con cupos libres',
  'dash.noOpenMatchesAll': 'No hay partidos futuros con cupos libres en este momento.',
  'dash.noOpenMatchesVenue': 'No hay partidos futuros con cupos libres en {venue}. Cambia a Todas las sedes o revisa Partidos.',
  'dash.upcomingTitle': 'Próximos turnos',
  'dash.noBookingsTitle': 'No hay turnos registrados en esta sede',
  'dash.noBookingsDesc': 'Crea un turno directo o cambia a Todas las sedes para revisar la red completa.',
  'dash.createBooking': 'Crear turno',

  // Partidos
  'dock.matches': 'Partidos',
  'nav.matches.label': 'Partidos',
  'nav.matches.desc': 'Partidos abiertos y resultados',
  'page.matches.title': 'Partidos',
  'matches.newMatch': 'Nuevo partido',
  'matches.editMatchTitle': 'Editar partido',
  'matches.eyebrowOpenMatch': 'Partido abierto',
  'matches.publishMatch': 'Publicar partido',
  'matches.mainCourtFallback': 'Cancha Principal',
  'matches.courtFallback': 'Cancha',
  'nm.openMatchZero': 'Partido abierto (0/4)',
  'nm.assignInitialCaptain': 'Asigna capitán inicial con turno',
  'nm.payFullOption': 'Paga cancha completa',
  'matches.emptyTitle': 'No se encontraron partidos abiertos',
  'matches.emptyDesc': 'Crea un nuevo partido abierto para dinamizar la ocupación de canchas y fomentar el juego nivelado entre los socios.',
  'matches.createFirstBtn': 'Crear Primer Partido',
  'matches.perSlot': '{price} / cupo',
  'matches.kpi.fullOne': '{count} completo',
  'matches.kpi.fullMany': '{count} completos',
  'matches.kpi.openSlots': 'Cupos libres',
  'matches.tabAll': 'Todos ({count})',
  'matches.tabFull': 'Completo ({count})',
  'matches.tabFinished': 'Finalizados ({count})',
  'matches.filterSheet.typeAll': 'Todos',
  'matches.status.canceled': 'Cancelado',
  'matches.status.finished': 'Finalizado',
  'matches.status.full': 'Completo',
  'matches.status.open': 'Abierto',
  'matches.addFemaleSlot': 'Inscribir jugadora en este cupo',
  'matches.addMaleSlot': 'Inscribir jugador en este cupo',
  'matches.detail.slotsTitle': 'Cupos y jugadores',
  'matches.detail.slotWordOne': 'cupo libre',
  'matches.detail.slotWordMany': 'cupos libres',
  'matches.detail.freeSlot': 'Cupo libre',
  'matches.groupModal.freeSlots': '{count} cupos libres',
  'matches.toast.fullDesc': 'No hay cupos libres para aceptar esta solicitud.',
  'matches.share.subjectOne': '🏆 Convocatoria de Pádel: {count} cupo libre en {court}',
  'matches.share.subjectMany': '🏆 Convocatoria de Pádel: {count} cupos libres en {court}',
  'nm.fourSlotsFemale': '4 cupos libres para jugadoras',
  'nm.fourSlotsMale': '4 cupos libres para jugadores',
  'nm.paySplitOption': 'Paga su cupo (1/4)',
  'matches.copyLinkAria': 'Copiar enlace del partido',
  'matches.detail.condPrivate': 'Partido privado',
  'matches.detail.editMatch': 'Editar partido',
  'matches.detail.deleteMatch': 'Eliminar partido',
  'matches.detail.whatsappText': '🎾 *PARTIDO EN {club}*\n📍 {court}\n🗓 {date} · {time}\n🎯 Nivel {min} – {max}\n👥 Lugares: {filled}/4 ({free} libre(s))\n💳 Socio {memberPrice} · No socio {price}\n\n👉 Sumate aquí: {url}',
  'matches.reqModal.desc': 'Si tu nivel actual difiere del rango fijado para el partido, puedes enviar una solicitud formal. El club u organizador recibirá tu propuesta para aceptarla o rechazarla.',
  'matches.editModal.title': 'Editar Datos del Partido',
  'matches.editModal.subtitle': 'Modifica cancha, horario, nivel ELO y tarifas de la convocatoria',
  'matches.deleteModal.title': '¿Eliminar Partido Abierto?',
  'matches.deleteModal.confirm': 'Sí, Eliminar Partido',
  'matches.groupModal.subtitle': 'Sustituto oficial de grupos de WhatsApp con turno y cobro directo a 1/4.',
  'matches.groupModal.linkLabel': 'Enlace Directo de Turno / Pago de Lugar',
  'matches.hub.autoSendDesc': 'Envío automático a los {count} socios cuyo nivel coincide con este partido.',
  'matches.notif.title': 'Convocatoria de Partido: Lugar Asignado',
  'matches.notif.body': '{organizer} te ha asignado un lugar en el partido del {date} a las {time} ({duration} min) en {court}. Importe: {price}. Entra para confirmar y abonar tu lugar.',
  'matches.toast.createdTitle': 'Partido Publicado con Éxito',
  'matches.toast.createdNotified': 'Partido creado en {court} ({duration} min). Notificación automática remitida a {names} para confirmar su lugar.',
  'matches.toast.createdOpen': 'Partido 100% abierto creado en {court} ({duration} min, 4 lugares disponibles). El admin no ocupa lugar.',
  'matches.toast.createdGeneric': 'Partido en {court} ({duration} min, {gender}).',
  'matches.toast.createdConfigureGroup': 'Partido creado en {court} ({duration} min). Configura la convocatoria para el grupo o equipo.',
  'matches.toast.createdNotifiedShort': 'Partido creado en {court} ({duration} min). Notificación automática remitida a {names}.',
  'matches.toast.inviteSentDesc': 'Se ha generado el turno y enviado invitación por {channel} a {name} ({contact}): {url}',
  'matches.toast.playerAddedTitle': 'Jugador Añadido al Partido',
  'matches.toast.updatedTitle': 'Partido Actualizado',
  'matches.toast.updatedDesc': 'Los datos del partido han sido actualizados con éxito.',
  'matches.toast.fullTitle': 'Partido Completo',
  'matches.toast.reqAcceptedDesc': '{name} ha sido incorporado al partido. Se le ha notificado con botón "Pagar mi parte".',
  'matches.share.bodyOne': 'Partido abierto nivel {min} - {max} el {date} a las {time} en {court}. Queda {count} lugar disponible. Cuota individual: {price} (Pago con billetera o tarjeta).',
  'matches.share.bodyMany': 'Partido abierto nivel {min} - {max} el {date} a las {time} en {court}. Quedan {count} lugares disponibles. Cuota individual: {price} (Pago con billetera o tarjeta).',
  'matches.share.waFullText': '🎾 *CONVOCATORIA OFICIAL DE PARTIDO EN {club}*\n\n📢 *{subject}*\n{body}\n\n👉 *Reserva y paga tu lugar directamente aquí:* {url}',
  'matches.share.waHubText': '🎾 *CONVOCATORIA EN {club}*\n\n📢 *{subject}*\n{body}\n\n👉 *Reserva y paga tu lugar a 1/4:* {url}',

  // Shell / Notificaciones
  'notif.filter.booking': 'Turnos',
  'notif.filter.match': 'Partidos',
  'notif.type.booking': 'Turno de Cancha',
  'notif.type.match': 'Partido Play!',
  'notif.action.agenda': 'Ir a la Grilla de Turnos',
  'notif.section.agenda': 'Agenda y Turnos',
  'notif.action.all_bookings': 'Ver Historial de Turnos',
  'notif.section.all_bookings': 'Todos los Turnos',
  'notif.action.matches': 'Ir a Partidos Abiertos',
  'notif.section.matches': 'Partidos Play!',
  'notif.action.courts_management': 'Ir a Canchas y Domótica',
  'notif.section.courts_management': 'Canchas e Instalaciones',
  'dialog.category.private': 'Turno Directo',
  'dialog.category.privateAlt': 'Turno Privado',

  // TPV y Tienda
  'pos.cat.Reserva Pista': 'Turno Cancha',
  'pos.preset.booking': 'Turno Cancha',
  'pos.shopCat.palas': 'Paletas',
  'pos.origin.booking': 'Turno',
  'pos.action.assignBooking': 'Asignar Turno',
  'pos.action.assignBookingTitle': 'Asignar o vincular un turno de cancha',
  'pos.quick.assignBooking': 'Asignar turno',
  'pos.quick.assignBookingDesc': 'Vincular cancha o recargar saldo',
  'pos.ticket.empty': 'Ticket vacío. Selecciona artículos del catálogo o pulsa en "Asignar Turno".',
  'pos.ticket.linkedBooking': 'Turno vinculado',
  'pos.payments.bookingsToday': 'Cobrado hoy en turnos:',
  'pos.arqueo.catBookings': 'Turnos de Canchas Cobrados',
  'pos.assign.title': 'Asignar Turno o Recarga',
  'pos.assign.tabBookings': '1. Turnos de Hoy ({count})',
  'pos.assign.searchBookingPh': 'Buscar turno por jugador o cancha',
  'pos.assign.emptyBookings': 'No hay turnos activos disponibles para cobrar.',
  'pos.assign.bookingLineName': 'Turno {court} ({time}) — Pago Total',
  'pos.assign.splitLineName': 'Turno {court} — Cuota {name} (1/4)',
  'pos.toast.bookingAssignedTitle': 'Turno Asignado al TPV',
  'shop.cat.palas': 'Paletas',
  'shop.form.defaultDesc': 'Paleta oficial de competición con fibra de carbono 12K y tubular 100% de grafeno.',
  'shop.preset.vertex': 'Paleta Vertex',
  'shop.preset.nox': 'Paleta Nox',

  // Personal (mantener claridad: turnos de cancha vs horarios/turnos del equipo)
  'staff.perm.reservas': 'Turnos',
  'staff.perm.partidas': 'Partidos',
  'staff.audit.actBooking': 'Turnos y Cancelaciones',

  // Clientes / Ficha socio
  'mp.act.newBooking': 'Nuevo turno',
  'mp.kpi.bookingsMonth': 'Turnos mes',
  'mp.bookingsTitle': 'Turnos ({count})',
  'mp.noBookings': 'Sin turnos registrados',
  'mp.noBookingsDesc': '{name} todavía no tiene turnos asociados en el club.',
  'mp.createFirstBooking': 'Crear primer turno',
  'mp.organizedPending': 'Turno organizado · {amount} pend. ({paid}/{total})',
  'mp.matchesTitle': 'Partidos abiertos ({count})',
  'mp.goToMatches': 'Ir a Partidos',
  'mp.noMatches': 'Sin partidos abiertos activos',
  'mp.noMatchesDesc': 'Este jugador no figura inscrito en partidos abiertos actualmente.',
  'mp.matchCompetitive': 'Partido competitivo',
  'mp.matchFriendly': 'Partido amistoso',
  'mp.rgpdWa': 'Avisos de turnos y partidos por WhatsApp',
  'mp.rgpdWaCheck': 'Acepta avisos de turnos y partidos por WhatsApp',
  'mp.doc.receiptBooking': 'Recibo · Turno {court}',
  'mp.doc.voided': 'Turno anulado',
  'mp.doc.fullBooking': 'Turno completo',

  // Agente IA
  'ai.chAcct.setmio_web': 'Demo · Portal de turnos del club',
  'ai.chDesc.setmio_web': 'Consultas de jugadores desde el portal de turnos y app del club.',
  'ai.chStep.setmio_web.3.title': 'Activar puente de turnos',
  'ai.chStep.setmio_web.3.desc': 'Conecta el enlace directo de confirmación de turno para usuarios registrados del club.',
  'ai.sum.kpi.bookingsAi': 'Turnos IA',
  'ai.sum.liveBookings': 'Turnos hoy',
  'ai.sum.liveMatches': 'Partidos con cupos libres',
  'ai.sum.liveMatchesDetail': 'Próximos partidos abiertos incompletos',
  'ai.conv.createBooking': 'Crear turno',
  'ai.set.perm.book': 'Proponer y crear turnos',
  'ai.set.perm.bookDesc': 'Genera pre-turnos sujetos a confirmación en bandeja.',
  'ai.set.limAutoBookings': 'Máx. turnos auto / día',
  'ai.priv.minDesc': 'El agente almacena exclusivamente el identificador externo del canal, nombre o teléfono si es necesario para el turno, y el historial del chat aislado por club_id.',
  'ai.toast.actionDiscardedDesc': 'No se ha realizado ningún cambio en turnos.',
  'ai.reply.courtAvail': 'Tenemos {count} canchas operativas en {venue}. {court} está disponible hoy ({rate}). ¿Confirmamos el turno?',
  'ai.chat.noPendingToday': 'No tienes cobros pendientes hoy en {venue}. Todos los turnos de hoy figuran pagados.{future}',
  'ai.chat.noMatches': 'Ahora mismo no hay partidos futuros incompletos en {venue}.',
  'ai.chat.matchesHeader': 'Hay {count} partidos futuros con cupos libres en {venue}:',
  'ai.chat.bookProposalText': 'Puedo preparar un turno demo en {court} para hoy de {start} a {end} ({price}). Confírmame si quieres guardarlo.',
  'ai.chat.bookProposalTitle': 'Crear turno rápido (demo)',
  'ai.chat.summaryText': 'Resumen de hoy en {venue} (igual que Inicio):\n• Ocupación actual: {occ}% ({used}/{total} canchas en curso)\n• Turnos hoy: {rev} ({bookingsCount} {bookingWord} · cobrado {paid} · {paidCount} {paidWord})\n• Pendiente de cobro hoy: {pending} ({pendingCount} por liquidar)\n• Partidos con cupos libres: {matches}\n• Conversaciones esperando persona: {waiting}',
  'ai.chat.bookingOne': 'turno',
  'ai.chat.bookingMany': 'turnos',
  'ai.chat.quickBookingCreator': 'Turno rápido · Agente IA',

  // Configuración -> Notificaciones y Pagos
  'notif.tpl.1.name': 'Confirmación Instantánea de Turno',
  'notif.tpl.1.timing': 'Inmediato tras el turno',
  'notif.tpl.2.name': 'Convocatoria de Partido Abierto Play!',
  'notif.tpl.2.desc': 'Lanza aviso a jugadores de nivel cuando se busca completar un partido.',
  'notif.tpl.5.timing': 'Al validar resultado del partido o cambio por staff',
  'set.pay.subtitle': 'Define cómo liquidan los jugadores sus turnos y partidos.',
  'set.promos.couponsDesc': 'Códigos promocionales para turnos y tienda online.',
  'set.ai.promptDefault': 'Actúa como el asistente oficial de {club}. Resuelve dudas de horarios, normas de turno, escuela y torneos con precisión.',

  // Equipos y Torneos
  'teams.tr.courtBooked': 'Cancha con turno asignado',
  'tourn.toast.courtsBlockedDesc': 'Se han asignado {count} franjas en agenda para {name}.',
};

function preserveCase(source: string, target: string): string {
  if (!source) return target;
  if (source === source.toUpperCase() && source !== source.toLowerCase()) {
    return target.toUpperCase();
  }
  const first = source.charAt(0);
  if (first === first.toUpperCase() && first !== first.toLowerCase()) {
    return target.charAt(0).toUpperCase() + target.slice(1);
  }
  return target;
}

/**
 * Adapta de forma segura cualquier cadena en español (`es`) al léxico argentino
 * (`cancha`, `paleta`, `partido`, `turno`) manteniendo concordancia de género.
 */
export function toArgentineSpanishText(input: string): string {
  if (!input) return input;
  if (!/(pista|pala|partida|reserva)/i.test(input)) return input;

  let text = input;

  // 1. Pista -> Cancha (mismo género femenino)
  text = text.replace(/\b(pistas?)\b/gi, (m) =>
    preserveCase(m, m.toLowerCase().endsWith('s') ? 'canchas' : 'cancha')
  );

  // 2. Pala -> Paleta (mismo género femenino)
  text = text.replace(/\b(palas?)\b/gi, (m) =>
    preserveCase(m, m.toLowerCase().endsWith('s') ? 'paletas' : 'paleta')
  );

  // 3. Partida(s) -> Partido(s) con concordancia masculina en frases frecuentes
  const partidaPhrases: [RegExp, string][] = [
    [/\bde la partida\b/gi, 'del partido'],
    [/\ba la partida\b/gi, 'al partido'],
    [/\ben la partida\b/gi, 'en el partido'],
    [/\bpor la partida\b/gi, 'por el partido'],
    [/\bcon la partida\b/gi, 'con el partido'],
    [/\bpara la partida\b/gi, 'para el partido'],
    [/\btodas las partidas\b/gi, 'todos los partidos'],
    [/\bninguna partida\b/gi, 'ningún partido'],
    [/\buna nueva partida\b/gi, 'un nuevo partido'],
    [/\buna partida\b/gi, 'un partido'],
    [/\botra partida\b/gi, 'otro partido'],
    [/\besta partida\b/gi, 'este partido'],
    [/\besa partida\b/gi, 'ese partido'],
    [/\bprimera partida\b/gi, 'primer partido'],
    [/\bnueva partida\b/gi, 'nuevo partido'],
    [/\bpróximas partidas\b/gi, 'próximos partidos'],
    [/\bpartidas abiertas\b/gi, 'partidos abiertos'],
    [/\bpartida abierta\b/gi, 'partido abierto'],
    [/\bpartidas futuras\b/gi, 'partidos futuros'],
    [/\bpartidas incompletas\b/gi, 'partidos incompletos'],
    [/\bpartidas puntuables\b/gi, 'partidos puntuables'],
    [/\bpartidas privadas\b/gi, 'partidos privados'],
    [/\bpartida privada\b/gi, 'partido privado'],
    [/\bpartida completa\b/gi, 'partido completo'],
    [/\bpartida creada\b/gi, 'partido creado'],
    [/\bpartida publicada\b/gi, 'partido publicado'],
    [/\bpartida actualizada\b/gi, 'partido actualizado'],
    [/\bpartida programada\b/gi, 'partido programado'],
    [/\bpartida competitiva\b/gi, 'partido competitivo'],
    [/\bpartida amistosa\b/gi, 'partido amistoso'],
    [/\bla partida\b/gi, 'el partido'],
    [/\blas partidas\b/gi, 'los partidos'],
  ];
  for (const [rx, repl] of partidaPhrases) {
    text = text.replace(rx, (m) => preserveCase(m, repl));
  }
  text = text.replace(/\b(partidas?)\b/gi, (m) =>
    preserveCase(m, m.toLowerCase().endsWith('s') ? 'partidos' : 'partido')
  );

  // 4. Reserva(s) -> Turno(s) con concordancia masculina en frases frecuentes
  const reservaPhrases: [RegExp, string][] = [
    [/\bpre-reservas\b/gi, 'pre-turnos'],
    [/\bpre-reserva\b/gi, 'pre-turno'],
    [/\bde la reserva\b/gi, 'del turno'],
    [/\bde las reservas\b/gi, 'de los turnos'],
    [/\ba la reserva\b/gi, 'al turno'],
    [/\ba las reservas\b/gi, 'a los turnos'],
    [/\ben la reserva\b/gi, 'en el turno'],
    [/\bpara la reserva\b/gi, 'para el turno'],
    [/\bcon la reserva\b/gi, 'con el turno'],
    [/\bpor la reserva\b/gi, 'por el turno'],
    [/\btodas las reservas\b/gi, 'todos los turnos'],
    [/\bninguna reserva\b/gi, 'ningún turno'],
    [/\buna nueva reserva\b/gi, 'un nuevo turno'],
    [/\buna reserva\b/gi, 'un turno'],
    [/\botra reserva\b/gi, 'otro turno'],
    [/\besta reserva\b/gi, 'este turno'],
    [/\besa reserva\b/gi, 'ese turno'],
    [/\bprimera reserva\b/gi, 'primer turno'],
    [/\bnueva reserva\b/gi, 'nuevo turno'],
    [/\bpróximas reservas\b/gi, 'próximos turnos'],
    [/\breservas pasadas\b/gi, 'turnos pasados'],
    [/\breservas activas\b/gi, 'turnos activos'],
    [/\breservas cobradas\b/gi, 'turnos cobrados'],
    [/\breservas pagadas\b/gi, 'turnos pagados'],
    [/\breservas registradas\b/gi, 'turnos registrados'],
    [/\breservas asociadas\b/gi, 'turnos asociados'],
    [/\breservas disponibles\b/gi, 'turnos disponibles'],
    [/\breservas auto\b/gi, 'turnos auto'],
    [/\breservas vinculadas\b/gi, 'turnos vinculados'],
    [/\breserva vinculada\b/gi, 'turno vinculado'],
    [/\breserva directa\b/gi, 'turno directo'],
    [/\breserva privada\b/gi, 'turno privado'],
    [/\breserva rápida\b/gi, 'turno rápido'],
    [/\breserva confirmada\b/gi, 'turno confirmado'],
    [/\breserva actualizada\b/gi, 'turno actualizado'],
    [/\breserva asignada\b/gi, 'turno asignado'],
    [/\breserva anulada\b/gi, 'turno anulado'],
    [/\breserva completa\b/gi, 'turno completo'],
    [/\breserva organizada\b/gi, 'turno organizado'],
    [/\breserva creada\b/gi, 'turno creado'],
    [/\bla reserva\b/gi, 'el turno'],
    [/\blas reservas\b/gi, 'los turnos'],
    [/\bde reserva\b/gi, 'de turno'],
  ];
  for (const [rx, repl] of reservaPhrases) {
    text = text.replace(rx, (m) => preserveCase(m, repl));
  }
  text = text.replace(/\b(reservas?)\b/gi, (m) =>
    preserveCase(m, m.toLowerCase().endsWith('s') ? 'turnos' : 'turno')
  );

  // 5. Correcciones de concordancia residual en títulos y frases compuestas
  text = text.replace(/\b(la|las)\s+(turnos|partidos)\b/gi, (m) =>
    preserveCase(m, `los ${m.split(/\s+/)[1].toLowerCase()}`)
  );
  text = text.replace(/\b(la)\s+(turno|partido)\b/gi, (m) =>
    preserveCase(m, `el ${m.split(/\s+/)[1].toLowerCase()}`)
  );
  text = text.replace(/\b(Turnos|Partidos)\s+abiertas\b/gi, (m, w) => `${w} abiertos`);
  text = text.replace(/\b(Turnos|Partidos)\s+cobradas\b/gi, (m, w) => `${w} cobrados`);
  text = text.replace(/\b(Turnos|Partidos)\s+activas\b/gi, (m, w) => `${w} activos`);
  text = text.replace(/\b(Turnos|Partidos)\s+pasadas\b/gi, (m, w) => `${w} pasados`);
  text = text.replace(/\b(Turnos|Partidos)\s+futuras\b/gi, (m, w) => `${w} futuros`);
  text = text.replace(/\b(Turnos|Partidos)\s+registradas\b/gi, (m, w) => `${w} registrados`);
  text = text.replace(/\b(Turnos|Partidos)\s+pagadas\b/gi, (m, w) => `${w} pagados`);
  text = text.replace(/\b(Turnos|Partidos)\s+privadas\b/gi, (m, w) => `${w} privados`);
  text = text.replace(/\b(Turnos|Partidos)\s+completas\b/gi, (m, w) => `${w} completos`);
  text = text.replace(/\b(Turnos|Partidos)\s+confirmadas\b/gi, (m, w) => `${w} confirmados`);
  text = text.replace(/\b(Turnos|Partidos)\s+actualizadas\b/gi, (m, w) => `${w} actualizados`);
  text = text.replace(/\b(Turnos|Partidos)\s+asignadas\b/gi, (m, w) => `${w} asignados`);
  text = text.replace(/\b(Turnos|Partidos)\s+anuladas\b/gi, (m, w) => `${w} anulados`);
  text = text.replace(/\b(Turno|Partido)\s+abierta\b/gi, (m, w) => `${w} abierto`);
  text = text.replace(/\b(Turno|Partido)\s+privada\b/gi, (m, w) => `${w} privado`);
  text = text.replace(/\b(Turno|Partido)\s+completa\b/gi, (m, w) => `${w} completo`);
  text = text.replace(/\b(Turno|Partido)\s+confirmada\b/gi, (m, w) => `${w} confirmado`);
  text = text.replace(/\b(Turno|Partido)\s+actualizada\b/gi, (m, w) => `${w} actualizado`);
  text = text.replace(/\b(Turno|Partido)\s+asignada\b/gi, (m, w) => `${w} asignado`);
  text = text.replace(/\b(Turno|Partido)\s+anulada\b/gi, (m, w) => `${w} anulado`);
  text = text.replace(/\b(Turno|Partido)\s+registrada\b/gi, (m, w) => `${w} registrado`);
  text = text.replace(/\b(Turno|Partido)\s+creada\b/gi, (m, w) => `${w} creado`);
  text = text.replace(/\b(Turno|Partido)\s+programada\b/gi, (m, w) => `${w} programado`);
  text = text.replace(/\b(Turno|Partido)\s+publicada\b/gi, (m, w) => `${w} publicado`);
  text = text.replace(/\b(Turno|Partido)\s+organizada\b/gi, (m, w) => `${w} organizado`);
  text = text.replace(/\b(Turno|Partido)\s+pagada\b/gi, (m, w) => `${w} pagado`);
  text = text.replace(/\b(Turno|Partido)\s+cobrada\b/gi, (m, w) => `${w} cobrado`);

  return text;
}

/**
 * Construye el diccionario `es-AR` heredando íntegramente del diccionario español (`es`)
 * y aplicando únicamente overrides exactos y adaptación léxica argentina.
 */
export function buildEsArDict(baseEsDict: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(baseEsDict)) {
    if (Object.prototype.hasOwnProperty.call(ES_AR_EXACT_OVERRIDES, key)) {
      result[key] = ES_AR_EXACT_OVERRIDES[key];
    } else if (typeof value === 'string') {
      result[key] = toArgentineSpanishText(value);
    } else {
      result[key] = value;
    }
  }
  for (const [key, value] of Object.entries(ES_AR_EXACT_OVERRIDES)) {
    result[key] = value;
  }
  return result;
}

/**
 * Localiza textos precargados de ejemplo/demo (nombres de canchas, conceptos,
 * productos, notificaciones) solo cuando el idioma activo es `es-AR`.
 * Para el resto de idiomas devuelve el texto original sin cambios.
 */
export function localizeAdminDemoText(
  text: string | undefined | null,
  lang: string | undefined | null
): string {
  if (!text) return text ?? '';
  const clean = (lang || '').trim().toLowerCase().replace('_', '-');
  if (clean !== 'es-ar') return text;
  return toArgentineSpanishText(text);
}
