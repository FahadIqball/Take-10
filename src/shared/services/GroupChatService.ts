import database from '@react-native-firebase/database';
import { authService } from './AuthService';
import { socialService } from './SocialService';

export interface GroupMetadata {
  id: string;
  name: string;
  createdBy: string;
  createdAt: number;
  lastMessage?: string;
  lastMessageTime?: number;
  invitePermission?: 'everyone' | 'admin';
}

export interface GroupMember {
  uid: string;
  role: 'admin' | 'member';
  joinedAt: number;
}

class GroupChatService {
  async createGroup(name: string, memberIds: string[]) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    // 1. Check privacy settings of all invited members
    const blockedMembers: string[] = [];
    await Promise.all(memberIds.map(async (uid) => {
        const settings = await socialService.getPrivacySettings(uid);
        if (settings.groupInvitePrivacy === 'friends') {
            // Check if current user is their friend
            const snapshot = await database().ref(`/users/${uid}/friends/${currentUser.uid}`).once('value');
            if (!snapshot.exists()) {
                blockedMembers.push(uid);
            }
        }
    }));

    if (blockedMembers.length > 0) {
        // You might want to return an alert or just filter them out
        console.warn(`Some users could not be added due to privacy settings: ${blockedMembers.join(', ')}`);
        // Filter out blocked members
        memberIds = memberIds.filter(id => !blockedMembers.includes(id));
    }

    const groupRef = database().ref('/groups').push();
    const groupId = groupRef.key!;
    const timestamp = database.ServerValue.TIMESTAMP;

    const members: Record<string, any> = {};
    // Add creator as admin
    members[currentUser.uid] = { role: 'admin', joinedAt: timestamp };
    // Add others as members
    memberIds.forEach(uid => {
      members[uid] = { role: 'member', joinedAt: timestamp };
    });

    const groupData = {
      metadata: {
        name,
        createdBy: currentUser.uid,
        createdAt: timestamp,
        lastMessage: 'Group created',
        lastMessageTime: timestamp,
        invitePermission: 'everyone'
      },
      members
    };

    const updates: any = {};
    updates[`/groups/${groupId}`] = groupData;
    updates[`/users/${currentUser.uid}/groups/${groupId}`] = true;

    try {
        // Try to update everything in one go first
        const allUpdates = { ...updates };
        memberIds.forEach(uid => {
          allUpdates[`/users/${uid}/groups/${groupId}`] = true;
        });
        await database().ref().update(allUpdates);
    } catch (error) {
        console.warn('Could not update some members indexes, falling back to basic creation', error);
        // Fallback: Just create the group and my own index
        await database().ref().update(updates);
    }
    return groupId;
  }

  async sendGroupMessage(groupId: string, text: string, mediaUrl?: string, type: 'text' | 'image' | 'video' | 'file' | 'voice' = 'text') {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    const messageRef = database().ref(`/groups/${groupId}/messages`).push();
    const timestamp = database.ServerValue.TIMESTAMP;

    const messageData: any = {
      text: text || '',
      senderId: currentUser.uid,
      senderName: currentUser.displayName || 'User',
      timestamp,
      type,
    };
    if (mediaUrl) messageData.imageUrl = mediaUrl; // Compatibility

    const lastMessagePreview = 
        type === 'image' ? '📷 Image' : 
        type === 'video' ? '🎥 Video' : 
        type === 'file' ? '📁 File' : 
        type === 'voice' ? '🎤 Voice Note' :
        text;

    const updates: any = {};
    updates[`/groups/${groupId}/messages/${messageRef.key}`] = messageData;
    updates[`/groups/${groupId}/metadata/lastMessage`] = lastMessagePreview;
    updates[`/groups/${groupId}/metadata/lastMessageTime`] = timestamp;

    await database().ref().update(updates);
    
    // Trigger notifications for all members except sender
    this.signalNotifications(groupId, lastMessagePreview, currentUser.displayName || 'User');
  }

  async updateGroupName(groupId: string, newName: string) {
    await database().ref(`/groups/${groupId}/metadata/name`).set(newName);
  }

  async addMember(groupId: string, memberId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    // Check privacy settings
    const settings = await socialService.getPrivacySettings(memberId);
    if (settings.groupInvitePrivacy === 'friends') {
        const snapshot = await database().ref(`/users/${memberId}/friends/${currentUser.uid}`).once('value');
        if (!snapshot.exists()) {
            throw new Error('User only allows friends to add them to groups');
        }
    }
 
    // Check group invite permission
    const groupSnap = await database().ref(`/groups/${groupId}/metadata`).once('value');
    const groupMeta = groupSnap.val();
    if (groupMeta?.invitePermission === 'admin') {
        const memberSnap = await database().ref(`/groups/${groupId}/members/${currentUser.uid}`).once('value');
        const memberData = memberSnap.val();
        if (memberData?.role !== 'admin') {
            throw new Error('Only admins can add new members to this group');
        }
    }

    const timestamp = database.ServerValue.TIMESTAMP;
    const updates: any = {};
    updates[`/groups/${groupId}/members/${memberId}`] = { role: 'member', joinedAt: timestamp };
    updates[`/users/${memberId}/groups/${groupId}`] = true;

    await database().ref().update(updates);
  }

  async removeMember(groupId: string, memberId: string) {
    const updates: any = {};
    updates[`/groups/${groupId}/members/${memberId}`] = null;
    updates[`/users/${memberId}/groups/${groupId}`] = null;
    await database().ref().update(updates);
  }
 
  async updateInvitePermission(groupId: string, permission: 'everyone' | 'admin') {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    // Verify admin status
    const memberSnap = await database().ref(`/groups/${groupId}/members/${currentUser.uid}`).once('value');
    if (memberSnap.val()?.role !== 'admin') {
        throw new Error('Only admins can change group settings');
    }

    await database().ref(`/groups/${groupId}/metadata`).update({ invitePermission: permission });
  }

  async leaveGroup(groupId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');
    await this.removeMember(groupId, currentUser.uid);
  }

  async deleteGroup(groupId: string) {
    const snapshot = await database().ref(`/groups/${groupId}/members`).once('value');
    const members = snapshot.val() || {};
    
    const updates: any = {};
    updates[`/groups/${groupId}`] = null;
    Object.keys(members).forEach(uid => {
      updates[`/users/${uid}/groups/${groupId}`] = null;
    });

    await database().ref().update(updates);
  }

  private async signalNotifications(groupId: string, text: string, senderName: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;

    // Fetch group name for the notification title
    const groupSnap = await database().ref(`/groups/${groupId}/metadata`).once('value');
    const groupName = groupSnap.val()?.name || 'Group';

    const VERCEL_URL = 'https://takesio-notifications.vercel.app/api/notify';
    
    try {
      console.log(`Triggering group notification for ${groupId} via ${VERCEL_URL}`);
      
      const response = await fetch(VERCEL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId,
          senderId: currentUser.uid,
          title: `New in ${groupName}`, 
          body: `${senderName}: ${text}`,
          data: {
            type: 'group',
            groupId,
            groupName,
            senderId: currentUser.uid,
            senderName,
          },
        }),
      });
      
      const result = await response.text();
      console.log('Group Notification trigger status:', response.status, result);
    } catch (error) {
      console.error('Error triggering group notification:', error);
    }
  }

  subscribeToGroupMessages(groupId: string, callback: (messages: any[]) => void) {
    const ref = database().ref(`/groups/${groupId}/messages`).orderByChild('timestamp').limitToLast(50);
    const listener = ref.on('value', (snapshot) => {
      const messages: any[] = [];
      snapshot.forEach(child => {
        messages.push({
          id: child.key,
          ...child.val()
        });
        return undefined;
      });
      callback(messages);
    });

    return () => ref.off('value', listener);
  }

  subscribeToUserGroups(callback: (groups: any[]) => void) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return () => {};

    const userGroupsRef = database().ref(`/users/${currentUser.uid}/groups`);
    
    // Track listeners to clean them up later
    const metadataListeners: Record<string, any> = {};
    const groupData: Record<string, any> = {};

    const updateAll = () => {
      const sortedGroups = Object.values(groupData)
        .sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
      callback(sortedGroups);
    };

    const userGroupsListener = userGroupsRef.on('value', (snapshot) => {
      const currentGroupIds = snapshot.val() ? Object.keys(snapshot.val()) : [];
      
      // Remove metadata listeners for groups we left
      Object.keys(metadataListeners).forEach(id => {
        if (!currentGroupIds.includes(id)) {
          database().ref(`/groups/${id}/metadata`).off('value', metadataListeners[id]);
          delete metadataListeners[id];
          delete groupData[id];
        }
      });

      // Add metadata listeners for new groups
      currentGroupIds.forEach(id => {
        if (!metadataListeners[id]) {
          const metaRef = database().ref(`/groups/${id}/metadata`);
          const listener = (metaSnapshot: any) => {
            if (metaSnapshot.exists()) {
              groupData[id] = { id, ...metaSnapshot.val() };
              updateAll();
            }
          };
          metadataListeners[id] = metaRef.on('value', listener);
        }
      });
      
      if (currentGroupIds.length === 0) {
        callback([]);
      }
    });

    return () => {
      userGroupsRef.off('value', userGroupsListener);
      Object.entries(metadataListeners).forEach(([id, listener]) => {
        database().ref(`/groups/${id}/metadata`).off('value', listener);
      });
    };
  }
}

export const groupChatService = new GroupChatService();
