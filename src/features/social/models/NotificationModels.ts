export type NotificationType = 
  | 'react' 
  | 'comment' 
  | 'share' 
  | 'tag' 
  | 'post' 
  | 'friend_request' 
  | 'group_change' 
  | 'event' 
  | 'marketplace' 
  | 'welcome' 
  | 'spam'
  | 'other';

export interface NotificationAction {
  label: string;
  onPress: () => void;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  actorId: string;
  actorName: string;
  actorAvatar: string | null;
  targetId?: string; // post ID or group ID
  targetName?: string; // Name of group, or 'your post'
  content?: string; // Original content (e.g. comment text)
  timestamp: number | string;
  isRead: boolean;
  metadata?: any;
}
