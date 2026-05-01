import {
  createAgoraRtcEngine,
  ChannelProfileType,
  ClientRoleType,
  IRtcEngine,
  RtcConnection,
  IRtcEngineEventHandler,
} from 'react-native-agora';
import { Platform } from 'react-native';

const AGORA_APP_ID = 'b0ad7dc86e75432b951b26a9a9a8a421';

export class AgoraService {
  private static instance: AgoraService;
  private engine: IRtcEngine | null = null;
  private eventHandlers: Partial<IRtcEngineEventHandler> = {};

  private constructor() { }

  static getInstance(): AgoraService {
    if (!AgoraService.instance) {
      AgoraService.instance = new AgoraService();
    }
    return AgoraService.instance;
  }

  async init(handlers?: Partial<IRtcEngineEventHandler>): Promise<void> {
    if (this.engine) return;

    this.engine = createAgoraRtcEngine();
    this.engine.initialize({
      appId: AGORA_APP_ID,
      channelProfile: ChannelProfileType.ChannelProfileCommunication,
    });

    if (handlers) {
      this.eventHandlers = handlers;
      this.engine.registerEventHandler(this.eventHandlers);
    }

    if (Platform.OS === 'android') {
      this.engine.enableVideo();
    }

    this.engine.enableAudio();
  }

  async joinChannel(channelName: string, uid: number, token?: string): Promise<void> {
    if (!this.engine) return;

    this.engine.joinChannel(token || '', channelName, uid, {
      clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      publishMicrophoneTrack: true,
      publishCameraTrack: true,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });
  }

  async leaveChannel(): Promise<void> {
    if (!this.engine) return;
    this.engine.leaveChannel();
  }

  async destroy(): Promise<void> {
    if (!this.engine) return;
    this.engine.unregisterEventHandler(this.eventHandlers);
    this.engine.release();
    this.engine = null;
  }

  getEngine(): IRtcEngine | null {
    return this.engine;
  }
}
