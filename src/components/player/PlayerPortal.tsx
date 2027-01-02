import React from 'react';
import { useApp } from '../../context/AppContext';
import { WhiteLabelPlayerView } from './WhiteLabelPlayerView';
import { AcademyStudentPortal } from './AcademyStudentPortal';
import { SetmioPlayerApp } from './SetmioPlayerApp';

export const PlayerPortal: React.FC = () => {
  const { isWhiteLabelPlayerPreview, currentTenant } = useApp();

  // White-label Academy student area (isolated from club player view)
  if (isWhiteLabelPlayerPreview && currentTenant.type === 'ACADEMY') {
    return <AcademyStudentPortal />;
  }

  // White-label club/coach player view (100% isolated brand & design system)
  if (isWhiteLabelPlayerPreview) {
    return <WhiteLabelPlayerView />;
  }

  // Standalone Setmio Player (independent B2C amateur product, Setmio violet + lime)
  return <SetmioPlayerApp />;
};

export default PlayerPortal;
