# Detailed Implementation Plan: 1v1 Video & Audio Calling

This document provides a step-by-step technical blueprint for implementing 1v1 calling using `react-native-agora` and `react-native-callkeep`, supporting Android 6.0 (API 23) through Android 16 (API 36).

## 1. Android Configuration (Crucial for CallKeep)

### 1.1 AndroidManifest.xml
Add these permissions and service declarations inside the `<manifest>` tag:

```xml
<!-- Basic Permissions -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.WAKE_LOCK" />

<!-- CallKeep / ConnectionService -->
<uses-permission android:name="android.permission.MANAGE_OWN_CALLS" />
<uses-permission android:name="android.permission.READ_PHONE_STATE" />
<uses-permission android:name="android.permission.READ_PHONE_NUMBERS" />

<!-- Android 10+ (API 29) -->
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />

<!-- Android 13+ (API 33) -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

<!-- Android 14+ (API 34) - Mandatory for Media/Calls -->
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_CAMERA" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_PHONE_CALL" />

<application ...>
    <!-- CallKeep ConnectionService -->
    <service 
        android:name="io.wazo.callkeep.VoiceConnectionService"
        android:label="Wazo"
        android:permission="android.permission.BIND_TELECOM_CONNECTION_SERVICE"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.CONNECTION_SERVICE" />
        </intent-filter>
    </service>
</application>
```

## 2. Signaling Architecture (Firebase + Vercel)

To wake up the app from a killed state, we use "Data-only" FCM messages with `priority: 'high'`.

### 2.1 Incoming Call Payload (FCM)
```json
{
  "to": "TARGET_FCM_TOKEN",
  "priority": "high",
  "data": {
    "type": "CALL_INVITE",
    "uuid": "unique-call-id",
    "callerId": "user_123",
    "callerName": "John Doe",
    "callerAvatar": "https://...",
    "hasVideo": "true",
    "channelName": "channel_abc"
  }
}
```

### 2.2 Background Handler (`index.js`)
Register a background handler to catch these messages even when the app is closed:
```javascript
messaging().setBackgroundMessageHandler(async remoteMessage => {
    if (remoteMessage.data?.type === 'CALL_INVITE') {
        // Display CallKeep UI immediately
        RNCallKeep.displayIncomingCall(
            remoteMessage.data.uuid,
            remoteMessage.data.callerId,
            remoteMessage.data.callerName,
            'generic',
            remoteMessage.data.hasVideo === 'true'
        );
    }
});
```

## 3. Permission Manager (`CallPermissionManager.ts`)

A utility to handle the fragmented Android permission landscape:

| Android Version | API Level | Required Actions |
| :--- | :--- | :--- |
| 6.0 - 9.0 | 23 - 28 | Request `CAMERA`, `RECORD_AUDIO` at runtime. |
| 10.0 - 12.0 | 29 - 32 | Above + `FOREGROUND_SERVICE` (manifest only). |
| 13.0 | 33 | Above + `POST_NOTIFICATIONS` runtime request. |
| 14.0+ | 34 - 36 | Above + ensure `foregroundServiceType` is set in manifest/service. |

**Code Logic:**
1. Check `Platform.Version`.
2. If `>= 33`, request `POST_NOTIFICATIONS`.
3. Always request `CAMERA` and `RECORD_AUDIO`.
4. Use `RNCallKeep.checkPhoneAccountPermission()` to ensure the app is registered as a calling account.

## 4. Call Services Logic

### 4.1 `CallKeepService.ts` (Setup)
```javascript
const options = {
  ios: { appName: 'TakeSio' },
  android: {
    alertTitle: 'Permissions required',
    alertDescription: 'This application needs to access your phone accounts',
    cancelButton: 'Cancel',
    okButton: 'ok',
    imageName: 'phone_receive',
    additionalPermissions: [PermissionsAndroid.PERMISSIONS.READ_CONTACTS],
    foregroundService: {
      channelId: 'com.takesio.call',
      channelName: 'Foreground service for calling',
      notificationTitle: 'Ongoing Call',
      notificationIcon: 'ic_launcher',
    },
  },
};
RNCallKeep.setup(options);
```

### 4.2 `AgoraService.ts` (Media)
1. **Init Engine:** `createAgoraRtcEngine()`.
2. **Set Channel Profile:** `ChannelProfileCommunication`.
3. **Enable Video/Audio:** `enableVideo()`, `enableAudio()`.
4. **Join Channel:** Use the `channelName` sent in the FCM signaling.
5. **Event Listeners:** 
    - `onUserJoined`: Start rendering remote video.
    - `onUserOffline`: End the call (remote user hung up).
    - `onLeaveChannel`: Cleanup local state.

## 5. UI/UX Flow

1. **`IncomingCallScreen` (System UI):** Provided by CallKeep/Android System.
2. **`CallScreen.tsx` (App UI):**
    - Triggered when `answerCall` event is received.
    - **Components:**
        - `<RtcSurfaceView />` (Full screen for Remote).
        - `<RtcSurfaceView />` (Small floating window for Local).
        - **Controls:** Mute Toggle, Camera Toggle, Switch Camera, End Call.

## 6. Implementation Checklist
- [ ] Update `AndroidManifest.xml` with permissions and `VoiceConnectionService`.
- [ ] Configure `react-native-callkeep` in `App.tsx` or a dedicated service.
- [ ] Update Vercel backend (`notify.js`) to support `CALL_INVITE` data-only high-priority messages.
- [ ] Implement `index.js` background FCM handler.
- [ ] Create `AgoraService` for RTC management.
- [ ] Create `CallScreen.tsx` with Agora view components.
- [ ] Implement `CallPermissionManager` to handle API 23-36 differences.
