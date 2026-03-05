import database from '@react-native-firebase/database';
import { AppNotification, NotificationType } from '../../features/social/models/NotificationModels';

const VERCEL_URL = 'https://takesio-notifications.vercel.app/api/notify';

class NotificationService {
  private async triggerPushNotification(targetUserId: string, title: string, body: string, data: any) {
    try {
      console.log(`[NotificationService] Triggering push via Vercel for ${targetUserId}`);
      await fetch(VERCEL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetUserId,
          title,
          body,
          data,
        }),
      });
    } catch (error) {
      console.error('[NotificationService] Error triggering push notification:', error);
    }
  }

  /**
   * Subscribe to notifications for the current user in real-time.
   */
  subscribeToNotifications(userId: string, callback: (notifications: AppNotification[]) => void) {
    const notifsRef = database().ref(`/user_notifications/${userId}`).orderByChild('timestamp');

    const onValue = notifsRef.on('value', (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        callback([]);
        return;
      }

      // Convert object to sorted array (latest first)
      const list: AppNotification[] = Object.entries(data).map(([id, val]: [string, any]) => ({
        ...val,
        id,
      })).sort((a, b) => {
        const tA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
        const tB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
        return tB - tA;
      });

      callback(list);
    });

    return () => notifsRef.off('value', onValue);
  }

  /**
   * Send a notification to a specific user.
   */
  async sendNotification({
    receiverId,
    notif,
  }: {
    receiverId: string;
    notif: Omit<AppNotification, 'id' | 'isRead' | 'timestamp'>;
  }) {
    if (receiverId === notif.actorId) return; // Don't notify self

    const notifsRef = database().ref(`/user_notifications/${receiverId}`);
    const newNotifRef = notifsRef.push();

    await newNotifRef.set({
      ...notif,
      isRead: false,
      timestamp: database.ServerValue.TIMESTAMP,
    });

    // Trigger push notification through Vercel backend
    await this.triggerPushNotification(
      receiverId,
      notif.actorName,
      notif.content || 'You have a new activity alert.',
      {
        type: notif.type,
        targetId: notif.targetId || '',
        actorId: notif.actorId,
      }
    );
  }

  /**
   * Mark all as read.
   */
  async markAllAsRead(userId: string) {
    const notifsRef = database().ref(`/user_notifications/${userId}`);
    const snapshot = await notifsRef.once('value');
    const data = snapshot.val();
    if (!data) return;

    const updates: any = {};
    Object.keys(data).forEach((id) => {
      updates[`/${id}/isRead`] = true;
    });

    await notifsRef.update(updates);
  }

  /**
   * Create dummy notification for testing local UI if data is empty.
   */
  getDummyNotifications(): AppNotification[] {
    const now = Date.now();
    return [
      {
        id: '1',
        type: 'group_change',
        actorId: 'admin',
        actorName: 'An admin',
        actorAvatar: 'https://i.pravatar.cc/150?u=a1',
        targetName: 'Gacha Infinity 18+',
        timestamp: now - 5 * 24 * 3600 * 1000,
        content: 'changed the name of the group Gacha Infinity 18+ to Genshin Impact 18+.',
        isRead: false,
        metadata: { groupName: 'Gacha Infinity 18+', newName: 'Genshin Impact 18+' }
      },
      {
        id: '2',
        type: 'event',
        actorId: 'serene',
        actorName: 'Serene Stays',
        actorAvatar: 'https://i.pravatar.cc/150?u=a2',
        timestamp: now - 9 * 24 * 3600 * 1000,
        content: 'invited you to their event. Let them know if you can make it.',
        isRead: false,
      },
      {
        id: '3',
        type: 'marketplace',
        actorId: 'system_m',
        actorName: 'Dell Laptop For Sale in khanpur.',
        actorAvatar: 'https://i.pravatar.cc/150?u=a3',
        timestamp: now - 10 * 24 * 3600 * 1000,
        content: 'More listings like the one you viewed: Dell Laptop For Sale in khanpur.',
        isRead: true,
        metadata: { boldText: 'Dell Laptop For Sale in khanpur.' }
      },
      {
        id: '4',
        type: 'comment',
        actorId: 'pervez',
        actorName: 'Pervez Iqbal',
        actorAvatar: 'https://i.pravatar.cc/150?u=a4',
        targetName: "Nusrat Pervez's",
        timestamp: now - 11 * 24 * 3600 * 1000,
        content: "commented on Nusrat Pervez's post.",
        isRead: true,
      },
      {
        id: '5',
        type: 'tag',
        actorId: 'khalil',
        actorName: 'Khalil Ur Rahman',
        actorAvatar: 'https://i.pravatar.cc/150?u=a5',
        targetName: 'Sadiqabad & Rahim Yar Jobs ads.',
        timestamp: now - 11 * 24 * 3600 * 1000,
        content: 'tagged you in a photo in Sadiqabad & Rahim Yar Jobs ads.',
        isRead: true,
      },
      {
        id: '6',
        type: 'post',
        actorId: 'azad',
        actorName: 'Azad Chaiwala',
        actorAvatar: 'https://i.pravatar.cc/150?u=a6',
        targetName: '"Tree Surrounding Tables Business Idea".',
        timestamp: now - 12 * 24 * 3600 * 1000,
        content: 'posted a new reel: "Tree Surrounding Tables Business Idea".',
        isRead: true,
      },
      {
        id: '7',
        type: 'group_change',
        actorId: 'soul',
        actorName: 'Soul Brothers and...',
        actorAvatar: 'https://i.pravatar.cc/150?u=a7',
        targetName: 'Soul Brothers and...',
        timestamp: now - 13 * 24 * 3600 * 1000,
        content: 'Now you can post, connect with other members and more.',
        isRead: true,
        metadata: { welcome: true }
      }
    ];
  }
}

export const notificationService = new NotificationService();
