import React from 'react';
import { useApp } from '../../context/AppContext';
import { NewMatchModal } from './NewMatchModal';
import { buildClubAdminPath } from '../../lib/bookingStatus';

export interface NewMatchPageProps {
  onBack?: () => void;
  defaultDate?: string;
  defaultCourtId?: string;
  defaultVenueId?: string;
}

export const NewMatchPage: React.FC<NewMatchPageProps> = ({
  onBack,
  defaultDate,
  defaultCourtId,
  defaultVenueId,
}) => {
  const { currentTenant, setAdminTab } = useApp();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      setAdminTab('matches');
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', buildClubAdminPath('/gestion/partidas', currentTenant.slug));
      }
    }
  };

  return (
    <NewMatchModal
      isOpen={true}
      variant="page"
      onClose={handleBack}
      defaultDate={defaultDate}
      defaultCourtId={defaultCourtId}
      defaultVenueId={defaultVenueId}
    />
  );
};

export default NewMatchPage;
