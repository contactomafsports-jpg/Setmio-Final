import React from 'react';
import { useApp } from '../../context/AppContext';
import { NewBookingModal } from './NewBookingModal';
import { buildClubAdminPath } from '../../lib/bookingStatus';

export interface NewBookingPageProps {
  onBack?: () => void;
  defaultDate?: string;
  defaultTime?: string;
  defaultCourtId?: string;
  defaultVenueId?: string;
}

export const NewBookingPage: React.FC<NewBookingPageProps> = ({
  onBack,
  defaultDate,
  defaultTime,
  defaultCourtId,
  defaultVenueId,
}) => {
  const {
    currentTenant,
    setAdminTab,
    newBookingDraft,
    setNewBookingDraft,
    setShouldRestoreAgendaScroll,
  } = useApp();

  const handleBack = () => {
    setNewBookingDraft?.(null);
    setShouldRestoreAgendaScroll(true);
    if (onBack) {
      onBack();
    } else {
      setAdminTab('agenda');
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', buildClubAdminPath('/gestion/reservas', currentTenant.slug));
      }
    }
  };

  const initialDateProp = defaultDate || newBookingDraft?.date;
  const initialTimeProp = defaultTime || newBookingDraft?.time;
  const initialCourtProp = defaultCourtId || newBookingDraft?.courtId;
  const initialVenueProp = defaultVenueId || newBookingDraft?.venueId;
  const initialCustomerIdProp = newBookingDraft?.customerId;
  const initialCustomerNameProp = newBookingDraft?.customerName;

  return (
    <NewBookingModal
      isOpen={true}
      variant="page"
      onClose={handleBack}
      defaultDate={initialDateProp}
      defaultTime={initialTimeProp}
      defaultCourtId={initialCourtProp}
      defaultVenueId={initialVenueProp}
      defaultCustomerId={initialCustomerIdProp}
      defaultCustomerName={initialCustomerNameProp}
    />
  );
};

export default NewBookingPage;
