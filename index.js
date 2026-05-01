import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';
import { messagingService } from './src/shared/services/MessagingService';

import RNCallKeep from 'react-native-callkeep';

// Register messaging background handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Message handled in the background!', remoteMessage);
    
    if (remoteMessage.data?.type === 'CALL_INVITE') {
        const { uuid, callerName, hasVideo } = remoteMessage.data;
        // Wakes the app and shows system call UI
        RNCallKeep.displayIncomingCall(
            uuid, 
            'TakeSio', 
            callerName, 
            'generic', 
            hasVideo === 'true'
        );
    }
});

// Register Notifee background event handler
notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.ACTION_PRESS && detail.pressAction?.id === 'reply') {
        await messagingService.handleReply(detail);
    }
});

AppRegistry.registerComponent(appName, () => App);
