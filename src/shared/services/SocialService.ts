import database from '@react-native-firebase/database';
import { authService } from './AuthService';
import { notificationService } from './NotificationService';

export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface UserSettings {
  groupInvitePrivacy: 'everyone' | 'friends';
  directMsgPrivacy: 'everyone' | 'friends';
  autoSaveMedia: boolean;
}

class SocialService {
  async sendFriendRequest(targetUserId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');
    if (currentUser.uid === targetUserId) throw new Error('Cannot add yourself');

    const timestamp = database.ServerValue.TIMESTAMP;
    
    // Check if a request already exists
    const snapshot = await database()
      .ref(`/users/${targetUserId}/friendRequests/${currentUser.uid}`)
      .once('value');
    
    if (snapshot.exists()) {
      throw new Error('Friend request already sent');
    }

    await database().ref(`/users/${targetUserId}/friendRequests/${currentUser.uid}`).set({
      timestamp,
      status: 'pending',
      senderName: currentUser.displayName || 'Unknown User'
    });

    // Notify receiver
    await notificationService.sendNotification({
      receiverId: targetUserId,
      notif: {
        type: 'friend_request',
        actorId: currentUser.uid,
        actorName: currentUser.displayName || 'Someone',
        actorAvatar: currentUser.photoURL,
        content: 'sent you a friend request.',
      }
    });
  }

  async acceptFriendRequest(senderId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    const updates: any = {};
    const timestamp = database.ServerValue.TIMESTAMP;

    // Add to each other's friend list
    updates[`/users/${currentUser.uid}/friends/${senderId}`] = true;
    updates[`/users/${senderId}/friends/${currentUser.uid}`] = true;
    
    // Remove the request
    updates[`/users/${currentUser.uid}/friendRequests/${senderId}`] = null;

    await database().ref().update(updates);

    // Notify the sender that we accepted
    await notificationService.sendNotification({
      receiverId: senderId,
      notif: {
        type: 'friend_request', // Or 'accept' if we want a separate type, but 'friend_request' with different content is fine
        actorId: currentUser.uid,
        actorName: currentUser.displayName || 'Someone',
        actorAvatar: currentUser.photoURL,
        content: 'accepted your friend request.',
      }
    });
  }

  async rejectFriendRequest(senderId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    await database().ref(`/users/${currentUser.uid}/friendRequests/${senderId}`).remove();
  }

  async removeFriend(friendId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    const updates: any = {};
    updates[`/users/${currentUser.uid}/friends/${friendId}`] = null;
    updates[`/users/${friendId}/friends/${currentUser.uid}`] = null;

    await database().ref().update(updates);
  }

  async updatePrivacySettings(settings: Partial<UserSettings>) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    await database().ref(`/users/${currentUser.uid}/settings`).update(settings);
  }

  async getPrivacySettings(userId: string): Promise<UserSettings> {
    let targetUid = userId;
    if (!targetUid) {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) throw new Error('User not logged in');
      targetUid = currentUser.uid;
    }
    
    const snapshot = await database().ref(`/users/${targetUid}/settings`).once('value');
    const data = snapshot.val();
    return {
      groupInvitePrivacy: data?.groupInvitePrivacy || 'everyone',
      directMsgPrivacy: data?.directMsgPrivacy || 'everyone',
      autoSaveMedia: data?.autoSaveMedia ?? false
    };
  }
  async searchUsers(query: string) {
    // Basic search using public_profiles node
    const snapshot = await database().ref('/public_profiles').once('value');
    const users = snapshot.val() || {};
    
    const currentUser = authService.getCurrentUser();
    
    return Object.entries(users)
      .filter(([uid, data]: [string, any]) => {
        if (uid === currentUser?.uid) return false;
        const nameMatch = data.displayName?.toLowerCase().includes(query.toLowerCase());
        const emailMatch = data.email?.toLowerCase().includes(query.toLowerCase());
        return nameMatch || emailMatch;
      })
      .map(([uid, data]: [string, any]) => {
        return {
          uid,
          displayName: data.displayName,
          email: data.email,
          photoURL: data.photoURL
        };
      });
  }

  async getSuggestions() {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return [];

    try {
      // 1. Get current user's friends
      const friendsSnap = await database().ref(`/users/${currentUser.uid}/friends`).once('value');
      const myFriends = friendsSnap.val() ? Object.keys(friendsSnap.val()) : [];

      // 2. Get pending received requests to exclude them
      const receivedRequestsSnap = await database().ref(`/users/${currentUser.uid}/friendRequests`).once('value');
      const receivedUids = receivedRequestsSnap.val() ? Object.keys(receivedRequestsSnap.val()) : [];

      // 3. Find candidates: Friends of my friends
      const candidates: Record<string, { uid: string, mutualFriends: string[] }> = {};

      await Promise.all(myFriends.map(async (friendId) => {
        const friendFriendsSnap = await database().ref(`/users/${friendId}/friends`).once('value');
        const friendFriends = friendFriendsSnap.val() ? Object.keys(friendFriendsSnap.val()) : [];

        friendFriends.forEach(ffId => {
          // Exclude self, already friends, and received requests
          if (ffId !== currentUser.uid && !myFriends.includes(ffId) && !receivedUids.includes(ffId)) {
            if (!candidates[ffId]) {
              candidates[ffId] = { uid: ffId, mutualFriends: [] };
            }
            if (!candidates[ffId].mutualFriends.includes(friendId)) {
              candidates[ffId].mutualFriends.push(friendId);
            }
          }
        });
      }));

      // 4. Fetch profiles for candidates and format
      // First sort by mutual friends count
      const sortedCandidates = Object.values(candidates)
        .sort((a, b) => b.mutualFriends.length - a.mutualFriends.length);

      const suggestionList: any[] = [];
      
      // Process one by one or in small batches to check outgoing requests efficiently
      for (const c of sortedCandidates) {
          if (suggestionList.length >= 20) break;

          // Check if we already sent a request to this person (this replaces the unauthorized /users scan)
          const sentRequestSnap = await database().ref(`/users/${c.uid}/friendRequests/${currentUser.uid}`).once('value');
          if (sentRequestSnap.exists()) continue;

          const profileSnap = await database().ref(`/public_profiles/${c.uid}`).once('value');
          const profile = profileSnap.val() || {};
          
          const mutualFriendProfiles = await Promise.all(c.mutualFriends.slice(0, 2).map(async (mfId) => {
             const mfProfileSnap = await database().ref(`/public_profiles/${mfId}`).once('value');
             return mfProfileSnap.val()?.photoURL || '';
          }));

          suggestionList.push({
            uid: c.uid,
            displayName: profile.displayName || 'User',
            photoURL: profile.photoURL || '',
            mutualCount: c.mutualFriends.length,
            mutualPhotos: mutualFriendProfiles.filter(p => p !== '')
          });
      }

      return suggestionList;
    } catch (error) {
      console.error('Error getting suggestions:', error);
      return [];
    }
  }

  async cancelFriendRequest(targetUserId: string) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');
    await database().ref(`/users/${targetUserId}/friendRequests/${currentUser.uid}`).remove();
  }

  subscribeToOutgoingRequests(callback: (uids: string[]) => void) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return () => {};

    // We need to find all requests where WE are the sender.
    // However, our DB structure stores requests under the RECEIVER.
    // To make this efficient, we should ideally have a /users/UID/outgoingRequests node.
    // For now, let's keep it simple and just provide the cancel functionality where the UID is known.
    // If the user wants to SEE all sent requests, we'd need to index them.
    
    // Actually, for the "Search" screen, we just need to know if we've sent a request to THAT specific user.
    // We can just check the path directly when rendering.
    return () => {};
  }

  async getFriendshipStatus(targetUserId: string): Promise<'none' | 'pending' | 'friends'> {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return 'none';

    // Check if friends
    const friendSnap = await database().ref(`/users/${currentUser.uid}/friends/${targetUserId}`).once('value');
    if (friendSnap.exists()) return 'friends';

    // Check if request sent (we are sender)
    const requestSnap = await database().ref(`/users/${targetUserId}/friendRequests/${currentUser.uid}`).once('value');
    if (requestSnap.exists()) return 'pending';

    return 'none';
  }

  subscribeToFriendsList(callback: (friends: any[]) => void) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return () => {};

    const ref = database().ref(`/users/${currentUser.uid}/friends`);
    const listener = ref.on('value', async (snapshot) => {
      const friendsData = snapshot.val() || {};
      const uids = Object.keys(friendsData);
      
      const friendDetails = await Promise.all(uids.map(async (uid) => {
        const profileSnap = await database().ref(`/public_profiles/${uid}`).once('value');
        const profile = profileSnap.val() || {};
        
        // Fetch presence
        const presenceSnap = await database().ref(`/users/${uid}/presence`).once('value');
        const presence = presenceSnap.val() || { status: 'offline', lastSeen: 0 };

        // Fetch mutual count
        const myFriendsSnap = await database().ref(`/users/${currentUser.uid}/friends`).once('value');
        const myFriends = myFriendsSnap.val() ? Object.keys(myFriendsSnap.val()) : [];
        const theirFriendsSnap = await database().ref(`/users/${uid}/friends`).once('value');
        const theirFriends = theirFriendsSnap.val() ? Object.keys(theirFriendsSnap.val()) : [];
        const mutualCount = myFriends.filter(fId => theirFriends.includes(fId)).length;

        // Fallback name logic...
        if (!profile.displayName) {
          const userSnap = await database().ref(`/users/${uid}`).once('value');
          const userData = userSnap.val() || {};
          profile.displayName = userData.displayName || userData.name || userData.fullName || 'User';
        }

        return {
          uid,
          displayName: profile.displayName || 'User',
          photoURL: profile.photoURL || profile.avatar || '',
          presence,
          mutualCount,
          friendSince: typeof friendsData[uid] === 'number' ? friendsData[uid] : 0
        };
      }));
      
      callback(friendDetails);
    });

    return () => ref.off('value', listener);
  }

  subscribeToFriendRequests(callback: (requests: any[]) => void) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return () => {};

    const ref = database().ref(`/users/${currentUser.uid}/friendRequests`);
    const listener = ref.on('value', async (snapshot) => {
      const tempRequests: any[] = [];
      snapshot.forEach(child => {
        tempRequests.push({
          uid: child.key,
          ...child.val()
        });
        return undefined;
      });

      const processedRequests = await Promise.all(tempRequests.map(async (item) => {
        const profileSnap = await database().ref(`/public_profiles/${item.uid}`).once('value');
        const profile = profileSnap.val() || {};
        
        // Calculate mutual friends for request items too
        const myFriendsSnap = await database().ref(`/users/${currentUser.uid}/friends`).once('value');
        const myFriends = myFriendsSnap.val() ? Object.keys(myFriendsSnap.val()) : [];
        
        const senderFriendsSnap = await database().ref(`/users/${item.uid}/friends`).once('value');
        const senderFriends = senderFriendsSnap.val() ? Object.keys(senderFriendsSnap.val()) : [];
        
        const mutuals = myFriends.filter(fId => senderFriends.includes(fId));
        const mutualPhotos = await Promise.all(mutuals.slice(0, 2).map(async (mfId) => {
           const mfProfileSnap = await database().ref(`/public_profiles/${mfId}`).once('value');
           return mfProfileSnap.val()?.photoURL || '';
        }));

        return {
          ...item,
          senderName: profile.displayName || item.senderName || 'User',
          senderPhoto: profile.photoURL || item.senderPhoto || '',
          mutualCount: mutuals.length,
          mutualPhotos: mutualPhotos.filter(p => p !== '')
        };
      }));
      callback(processedRequests.reverse()); // Latest requests first
    });

    return () => ref.off('value', listener);
  }
}

export const socialService = new SocialService();
