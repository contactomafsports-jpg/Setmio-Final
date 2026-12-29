import React from 'react';
import { Building2, Check, Clock, Copy } from 'lucide-react';
import { Booking, Court, CustomerItem } from '../../types/database';
import { ClubVenue, useApp } from '../../context/AppContext';
import { getTodayIso } from '../../lib/format';
import {
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';
import {
  adminT,
  formatAdminCurrency,
  formatAdminMonthShort,
  formatAdminTime,
  formatAdminWeekdayShort,
} from '../../lib/adminI18n';
import {
  PlayerAvatar,
  extractTimeHmSafe,
  parseSafeDateParts,
} from './modalShared';

interface DashboardBookingCardProps {
  booking: Booking;
  courts: Court[];
  venues: ClubVenue[];
  customers: CustomerItem[];
  onClick: () => void;
  onMarkPaid?: (booking: Booking) => void;
}

const formatBookingDateTimeLabel = (
  startTimeStr: string,
  endTimeStr: string | undefined,
  todayIso: string,
  lang: string
): string => {
  const dateIso = startTimeStr.includes('T')
    ? startTimeStr.split('T')[0]
    : startTimeStr.slice(0, 10);
  const startHm = formatAdminTime(lang, extractTimeHmSafe(startTimeStr, '18:00'));
  const endHm = endTimeStr
    ? formatAdminTime(lang, extractTimeHmSafe(endTimeStr, '19:30'))
    : '';
  const timeRange = endHm ? `${startHm}–${endHm}` : startHm;

  if (dateIso === todayIso || !startTimeStr.includes('T')) {
    return `${adminT(lang, 'dialog.today')} · ${timeRange}`;
  }
  const { dateObj } = parseSafeDateParts(startTimeStr);
  const weekday = formatAdminWeekdayShort(lang, dateObj);
  const month = formatAdminMonthShort(lang, dateObj);
  return `${weekday}, ${dateObj.getDate()} ${month} · ${timeRange}`;
};

export const DashboardBookingCard: React.FC<DashboardBookingCardProps> = ({
  booking,
  courts,
  venues,
  customers,
  onClick,
  onMarkPaid,
}) => {
  const { adminLanguage, currentTenant, currentUser, triggerDemoToast } = useApp();
  const currency = currentTenant?.currency || 'EUR';
  const todayIso = getTodayIso();

  const matchedCourt = courts.find(
    (c) => c.id === booking.courtId || c.name === booking.courtName
  );
  const courtDisplay = cleanCourtDisplayName(
    booking.courtName || matchedCourt?.name,
    adminLanguage
  );
  const resolvedVenueId = booking.venueId || matchedCourt?.venueId || 'venue-san-mateo';
  const matchedVenue = venues.find((v) => v.id === resolvedVenueId);
  const venueLabel = cleanVenueShortName(
    booking.venueShortName || booking.venueName || matchedVenue?.shortName || matchedVenue?.name,
    resolvedVenueId
  );

  const matchedCustomer = customers.find(
    (c) =>
      c.id === booking.creatorId ||
      c.name.toLowerCase() === booking.creatorName.toLowerCase()
  );

  const bookingStatus = resolveBookingStatus(booking, Date.now(), adminLanguage);
  const paymentStatus = resolvePaymentStatus(booking, adminLanguage);

  const showOperationalBadge =
    bookingStatus.code === 'in_progress' ||
    bookingStatus.code === 'completed' ||
    bookingStatus.code === 'canceled' ||
    bookingStatus.code === 'no_show';

  const isPendingPayment =
    bookingStatus.code !== 'canceled' &&
    paymentStatus.pendingAmount > 0;

  const accessPin = booking.accessPin || matchedCourt?.accessPin || '4821#';

  const typeLabel =
    booking.title ||
    (booking.category === 'academy'
      ? adminT(adminLanguage, 'dialog.category.academy')
      : booking.category === 'tournament'
      ? adminT(adminLanguage, 'dialog.category.tournament')
      : booking.category === 'private'
      ? adminT(adminLanguage, 'dialog.category.private')
      : booking.isSplitPayment
      ? adminT(adminLanguage, 'dialog.category.match')
      : adminT(adminLanguage, 'dialog.category.privateAlt'));

  const handleCopyPin = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(accessPin).catch(() => {});
    }
    triggerDemoToast(
      `PIN copiado: ${accessPin}`,
      `${courtDisplay}${venueLabel ? ` · ${venueLabel}` : ''}`,
      'info'
    );
  };

  const handleMarkPaidClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onMarkPaid?.(booking);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="w-full min-w-0 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/50 shadow-xs hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between text-left cursor-pointer group space-y-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229]"
    >
      {/* 1. Fecha/hora + Badge de estado coherente */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#0B1A2D] dark:text-white min-w-0">
            <Clock className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
            <span className="truncate tabular-nums">
              {formatBookingDateTimeLabel(
                booking.startTime,
                booking.endTime,
                todayIso,
                adminLanguage
              )}
            </span>
          </div>

          {showOperationalBadge ? (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-extrabold whitespace-nowrap shrink-0 ${bookingStatus.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${bookingStatus.dotClass}`} />
              <span>{bookingStatus.label}</span>
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-extrabold whitespace-nowrap shrink-0 ${paymentStatus.badgeClass}`}
            >
              {paymentStatus.code === 'paid' && (
                <Check className="w-3 h-3 shrink-0" strokeWidth={2.6} />
              )}
              <span>{paymentStatus.label}</span>
            </span>
          )}
        </div>

        {/* 2. Avatar global (foto o iniciales) + Nombre + Sede y Pista */}
        <div className="flex items-center gap-3 min-w-0">
          <PlayerAvatar
            name={booking.creatorName}
            avatar={
              matchedCustomer?.avatarUrl ||
              booking.participants?.find(
                (p) => p.name.toLowerCase() === booking.creatorName.toLowerCase()
              )?.avatar
            }
            customers={customers}
            currentUser={currentUser}
            size="md"
            className="rounded-full"
          />

          <div className="min-w-0 flex-1 space-y-1">
            <h3
              className="text-[16px] leading-[21px] font-bold text-[#0B1A2D] dark:text-white tracking-tight truncate group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition-colors"
              title={booking.creatorName}
            >
              {booking.creatorName}
            </h3>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-300 font-medium min-w-0">
              {venueLabel && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                  <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                  <span>{venueLabel}</span>
                </span>
              )}
              <span className="truncate">{courtDisplay}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bloque interior resumen + Precio (misma anatomía que Partidas) */}
      <div className="w-full space-y-3.5">
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] rounded-xl text-xs border border-[#E5E7EB] dark:border-[#1A314D] min-w-0">
          <div className="min-w-0 flex flex-col gap-0.5">
            <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 truncate">
              {typeLabel}
            </span>
            <span className="text-[11.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 truncate tabular-nums">
              {bookingStatus.code === 'canceled'
                ? bookingStatus.label
                : isPendingPayment
                ? adminT(adminLanguage, 'dialog.pendingWithAmount', {
                    amount: formatAdminCurrency(
                      adminLanguage,
                      paymentStatus.pendingAmount,
                      currency
                    ),
                  })
                : adminT(adminLanguage, 'status.payment.paid')}
            </span>
          </div>

          <div className="text-right shrink-0">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-none mb-0.5">
              Total
            </span>
            <span className="text-[15.5px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums whitespace-nowrap">
              {formatAdminCurrency(adminLanguage, booking.totalPrice, currency)}
            </span>
          </div>
        </div>

        {/* 4. Acción secundaria (sin abrir detalle) + Ver detalle */}
        <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
          {isPendingPayment && onMarkPaid ? (
            <button
              type="button"
              onClick={handleMarkPaidClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] text-[11.5px] font-bold border border-[#B7F229] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.4] shrink-0" />
              <span>Marcar pagado</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCopyPin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] active:scale-[0.98] text-[#0B1A2D] dark:text-slate-200 text-[11.5px] font-bold border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              title={`Copiar PIN de acceso (${accessPin})`}
            >
              <Copy className="w-3.5 h-3.5 text-[#64748B] dark:text-[#B7F229] shrink-0" />
              <span>PIN {accessPin}</span>
            </button>
          )}

          <span className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>{adminT(adminLanguage, 'dialog.viewDetail')}</span>
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </article>
  );
};
