import React, { useEffect } from 'react';
import { useCall } from '../hooks/useCall';

export const CallManager = () => {
  // We use the hook here just to register global CallKeep listeners
  // This ensures the app can handle answer/end call events from any screen
  // particularly when waking up from background or killed states.
  const { callState } = useCall();

  useEffect(() => {
    // initialize here if needed, though useCall does it in its useEffect.
    console.log('[CallManager] Global call listener active');
  }, []);

  // Optionally render a small overlay if a call is ongoing but we are NOT on CallScreen
  // though generally the app will navigate to CallScreen automatically.
  return null;
};
