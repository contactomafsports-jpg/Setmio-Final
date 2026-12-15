import React from 'react';
import { useApp } from '../../context/AppContext';
import { NewBookingModal } from './NewBookingModal';
import { AdminAgenda } from './AdminAgenda';
import { buildClubAdminPath } from '../../lib/bookingStatus';

export interface NewBookingPageProps {
  onBack?: () => void;
  bookingId?: string | null;
  defaultDate?: string;
  defaultTime?: string;
  defaultCourtId?: string;
  defaultVenueId?: string;
}

export const NewBookingPage: React.FC<NewBookingPageProps> = ({
  onBack,
  bookingId,
  defaultDate,
  defaultTime,
  defaultCourtId,
  defaultVenueId,
}) => {
  const {
    currentTenant,
    bookings,
    setAdminTab,
    newBookingDraft,
    setNewBookingDraft,
    setShouldRestoreAgendaScroll,
    openBookingDetail,
    bookingReturnTab,
  } = useApp();

  const editingBooking = bookingId
    ? bookings.find((b) => b.id === bookingId) || null
    : null;

  const handleBack = () => {
    setNewBookingDraft?.(null);
    setShouldRestoreAgendaScroll(true);
    if (onBack) {
      onBack();
      return;
    }
    if (bookingId) {
      openBookingDetail(bookingId, bookingReturnTab);
      return;
    }
    setAdminTab('agenda');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath('/gestion/reservas', currentTenant.slug));
    }
  };

  const initialDateProp = defaultDate || newBookingDraft?.date;
  const initialTimeProp = defaultTime || newBookingDraft?.time;
  const initialCourtProp = defaultCourtId || newBookingDraft?.courtId;
  const initialVenueProp = defaultVenueId || newBookingDraft?.venueId;
  const initialCustomerIdProp = newBookingDraft?.customerId;
  const initialCustomerNameProp = newBookingDraft?.customerName;

  return (
    <>
      <AdminAgenda />
      <NewBookingModal
        isOpen={true}
        variant="sheet"
        editingBooking={editingBooking}
        onClose={handleBack}
        defaultDate={initialDateProp}
        defaultTime={initialTimeProp}
        defaultCourtId={initialCourtProp}
        defaultVenueId={initialVenueProp}
        defaultCustomerId={initialCustomerIdProp}
        defaultCustomerName={initialCustomerNameProp}
      />
    </>
  );
};

export default NewBookingPage;
