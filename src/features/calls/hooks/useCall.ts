import { useState, useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import uuid from 'react-native-uuid';
import database from '@react-native-firebase/database';
import { authService } from '../../../shared/services/AuthService';
import { AgoraService } from '../services/AgoraService';
import { CallKeepService } from '../services/CallKeepService';
import { CallPermissionManager } from '../utils/CallPermissionManager';
import { useNavigation } from '@react-navigation/native';

interface CallState {
  isIncoming: boolean;
  isActive: boolean;
  otherUser: {
    uid: string;
    displayName: string;
    photoURL?: string;
  } | null;
  hasVideo: boolean;
  channelName: string | null;
  callUuid: string | null;
}

export const useCall = () => {
  const [callState, setCallState] = useState<CallState>({
    isIncoming: false,
    isActive: false,
    otherUser: null,
    hasVideo: false,
    channelName: null,
    callUuid: null,
  });

  const navigation = useNavigation<any>();
  const agoraService = AgoraService.getInstance();
  const callKeepService = CallKeepService.getInstance();
  const currentUser = authService.getCurrentUser();

  const cleanup = useCallback(async () => {
    if (callState.callUuid) {
      callKeepService.endCall(callState.callUuid);
    }
    await agoraService.leaveChannel();
    setCallState({
      isIncoming: false,
      isActive: false,
      otherUser: null,
      hasVideo: false,
      channelName: null,
      callUuid: null,
    });
  }, [callState.callUuid, agoraService, callKeepService]);

  const initiateCall = async (targetUser: any, hasVideo: boolean) => {
    const hasPermission = await CallPermissionManager.requestCallPermissions();
    if (!hasPermission) return;

    const callUuid = uuid.v4() as string;
    const channelName = `call_${callUuid.split('-')[0]}`;
    
    setCallState({
      isIncoming: false,
      isActive: true,
      otherUser: targetUser,
      hasVideo,
      channelName,
      callUuid,
    });

    callKeepService.startCall(callUuid, 'TakeSio', targetUser.displayName);

    // signaling
    await triggerNotification(targetUser.uid, {
      type: 'CALL_INVITE',
      uuid: callUuid,
      callerId: currentUser?.uid || '',
      callerName: currentUser?.displayName || 'Someone',
      callerAvatar: currentUser?.photoURL || '',
      hasVideo: hasVideo.toString(),
      channelName,
    });
    
    navigation.navigate('Call', { hasVideo, otherUser: targetUser });

    // Init Agora
    await agoraService.init({
      onUserOffline: () => cleanup(),
      onLeaveChannel: () => console.log('Left channel'),
    });
    
    // Uid must be numeric for Agora
    const numericUid = parseInt((currentUser?.uid || '').substring(0, 8), 36) || 0;
    await agoraService.joinChannel(channelName, numericUid);
  };

  const answerCall = async () => {
    if (!callState.channelName || !callState.callUuid) return;

    const hasPermission = await CallPermissionManager.requestCallPermissions();
    if (!hasPermission) {
      callKeepService.rejectCall(callState.callUuid);
      return;
    }

    callKeepService.answerCall(callState.callUuid);
    
    await agoraService.init({
      onUserOffline: () => cleanup(),
    });

    const numericUid = parseInt((currentUser?.uid || '').substring(0, 8), 36) || 0;
    await agoraService.joinChannel(callState.channelName, numericUid);

    setCallState(prev => ({ ...prev, isActive: true }));
    navigation.navigate('Call', { 
      hasVideo: callState.hasVideo, 
      otherUser: callState.otherUser 
    });
  };

  const endCall = async () => {
    // Send signaling for call end if needed, but Agora session ending is usually enough
    await cleanup();
  };

  const triggerNotification = async (targetUserId: string, data: any) => {
    const VERCEL_URL = 'https://takesio-notifications.vercel.app/api/notify';
    try {
      await fetch(VERCEL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId,
          data,
        }),
      });
    } catch (error) {
      console.error('Error signaling call:', error);
    }
  };

  useEffect(() => {
    callKeepService.setup();
    
    const handlers = {
      onAnswerCall: (uuid: string) => {
        console.log('Call Answered:', uuid);
        answerCall();
      },
      onEndCall: (uuid: string) => {
        console.log('Call Ended:', uuid);
        cleanup();
      },
      onDidDisplayIncomingCall: (args: { callUUID: string; handle: string; localizedCallerName: string; hasVideo: boolean; fromPushKit: boolean; payload: any }) => {
        console.log('Incoming call displayed:', args);
        // We could extract details from args if they are provided, 
        // but for background calls, we rely on the state set by FCM background handler (or we need to sync it here)
        // Usually, the background handler is better for setting the initial state if the app was killed.
      }
    };

    callKeepService.registerEvents(handlers);

    return () => {
      callKeepService.unregisterEvents();
    };
  }, [callKeepService, cleanup]);

  return {
    callState,
    initiateCall,
    answerCall,
    endCall,
  };
};
