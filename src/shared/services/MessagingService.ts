import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import { PermissionsAndroid, Platform } from 'react-native';
import database from '@react-native-firebase/database';
import { authService } from './AuthService';
import { chatService } from './ChatService';

let navigationRef: any = null;
let pendingNotification: any = null;

export const setNavigationRef = (ref: any) => {
  console.log('setNavigationRef called with ref:', !!ref);
  navigationRef = ref;
  
  if (navigationRef && pendingNotification) {
    // If it's already ready, navigate immediately. 
    // Otherwise, handleNotificationNavigation will be called by internal listeners or retries.
    if (navigationRef.isReady()) {
        console.log('Applying pending notification navigation (Ready)');
        messagingService.handleNotificationNavigation(pendingNotification);
        pendingNotification = null;
    } else {
        console.log('Navigator ref received but isReady() is still false. Waiting...');
        // We'll keep it in pendingNotification, handleNotificationNavigation 
        // will check isReady() again inside its own logic.
    }
  }
};

export const onNavigationReady = () => {
  // We can let handleNotificationNavigation's retry loop handle it instead.
  // This mostly acts as a trigger if a notification was fully pending.
  if (pendingNotification) {
      messagingService.handleNotificationNavigation(pendingNotification);
      pendingNotification = null;
  }
};


// Background Event Listener for Notifee MUST be at top level
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('Notifee background event:', type);
  if (type === EventType.ACTION_PRESS && detail.pressAction?.id === 'reply') {
    console.log('Background reply action pressed.');
    const { messagingService } = require('./MessagingService'); // Dynamically import to avoid circular dependency
    await messagingService.handleReply(detail);
  } else if (type === EventType.PRESS) {
    console.log('Background notification pressed.');
    const { messagingService } = require('./MessagingService');
    messagingService.handleNotificationNavigation(detail.notification);
  }
});

class MessagingService {
  private activeConversationId: string | null = null;

  setActiveConversation(id: string | null) {
      console.log('Active conversation set to:', id);
      this.activeConversationId = id;
  }
  async requestUserPermission() {
    console.log('Requesting notification permissions...');
    if (Platform.OS === 'android') {
      if (Number(Platform.Version) >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
            title: 'Notification Permission',
            message: 'TakeSio needs permission to send you notifications for a better experience.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        console.log('Android POST_NOTIFICATIONS permission granted:', granted === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        const settings = await notifee.requestPermission();
        console.log('Notifee permission settings:', settings);
      }
    } else {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;
      console.log('iOS messaging permission enabled:', enabled);
    }
  }

  async setupListeners() {
    console.log('Setting up FCM listeners...');
    // Foreground messages from FCM
    messaging().onMessage(async (remoteMessage) => {
      console.log('RECEIVED FOREGROUND FCM:', remoteMessage);
      await this.displayLocalNotification(remoteMessage);
    });

    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log('Notification opened app from background/quit state:', remoteMessage);
      this.handleNotificationNavigation(remoteMessage);
    });

    // Listen for token refresh
    messaging().onTokenRefresh(token => {
      console.log('FCM Token Refreshed:', token);
      this.saveTokenToDatabase(token);
    });
  }

  async saveTokenToDatabase(token: string) {
    const user = authService.getCurrentUser();
    if (!user || !token) {
      console.log('Skipping FCM token save: user not logged in or token is null.');
      return;
    }

    try {
      const tokensRef = database().ref(`/users/${user.uid}/fcmTokens`);
      const snapshot = await tokensRef.once('value');
      const existingTokens = snapshot.val() || {};
      
      const alreadyExists = Object.values(existingTokens).includes(token);
      
      if (!alreadyExists) {
        await tokensRef.push(token);
        console.log('New FCM Token saved to database for user:', user.uid);
      } else {
        console.log('FCM Token already registered for user:', user.uid);
      }
    } catch (error) {
      console.error('Error saving FCM token:', error);
    }
  }

  async removeTokenFromDatabase() {
    const user = authService.getCurrentUser();
    if (!user) {
      console.log('Skipping FCM token removal: user not logged in.');
      return;
    }
    try {
      const token = await messaging().getToken();
      if (user && token) {
        const tokensRef = database().ref(`/users/${user.uid}/fcmTokens`);
        const snapshot = await tokensRef.once('value');
        const existingTokens = snapshot.val() || {};
        
        // Find the key for this specific token
        const tokenKey = Object.keys(existingTokens).find(key => existingTokens[key] === token);
        
        if (tokenKey) {
          await tokensRef.child(tokenKey).remove();
          console.log('FCM Token removed from database on logout for user:', user.uid);
        } else {
          console.log('FCM Token not found in database for removal.');
        }
      }
    } catch (error) {
      console.error('Error removing FCM token:', error);
    }
  }

  async displayLocalNotification(remoteMessage: any) {
    console.log('Attempting to display local notification for:', remoteMessage.notification?.title || remoteMessage.data?.senderName);
    try {
      const data = remoteMessage.data || {};
      const { senderId, senderName, type, text, groupId } = data;

      // Don't show local notification if we are already in that conversation
      if (this.activeConversationId && (this.activeConversationId === groupId || this.activeConversationId === senderId)) {
        console.log('User is already in this conversation. Skipping local notification.');
        return;
      }

      const channelId = 'takesio_general';
      const notificationTitle = remoteMessage.notification?.title || senderName || 'New Message';
      const notificationBody = remoteMessage.notification?.body || text || 'You have a new message!';

      await notifee.displayNotification({
        title: notificationTitle,
        body: notificationBody,
        data: data,
        android: {
          channelId,
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
          actions: [
            {
              title: 'Reply',
              pressAction: { id: 'reply' },
              input: {
                placeholder: 'Type your message...',
              },
            },
          ],
        },
      });
      console.log('Local notification displayed successfully.');
    } catch (error) {
      console.log('Error displaying notification:', error);
    }
  }

  async handleNotificationNavigation(remoteMessage: any, retryCount = 0) {
    console.log(`Handling notification navigation for:`, remoteMessage, `(Retry: ${retryCount})`);
    const data = remoteMessage?.data;
    if (!data) {
      console.log('No data in remote message for navigation.');
      return;
    }

    // AppNavigator might be returning null while Firebase initializes (isInitializing = true)
    // We retry up to 20 times (every 500ms -> 10 seconds total wait)
    let isFullyReady = false;
    try {
        isFullyReady = !!navigationRef && navigationRef.isReady() && !!navigationRef.getRootState();
    } catch (err) {
        // getRootState() throws "navigation object hasn't been initialized yet" if AppNavigator returns null
        isFullyReady = false;
    }

    if (!isFullyReady) {
      if (retryCount < 20) {
        console.log(`Navigation not fully ready. Retrying in 500ms... (Try ${retryCount + 1})`);
        setTimeout(() => this.handleNotificationNavigation(remoteMessage, retryCount + 1), 500);
      } else {
        console.error('Navigation failed to initialize after 10 seconds.');
        pendingNotification = remoteMessage; // Fallback
      }
      return;
    }

    try {
        if (data.type === 'direct') {
          console.log('Navigating to DirectChat with:', data.senderId, data.senderName);
          navigationRef.navigate('DirectChat', {
            otherUserId: data.senderId,
            otherUserName: data.senderName
          });
        } else if (data.type === 'support') {
          const user = authService.getCurrentUser();
          if (!user) {
            console.log('User not logged in, cannot navigate to support chat. Assuming login screen will show.');
            // We could optionally wait here too, but for now we abort.
            return;
          }

          const isAdmin = user.email?.toLowerCase().includes('admin');

          if (isAdmin) {
            navigationRef.navigate('AdminApp', {
              screen: 'AdminChatDetail',
              params: {
                userId: data.userId || data.senderId,
                userName: data.senderName || 'User'
              }
            });
          } else {
            navigationRef.navigate('Chat');
          }
        } else if (data.type === 'group') {
          console.log('Navigating to GroupChat with:', data.groupId, data.groupName);
          navigationRef.navigate('GroupChat', {
            groupId: data.groupId,
            groupName: data.groupName || 'Group Chat'
          });
        } else if (['react', 'comment', 'share', 'tag', 'post'].includes(data.type)) {
          console.log('Social notification navigation for:', data.type, 'Target:', data.targetId);
          if (data.targetId) {
             // For posts, we navigate to PostDetail or MediaViewer
             const { feedService } = require('./FeedService');
             const post = await feedService.getPostById(data.targetId);
             if (post) {
                navigationRef.navigate('PostDetail', { post });
             } else {
                // Fallback to generic notifications screen if post not found
                navigationRef.navigate('Notifications');
             }
          } else {
             navigationRef.navigate('Notifications');
          }
        } else if (data.type === 'friend_request') {
          console.log('Navigating to Friends for request');
          navigationRef.navigate('Friends');
        }
    } catch (e) {
        console.error('Navigation error during jump:', e);
        if (retryCount < 20) {
            setTimeout(() => this.handleNotificationNavigation(remoteMessage, retryCount + 1), 500);
        }
    }
  }


  async handleReply(detail: any) {
    const { input, notification } = detail;
    const data = notification.data || {};
    const { senderId, senderName, type } = data;
    const currentUser = authService.getCurrentUser();

    if (input && senderId && currentUser) {
      if (type === 'direct') {
        await chatService.sendDirectMessage(
          currentUser.uid,
          senderId,
          input,
          currentUser.displayName || 'User',
          senderName || 'User'
        );
      } else if (type === 'group') {
        const { groupChatService } = require('./GroupChatService');
        await groupChatService.sendGroupMessage(data.groupId, input);
      } else {
        // Support chat reply
        await chatService.sendMessage(
          currentUser.uid,
          input,
          'user',
          currentUser.displayName || 'User'
        );
      }

      await notifee.cancelNotification(notification.id);
    }
  }

  async createNotificationChannel() {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: 'takesio_general',
        name: 'General Notifications',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });
    }
  }

  async initialize() {
    console.log('Initializing Messaging Service...');

    await this.createNotificationChannel();
    await this.requestUserPermission();
    await this.setupListeners();

    // Check for initial notification (if app was killed)
    messaging().getInitialNotification().then(remoteMessage => {
        if (remoteMessage) {
            console.log('App opened from QUIT state via notification:', remoteMessage);
            this.handleNotificationNavigation(remoteMessage);
        }
    });

    // Get and save FCM Token
    try {
      const token = await messaging().getToken();
      if (token) {
        console.log('FCM Token:', token);
        await this.saveTokenToDatabase(token);
      }
    } catch (error) {
      console.error('Error getting FCM token:', error);
    }

    // Foreground Event Listener
    notifee.onForegroundEvent(({ type, detail }) => {
      console.log('Notifee foreground event:', type);
      if (type === EventType.PRESS) {
        console.log('Notification pressed in foreground');
        this.handleNotificationNavigation(detail.notification);
      } else if (type === EventType.ACTION_PRESS && detail.pressAction?.id === 'reply') {
        this.handleReply(detail);
      }
    });

    console.log('Messaging Service Initialized.');
  }
}

export const messagingService = new MessagingService();
