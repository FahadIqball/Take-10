import database from '@react-native-firebase/database';

export interface Message {
    id?: string;
    text: string;
    senderId?: string; // Standardize on senderId
    sender?: 'user' | 'admin';
    timestamp: number | object;
    type?: 'text' | 'image' | 'video' | 'file' | 'voice' | 'post';
    imageUrl?: string;
    sharedPostId?: string;
    sharedPostData?: any;
}

export interface ChatMetadata {
    userName: string;
    lastMessage: string;
    timestamp: number | object;
    unreadByAdmin: boolean;
    unreadByUser: boolean;
}

class ChatService {
    /**
     * Tracks that a user is currently looking at a specific chat (Global Sync)
     */
    async trackActiveChat(userId: string, chatId: string) {
        try {
            const presenceRef = database().ref(`/users/${userId}/presence`);
            await presenceRef.update({
                activeChatId: chatId,
                lastSeen: database.ServerValue.TIMESTAMP
            });
            // Auto-clear when user goes offline
            presenceRef.child('activeChatId').onDisconnect().remove();
            console.log(`Global presence updated: User ${userId} is in ${chatId}`);
        } catch (error) {
            console.error('Error tracking active chat:', error);
        }
    }

    /**
     * Stops tracking active chat when user leaves screen
     */
    async untrackActiveChat(userId: string) {
        try {
            await database().ref(`/users/${userId}/presence/activeChatId`).remove();
        } catch (error) {
            console.error('Error untracking active chat:', error);
        }
    }

    private async triggerNotification(targetUserId: string, title: string, body: string, data: any) {
        // Check if TARGET user is currently active in THIS chat
        const currentChatId = data.type === 'direct' 
            ? this.getChatId(data.senderId, targetUserId) 
            : targetUserId; // Support chat uses userId as chatId
            
        try {
            const snapshot = await database().ref(`/users/${targetUserId}/presence/activeChatId`).once('value');
            const remoteActiveChatId = snapshot.val();
            console.log(`[Notification Logic] Target: ${targetUserId}, Local ChatId: ${currentChatId}, Remote ActiveChatId: ${remoteActiveChatId}`);
            if (remoteActiveChatId === currentChatId) {
                console.log(`Skipping notification: Target user ${targetUserId} is actively viewing chat ${currentChatId}`);
                return;
            }
        } catch (error) {
            console.error('Error checking user presence:', error);
        }

        const VERCEL_URL = 'https://takesio-notifications.vercel.app/api/notify';
        try {
            console.log(`Triggering notification for ${targetUserId} via ${VERCEL_URL}`);
            
            const response = await fetch(VERCEL_URL, {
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
            const result = await response.text();
            console.log('Notification trigger response status:', response.status);
            console.log('Notification trigger result:', result);
        } catch (error) {
            console.error('Error triggering notification via Vercel:', error);
        }
    }

    /**
     * Sends a message in a specific chat
     */
    async sendMessage(userId: string, text: string, sender: 'user' | 'admin', userName?: string) {
        const chatRef = database().ref(`/chats/${userId}`);
        const newMessageRef = chatRef.child('messages').push();

        const message: Message = {
            text,
            sender,
            timestamp: database.ServerValue.TIMESTAMP,
        };

        const updates: any = {};
        updates[`/messages/${newMessageRef.key}`] = message;

        // Update metadata
        const metadata: ChatMetadata = {
            userName: userName || 'Unknown User',
            lastMessage: text,
            timestamp: database.ServerValue.TIMESTAMP,
            unreadByAdmin: sender === 'user',
            unreadByUser: sender === 'admin',
        };
        updates['/metadata'] = metadata;

        await chatRef.update(updates);

        // Send Support Notification via Vercel
        if (sender === 'admin') {
            await this.triggerNotification(
                userId,
                'Support Team',
                text,
                { type: 'support', senderId: 'admin' }
            );
        }
    }

    /**
     * Subscribes to messages for a specific user chat
     */
    subscribeToMessages(userId: string, callback: (messages: Message[]) => void) {
        const messagesRef = database().ref(`/chats/${userId}/messages`).orderByChild('timestamp');

        const listener = messagesRef.on('value', snapshot => {
            const messages: Message[] = [];
            snapshot.forEach(child => {
                messages.push({
                    id: child.key as string,
                    ...child.val()
                });
                return undefined;
            });
            callback(messages);
        });

        return () => messagesRef.off('value', listener);
    }

    /**
     * For Admin: Subscribes to all active chats
     */
    subscribeToAllChats(callback: (chats: any[]) => void) {
        const chatsRef = database().ref('/chats');

        const listener = chatsRef.on('value', snapshot => {
            const chats: any[] = [];
            snapshot.forEach(child => {
                chats.push({
                    userId: child.key as string,
                    metadata: child.val().metadata
                });
                return undefined;
            });
            // Sort by latest message
            chats.sort((a, b) => (b.metadata?.timestamp || 0) - (a.metadata?.timestamp || 0));
            callback(chats);
        });

        return () => chatsRef.off('value', listener);
    }

    /**
     * Mark a chat as read
     */
    async markAsRead(userId: string, byWho: 'admin' | 'user') {
        const field = byWho === 'admin' ? 'unreadByAdmin' : 'unreadByUser';
        await database().ref(`/chats/${userId}/metadata/${field}`).set(false);
    }

    /**
     * Deletes a message
     */
    async deleteMessage(userId: string, messageId: string) {
        await database().ref(`/chats/${userId}/messages/${messageId}`).remove();

        // Optionally update metadata if the last message was deleted
        // This is a bit more complex as we'd need to find the new last message
        const lastMsgSnapshot = await database()
            .ref(`/chats/${userId}/messages`)
            .orderByChild('timestamp')
            .limitToLast(1)
            .once('value');

        if (lastMsgSnapshot.exists()) {
            const lastMsgKey = Object.keys(lastMsgSnapshot.val())[0];
            const lastMsg = lastMsgSnapshot.val()[lastMsgKey];
            await database().ref(`/chats/${userId}/metadata`).update({
                lastMessage: lastMsg.text,
                timestamp: lastMsg.timestamp,
            });
        } else {
            await database().ref(`/chats/${userId}/metadata`).update({
                lastMessage: 'Messages deleted',
                timestamp: database.ServerValue.TIMESTAMP,
            });
        }
    }

    /**
     * Edits a message
     */
    async editMessage(userId: string, messageId: string, newText: string) {
        await database().ref(`/chats/${userId}/messages/${messageId}`).update({
            text: newText,
            edited: true,
            editedAt: database.ServerValue.TIMESTAMP,
        });

        // Check if this was the last message to update metadata
        const lastMsgSnapshot = await database()
            .ref(`/chats/${userId}/messages`)
            .orderByChild('timestamp')
            .limitToLast(1)
            .once('value');

        if (lastMsgSnapshot.exists()) {
            const lastMsgKey = Object.keys(lastMsgSnapshot.val())[0];
            if (lastMsgKey === messageId) {
                await database().ref(`/chats/${userId}/metadata/lastMessage`).set(newText);
            }
        }
    }

    /**
     * Subscribes to support metadata for a user
     */
    subscribeToSupportMetadata(userId: string, callback: (metadata: any) => void) {
        const metadataRef = database().ref(`/chats/${userId}/metadata`);
        const listener = metadataRef.on('value', snapshot => {
            callback(snapshot.val());
        });
        return () => metadataRef.off('value', listener);
    }

    /**
     * P2P MESSAGING METHODS
     */

    getChatId(uid1: string, uid2: string) {
        return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
    }

    async sendDirectMessage(
        senderId: string,
        receiverId: string,
        text: string,
        senderName: string,
        receiverName: string,
        mediaUrl?: string,
        type: 'text' | 'image' | 'video' | 'file' | 'voice' = 'text'
    ) {
        const chatId = this.getChatId(senderId, receiverId);
        
        // Check if chat already exists
        const chatSnap = await database().ref(`/direct_messages/${chatId}/messages`).limitToFirst(1).once('value');
        if (!chatSnap.exists()) {
            // New chat - check privacy settings
            const { socialService } = require('./SocialService');
            const settings = await socialService.getPrivacySettings(receiverId);
            if (settings.directMsgPrivacy === 'friends') {
                const friendSnap = await database().ref(`/users/${receiverId}/friends/${senderId}`).once('value');
                if (!friendSnap.exists()) {
                    throw new Error('This user only allows messages from friends');
                }
            }
        }
        
        // Ensure we have the correct receiver name by fetching from public profiles
        let finalReceiverName = receiverName;
        if (!finalReceiverName || finalReceiverName === 'User') {
            const profileSnap = await database().ref(`/public_profiles/${receiverId}`).once('value');
            if (profileSnap.exists()) {
                finalReceiverName = profileSnap.val().displayName || 'User';
            }
        }

        const msgRef = database().ref(`/direct_messages/${chatId}/messages`).push();
        const timestamp = database.ServerValue.TIMESTAMP;

        const message: any = {
            id: msgRef.key,
            text: text || '',
            senderId,
            timestamp,
            type,
        };
        if (mediaUrl) message.imageUrl = mediaUrl;

        const lastMessagePreview = 
            type === 'image' ? '📷 Image' : 
            type === 'video' ? '🎥 Video' : 
            type === 'file' ? '📁 File' : 
            type === 'voice' ? '🎤 Voice Note' :
            text;

        const updates: any = {};
        updates[`/direct_messages/${chatId}/messages/${msgRef.key}`] = message;

        // Update metadata for both users to see in their lists
        const metaForSender = {
            otherUserId: receiverId,
            otherUserName: finalReceiverName,
            lastMessage: lastMessagePreview,
            timestamp,
            unreadCount: 0,
        };
        const metaForReceiver = {
            otherUserId: senderId,
            otherUserName: senderName,
            lastMessage: lastMessagePreview,
            timestamp,
            unreadCount: database.ServerValue.increment(1),
        };
        updates[`/user_chats/${senderId}/${receiverId}`] = metaForSender;
        updates[`/user_chats/${receiverId}/${senderId}`] = metaForReceiver;

        try {
            await database().ref().update(updates);
        } catch (error) {
            console.error('Permission error during user_chats update. Check security rules.', error);
            // Fallback: only update our own chat meta if the rules blocked the other person's update
            delete updates[`/user_chats/${receiverId}/${senderId}`];
            await database().ref().update(updates);
        }

        // Send Direct Message Notification via Vercel
        const notificationBody = 
            type === 'image' ? '📷 Sent you an image' : 
            type === 'video' ? '🎥 Sent you a video' : 
            type === 'file' ? '📁 Sent you a file' : 
            type === 'voice' ? '🎤 Sent you a voice note' :
            text;

        await this.triggerNotification(
            receiverId,
            senderName,
            notificationBody,
            { type: 'direct', senderId, senderName, text: lastMessagePreview }
        );
    }

    subscribeToDirectMessages(chatId: string, callback: (messages: any[]) => void) {
        const msgsRef = database().ref(`/direct_messages/${chatId}/messages`).orderByChild('timestamp');
        const listener = msgsRef.on('value', snapshot => {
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
        return () => msgsRef.off('value', listener);
    }

    subscribeToUserConversations(userId: string, callback: (conversations: any[]) => void) {
        const conversationsRef = database().ref(`/user_chats/${userId}`).orderByChild('timestamp');
        const listener = conversationsRef.on('value', async snapshot => {
            const rawConversations: any[] = [];
            snapshot.forEach(child => {
                rawConversations.push({
                    otherUserId: child.key,
                    ...child.val()
                });
                return undefined;
            });

            // Reversing now to get latest first
            const sorted = rawConversations.reverse();

            // Enrich with latest public profile info (for live avatar updates) & presence
            const enriched = await Promise.all(sorted.map(async (conv) => {
                const profileRef = database().ref(`/public_profiles/${conv.otherUserId}`);
                const presenceRef = database().ref(`/users/${conv.otherUserId}/presence/status`);
                
                const [profileSnap, presenceSnap] = await Promise.all([
                    profileRef.once('value'),
                    presenceRef.once('value')
                ]);

                const profile = profileSnap.val();
                const status = presenceSnap.val();

                if (profile) {
                    return {
                        ...conv,
                        otherUserName: profile.displayName || conv.otherUserName,
                        photoURL: profile.photoURL || conv.photoURL,
                        isOnline: status === 'online'
                    };
                }
                return { ...conv, isOnline: status === 'online' };
            }));

            callback(enriched);
        });
        return () => conversationsRef.off('value', listener);
    }

    async markDirectChatAsRead(userId: string, otherUserId: string) {
        await database().ref(`/user_chats/${userId}/${otherUserId}/unreadCount`).set(0);
    }

    async getAllUsers() {
        const snapshot = await database().ref('/public_profiles').once('value');
        const users: any[] = [];
        snapshot.forEach(child => {
            users.push({
                uid: child.key,
                ...child.val()
            });
            return undefined;
        });
        return users;
    }

    async deleteDirectMessage(chatId: string, messageId: string, senderId: string, receiverId: string) {
        await database().ref(`/direct_messages/${chatId}/messages/${messageId}`).remove();

        // Update metadata with the new last message
        const lastMsgSnapshot = await database()
            .ref(`/direct_messages/${chatId}/messages`)
            .orderByChild('timestamp')
            .limitToLast(1)
            .once('value');

        if (lastMsgSnapshot.exists()) {
            const lastMsgKey = Object.keys(lastMsgSnapshot.val())[0];
            const lastMsg = lastMsgSnapshot.val()[lastMsgKey];
            const updates: any = {};
            updates[`/user_chats/${senderId}/${receiverId}/lastMessage`] = lastMsg.text;
            updates[`/user_chats/${senderId}/${receiverId}/timestamp`] = lastMsg.timestamp;
            updates[`/user_chats/${receiverId}/${senderId}/lastMessage`] = lastMsg.text;
            updates[`/user_chats/${receiverId}/${senderId}/timestamp`] = lastMsg.timestamp;
            await database().ref().update(updates);
        } else {
            const updates: any = {};
            updates[`/user_chats/${senderId}/${receiverId}/lastMessage`] = 'Messages deleted';
            updates[`/user_chats/${receiverId}/${senderId}/lastMessage`] = 'Messages deleted';
            await database().ref().update(updates);
        }
    }

    async editDirectMessage(chatId: string, messageId: string, newText: string, senderId: string, receiverId: string) {
        await database().ref(`/direct_messages/${chatId}/messages/${messageId}`).update({
            text: newText,
            edited: true,
            editedAt: database.ServerValue.TIMESTAMP,
        });

        // Update metadata if it was the last message
        const lastMsgSnapshot = await database()
            .ref(`/direct_messages/${chatId}/messages`)
            .orderByChild('timestamp')
            .limitToLast(1)
            .once('value');

        if (lastMsgSnapshot.exists()) {
            const lastMsgKey = Object.keys(lastMsgSnapshot.val())[0];
            if (lastMsgKey === messageId) {
                const updates: any = {};
                updates[`/user_chats/${senderId}/${receiverId}/lastMessage`] = newText;
                updates[`/user_chats/${receiverId}/${senderId}/lastMessage`] = newText;
                await database().ref().update(updates);
            }
        }
    }

    async sharePostToDirectMessage(
        senderId: string,
        receiverId: string,
        post: any,
        senderName: string,
        receiverName: string
    ) {
        const chatId = this.getChatId(senderId, receiverId);
        const msgRef = database().ref(`/direct_messages/${chatId}/messages`).push();
        const timestamp = database.ServerValue.TIMESTAMP;

        const message: Message = {
            id: msgRef.key as string,
            text: post.content || '',
            senderId,
            timestamp,
            type: 'post',
            sharedPostId: post.id,
            sharedPostData: {
                id: post.id,
                userName: post.userName,
                userAvatar: post.userAvatar,
                content: post.content,
                media: post.media,
                timestamp: post.timestamp,
                reactions: post.reactions || [],
                reactionSummary: post.reactionSummary || '',
                commentsCount: post.commentsCount || 0,
            }
        };

        const updates: any = {};
        updates[`/direct_messages/${chatId}/messages/${msgRef.key}`] = message;

        const lastMessagePreview = `📢 Shared a post`;

        const metaForSender = {
            otherUserId: receiverId,
            otherUserName: receiverName,
            lastMessage: lastMessagePreview,
            timestamp,
            unreadCount: 0,
        };
        const metaForReceiver = {
            otherUserId: senderId,
            otherUserName: senderName,
            lastMessage: lastMessagePreview,
            timestamp,
            unreadCount: database.ServerValue.increment(1),
        };
        updates[`/user_chats/${senderId}/${receiverId}`] = metaForSender;
        updates[`/user_chats/${receiverId}/${senderId}`] = metaForReceiver;

        await database().ref().update(updates);
        
        await this.triggerNotification(
            receiverId,
            senderName,
            'Shared a post with you',
            { type: 'direct', senderId, senderName, text: lastMessagePreview }
        );
    }
}

export const chatService = new ChatService();
