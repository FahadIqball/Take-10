import RNCallKeep from 'react-native-callkeep';
import { Platform, PermissionsAndroid } from 'react-native';

const options = {
  ios: {
    appName: 'TakeSio',
    supportsVideo: true,
  },
  android: {
    alertTitle: 'Permissions Required',
    alertDescription: 'This application needs to access your phone accounts to show incoming calls.',
    cancelButton: 'Cancel',
    okButton: 'Ok',
    imageName: 'phone_receive', // Drawables asset name
    additionalPermissions: [PermissionsAndroid.PERMISSIONS.READ_CONTACTS],
    // Self-managed calls (ConnectionService)
    selfManaged: true,
    // Android 14+ Foreground service notification
    foregroundService: {
      channelId: 'com.takesio.call',
      channelName: 'Incoming Call Notification',
      notificationTitle: 'Ongoing Call',
      notificationIcon: 'ic_launcher',
    },
  },
};

export class CallKeepService {
  private static instance: CallKeepService;
  private initialized = false;

  private constructor() {}

  static getInstance(): CallKeepService {
    if (!CallKeepService.instance) {
      CallKeepService.instance = new CallKeepService();
    }
    return CallKeepService.instance;
  }

  async setup(): Promise<void> {
    if (this.initialized) return;

    try {
      await RNCallKeep.setup(options);
      
      if (Platform.OS === 'android') {
        RNCallKeep.setAvailable(true);
      }
      
      this.initialized = true;
      console.log('CallKeep initialized successfully');
    } catch (err) {
      console.error('CallKeep setup failed:', err);
    }
  }

  displayIncomingCall(uuid: string, handle: string, localizedCallerName: string, hasVideo = false): void {
    RNCallKeep.displayIncomingCall(uuid, handle, localizedCallerName, 'generic', hasVideo);
  }

  startCall(uuid: string, handle: string, contactIdentifier: string): void {
    RNCallKeep.startCall(uuid, handle, contactIdentifier);
  }

  endCall(uuid: string): void {
    RNCallKeep.endCall(uuid);
  }

  answerCall(uuid: string): void {
    RNCallKeep.answerIncomingCall(uuid);
  }

  rejectCall(uuid: string): void {
    RNCallKeep.rejectCall(uuid);
  }

  registerEvents(callbacks: {
    onAnswerCall: (uuid: string) => void;
    onEndCall: (uuid: string) => void;
    onDidDisplayIncomingCall: (args: { callUUID: string; handle: string; localizedCallerName: string; hasVideo: boolean; fromPushKit: boolean; payload: any }) => void;
  }): void {
    RNCallKeep.addEventListener('answerCall', ({ callUUID }: any) => callbacks.onAnswerCall(callUUID as string));
    RNCallKeep.addEventListener('endCall', ({ callUUID }: any) => callbacks.onEndCall(callUUID as string));
    RNCallKeep.addEventListener('didDisplayIncomingCall', (args: any) => callbacks.onDidDisplayIncomingCall(args));
  }

  unregisterEvents(): void {
    RNCallKeep.removeEventListener('answerCall');
    RNCallKeep.removeEventListener('endCall');
    RNCallKeep.removeEventListener('didDisplayIncomingCall');
  }
}
