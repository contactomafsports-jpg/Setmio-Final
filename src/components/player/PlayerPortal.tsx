import React from 'react';
import { useApp } from '../../context/AppContext';
import { WhiteLabelPlayerView } from './WhiteLabelPlayerView';
import { SetmioPlayerApp } from './SetmioPlayerApp';

export const PlayerPortal: React.FC = () => {
  const { isWhiteLabelPlayerPreview } = useApp();

  // White-label club/academy/coach player view (100% isolated brand & design system)
  if (isWhiteLabelPlayerPreview) {
    return <WhiteLabelPlayerView />;
  }

  // Standalone Setmio Player (independent B2C amateur product, Setmio violet + lime)
  return <SetmioPlayerApp />;
};

export default PlayerPortal;
