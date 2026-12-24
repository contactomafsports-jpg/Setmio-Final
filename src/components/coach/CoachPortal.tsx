import React from 'react';
import { useApp } from '../../context/AppContext';
import { ClubCoachPortal } from './ClubCoachPortal';
import { IndependentCoachPortal } from './IndependentCoachPortal';

export const CoachPortal: React.FC = () => {
  const { currentTenant } = useApp();
  if (currentTenant.type === 'PADEL_CLUB' || currentTenant.type === 'ACADEMY') {
    return <ClubCoachPortal />;
  }
  return <IndependentCoachPortal />;
};

export default CoachPortal;
