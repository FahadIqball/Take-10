import database from '@react-native-firebase/database';
import auth from '@react-native-firebase/auth';
import { FeedPost, Comment, ReactionType } from '../../features/feed/models/FeedModels';
import { notificationService } from './NotificationService';
import { mediaService } from './MediaService';

class FeedService {
  /**
   * Create a new post with optional media
   */
  async createPost(content: string, mediaFile?: { uri: string, type: string, fileName: string, resourceType: 'image' | 'video' }, privacy: 'public' | 'friends' | 'private' = 'public') {
    const user = auth().currentUser;
    if (!user) throw new Error('User must be logged in to post');

    let mediaData = null;

    if (mediaFile) {
      const url = await mediaService.uploadFile(
        mediaFile.uri,
        mediaFile.fileName,
        mediaFile.type,
        mediaFile.resourceType
      );
      mediaData = {
        type: mediaFile.resourceType === 'video' ? 'video' : 'image',
        url
      };
    }

    const postRef = database().ref('/posts').push();
    const postData = {
      id: postRef.key,
      userId: user.uid,
      timestamp: database.ServerValue.TIMESTAMP,
      content,
      privacy,
      media: mediaData,
    };

    await postRef.set(postData);
    return postData;
  }

  /**
   * Subscribe to the live feed
   */
  subscribeToFeed(callback: (posts: FeedPost[]) => void) {
    const user = auth().currentUser;
    // Order by timestamp so we get them in chronological order
    const postsRef = database().ref('/posts').orderByChild('timestamp');

    const onValueChange = postsRef.on('value', async (snapshot) => {
      try {
        const postList: any[] = [];
        // Firebase snapshot.forEach maintains the order of the query
        snapshot.forEach((childSnapshot) => {
          postList.push({
            ...childSnapshot.val(),
            id: childSnapshot.key
          });
          return undefined;
        });

        // Most recent first
        postList.reverse();

        if (postList.length === 0) {
          callback([]);
          return;
        }

        // Fetch user profiles and metadata (comments) for all posts
        const profileIds = Array.from(new Set(postList.map(p => p.userId)));
        const profiles: Record<string, any> = {};

        // Fetch profiles, comment counts, and latest comments in parallel
        await Promise.all([
          ...profileIds.map(async (uid) => {
            try {
              const profileSnap = await database().ref(`/public_profiles/${uid}`).once('value');
              profiles[uid] = profileSnap.val() || { displayName: 'User', photoURL: null };
            } catch (e) {
              profiles[uid] = { displayName: 'User', photoURL: null };
            }
          }),
          ...postList.map(async (post) => {
            try {
              // If it's a shared post, fetch original data
              if (post.sharedPostId) {
                const sharedSnap = await database().ref(`/posts/${post.sharedPostId}`).once('value');
                if (sharedSnap.exists()) {
                  const sharedData = sharedSnap.val();
                  // For simplicity, we'll fetch its profile too
                  const sharedProfileSnap = await database().ref(`/public_profiles/${sharedData.userId}`).once('value');
                  const sProfile = sharedProfileSnap.val() || { displayName: 'User', photoURL: '' };
                  post.sharedPost = {
                    ...sharedData,
                    userName: sProfile.displayName,
                    userAvatar: sProfile.photoURL || null,
                    timestamp: sharedData.timestamp ? new Date(sharedData.timestamp).toISOString() : new Date().toISOString(),
                    reactions: [], // We don't necessarily need nested reactions for simple embed
                    commentsCount: 0,
                  };
                }
              }

              // Fetch comment count, share count and top 2 comments
              const commentsRef = database().ref(`/post_comments/${post.id}`);
              const sharesQuery = database().ref('/posts').orderByChild('sharedPostId').equalTo(post.id);
              const [countSnap, latestSnap, sharesSnap] = await Promise.all([
                commentsRef.once('value'),
                commentsRef.limitToLast(2).once('value'),
                sharesQuery.once('value')
              ]);
              
              post.commentsCount = countSnap.numChildren();
              post.sharesCount = sharesSnap.numChildren();
              
              const latestComments: any[] = [];
              latestSnap.forEach((cSnap) => {
                latestComments.push({ ...cSnap.val(), id: cSnap.key });
                return undefined;
              });
              post.latestCommentsRaw = latestComments.reverse();
            } catch (e) {
              post.commentsCount = 0;
              post.sharesCount = 0;
              post.latestCommentsRaw = [];
            }
          })
        ]);

        const formattedPosts: FeedPost[] = await Promise.all(postList.map(async (post) => {
          const userProfile = profiles[post.userId] || { displayName: 'User', photoURL: '' };
          
          // Format reactions
          const reactionsObj = post.reactions || {};
          const reactionCounts: Record<ReactionType, number> = {} as any;
          Object.values(reactionsObj).forEach((type) => {
            const rType = type as ReactionType;
            reactionCounts[rType] = (reactionCounts[rType] || 0) + 1;
          });

          const currentUserReaction = user ? (reactionsObj[user.uid] as ReactionType | undefined) : null;

          const formattedReactions = Object.entries(reactionCounts).map(([type, count]) => ({
            type: type as ReactionType,
            count
          }));

          // Basic reaction summary
          const totalReactions = Object.keys(reactionsObj).length;
          let reactionSummary = '';
          if (totalReactions > 0) {
            // Get unique reaction types for icons
            const types = Object.keys(reactionCounts);
            if (totalReactions === 1) {
              reactionSummary = userProfile.displayName;
            } else {
              reactionSummary = `${totalReactions} reactions`;
            }
          }

          // Format latest comments (fetch profiles for them too)
          const latestComments: Comment[] = await Promise.all((post.latestCommentsRaw || []).map(async (c: any) => {
            const cProfileSnap = await database().ref(`/public_profiles/${c.userId}`).once('value');
            const cProfile = cProfileSnap.val() || { displayName: 'User', photoURL: '' };
            return {
              ...c,
              userName: cProfile.displayName,
              userAvatar: cProfile.photoURL || null,
              timestamp: c.timestamp ? new Date(c.timestamp).toISOString() : new Date().toISOString(),
              likes: 0,
            };
          }));

          return {
            ...post,
            userName: userProfile.displayName,
            userAvatar: userProfile.photoURL || null,
            timestamp: post.timestamp ? new Date(post.timestamp).toISOString() : new Date().toISOString(),
            reactions: formattedReactions,
            reactionSummary,
            currentUserReaction,
            commentsCount: post.commentsCount,
            latestComments,
          };
        }));

        callback(formattedPosts);
      } catch (error) {
        console.error('Feed subscription error:', error);
        callback([]);
      }
    }, (error) => {
      console.error('Firebase on value error:', error);
      callback([]);
    });

    return () => postsRef.off('value', onValueChange);
  }

  private notificationCooldownMap: Record<string, number> = {};

  /**
   * React (or toggle reaction) to a post
   */
  async reactToPost(postId: string, reactionType: ReactionType | null) {
    const user = auth().currentUser;
    if (!user) return;

    const reactionRef = database().ref(`/posts/${postId}/reactions/${user.uid}`);
    
    if (reactionType === null) {
      // Explicit removal
      await reactionRef.remove();
      return;
    }

    const snapshot = await reactionRef.once('value');
    
    if (snapshot.exists() && snapshot.val() === reactionType) {
      // Toggle off if same reaction
      await reactionRef.remove();
    } else {
      await reactionRef.set(reactionType);
      
      // Notify post owner with a 2-minute cooldown per post
      const now = Date.now();
      const cooldownKey = `${user.uid}_${postId}`;
      const lastNotified = this.notificationCooldownMap[cooldownKey] || 0;
      const TWO_MINUTES = 2 * 60 * 1000;

      if (now - lastNotified > TWO_MINUTES) {
        const postSnap = await database().ref(`/posts/${postId}`).once('value');
        const postData = postSnap.val();
        
        if (postData && postData.userId !== user.uid) {
          this.notificationCooldownMap[cooldownKey] = now;
          await notificationService.sendNotification({
            receiverId: postData.userId,
            notif: {
              type: 'react',
              actorId: user.uid,
              actorName: user.displayName || 'Someone',
              actorAvatar: user.photoURL,
              targetId: postId,
              content: 'reacted to your post.',
            }
          });
        }
      }
    }
  }

  /**
   * Add a comment to a post
   */
  async addComment(postId: string, text: string) {
    const user = auth().currentUser;
    if (!user) throw new Error('User must be logged in to comment');

    const commentRef = database().ref(`/post_comments/${postId}`).push();
    await commentRef.set({
      id: commentRef.key,
      userId: user.uid,
      text,
      timestamp: database.ServerValue.TIMESTAMP,
    });

    // Notify post owner
    const postSnap = await database().ref(`/posts/${postId}`).once('value');
    const postData = postSnap.val();
    if (postData && postData.userId !== user.uid) {
      await notificationService.sendNotification({
        receiverId: postData.userId,
        notif: {
          type: 'comment',
          actorId: user.uid,
          actorName: user.displayName || 'Someone',
          actorAvatar: user.photoURL,
          targetId: postId,
          content: 'commented on your post.',
        }
      });
    }
  }

  /**
   * Share an existing post to your feed
   */
  async sharePost(originalPostId: string, content: string, privacy: 'public' | 'friends' | 'private' = 'public') {
    const user = auth().currentUser;
    if (!user) throw new Error('User must be logged in to share');

    const postRef = database().ref('/posts').push();
    const postData = {
      id: postRef.key,
      userId: user.uid,
      timestamp: database.ServerValue.TIMESTAMP,
      content,
      privacy,
      sharedPostId: originalPostId,
    };

    await postRef.set(postData);

    // Notify original post owner
    const originalPostSnap = await database().ref(`/posts/${originalPostId}`).once('value');
    const originalPostData = originalPostSnap.val();
    if (originalPostData && originalPostData.userId !== user.uid) {
      await notificationService.sendNotification({
        receiverId: originalPostData.userId,
        notif: {
          type: 'share',
          actorId: user.uid,
          actorName: user.displayName || 'Someone',
          actorAvatar: user.photoURL,
          targetId: postRef.key as string,
          content: 'shared your post.',
        }
      });
    }

    return postData;
  }

  async getPostById(postId: string): Promise<FeedPost | null> {
    const postSnap = await database().ref(`/posts/${postId}`).once('value');
    if (!postSnap.exists()) return null;
    const postData = postSnap.val();
    const post = { ...postData, id: postSnap.key };
    
    // Fetch user profile
    const profileSnap = await database().ref(`/public_profiles/${post.userId}`).once('value');
    const userProfile = profileSnap.val() || { displayName: 'User', photoURL: '' };
    
    // Fetch comments and shares count
    const commentsRef = database().ref(`/post_comments/${postId}`);
    const sharesQuery = database().ref('/posts').orderByChild('sharedPostId').equalTo(postId);
    const [countSnap, sharesSnap] = await Promise.all([
      commentsRef.once('value'),
      sharesQuery.once('value')
    ]);
    
    return {
      ...post,
      userName: userProfile.displayName,
      userAvatar: userProfile.photoURL || null,
      timestamp: post.timestamp ? new Date(post.timestamp).toISOString() : new Date().toISOString(),
      reactions: [],
      reactionSummary: '',
      commentsCount: countSnap.numChildren(),
      sharesCount: sharesSnap.numChildren(),
      latestComments: [],
    };
  }

  /**
   * Subscribe to comments for a specific post
   */
  subscribeToComments(postId: string, callback: (comments: Comment[]) => void) {
    const commentsRef = database().ref(`/post_comments/${postId}`);

    const onValueChange = commentsRef.on('value', async (snapshot) => {
      try {
        const commentsObj = snapshot.val() || {};
        const commentList = Object.values(commentsObj) as any[];

        if (commentList.length === 0) {
          callback([]);
          return;
        }

        const profileIds = Array.from(new Set(commentList.map(c => c.userId)));
        const profiles: Record<string, any> = {};

        await Promise.all(profileIds.map(async (uid) => {
          try {
            const profileSnap = await database().ref(`/public_profiles/${uid}`).once('value');
            profiles[uid] = profileSnap.val() || { displayName: 'User', photoURL: '' };
          } catch (e) {
            console.error(`Error fetching profile for ${uid}:`, e);
            profiles[uid] = { displayName: 'User', photoURL: '' };
          }
        }));

        const formattedComments: Comment[] = commentList.map(comment => {
          const userProfile = profiles[comment.userId] || { displayName: 'User', photoURL: '' };
          return {
            ...comment,
            userName: userProfile.displayName,
            userAvatar: userProfile.photoURL || null,
            timestamp: comment.timestamp ? new Date(comment.timestamp).toISOString() : new Date().toISOString(),
            likes: 0,
          };
        });

        callback(formattedComments);
      } catch (error) {
        console.error('Comment subscription error:', error);
        callback([]);
      }
    }, (error) => {
      console.error('Firebase comment subscribe error:', error);
      callback([]);
    });

    return () => commentsRef.off('value', onValueChange);
  }
  /**
   * Subscribe to posts from a specific user
   */
  subscribeToUserPosts(userId: string, callback: (posts: FeedPost[]) => void) {
    const user = auth().currentUser;
    const postsRef = database().ref('/posts').orderByChild('userId').equalTo(userId);

    const onValueChange = postsRef.on('value', async (snapshot) => {
      try {
        const postList: any[] = [];
        snapshot.forEach((childSnapshot) => {
          postList.push({ ...childSnapshot.val(), id: childSnapshot.key });
          return undefined;
        });

        // Most recent first
        postList.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

        if (postList.length === 0) {
          callback([]);
          return;
        }

        const profiles: Record<string, any> = {};
        // Fetch posts profiles and metadata in parallel
        await Promise.all(postList.map(async (post) => {
          try {
            // Fetch profile if not already cached
            if (!profiles[post.userId]) {
              const profileSnap = await database().ref(`/public_profiles/${post.userId}`).once('value');
              profiles[post.userId] = profileSnap.val() || { displayName: 'User', photoURL: null };
            }

            // If it's a shared post, fetch original data
            if (post.sharedPostId) {
               const sharedSnap = await database().ref(`/posts/${post.sharedPostId}`).once('value');
               if (sharedSnap.exists()) {
                 const sharedData = sharedSnap.val();
                 const sharedProfileSnap = await database().ref(`/public_profiles/${sharedData.userId}`).once('value');
                 const sProfile = sharedProfileSnap.val() || { displayName: 'User', photoURL: '' };
                 post.sharedPost = {
                   ...sharedData,
                   userName: sProfile.displayName,
                   userAvatar: sProfile.photoURL || null,
                   timestamp: sharedData.timestamp ? new Date(sharedData.timestamp).toISOString() : new Date().toISOString(),
                   reactions: [],
                   commentsCount: 0,
                 };
               }
            }

            // Fetch metadata
            const commentsRef = database().ref(`/post_comments/${post.id}`);
            const sharesQuery = database().ref('/posts').orderByChild('sharedPostId').equalTo(post.id);
            const [countSnap, latestSnap, sharesSnap] = await Promise.all([
              commentsRef.once('value'),
              commentsRef.limitToLast(2).once('value'),
              sharesQuery.once('value')
            ]);

            post.commentsCount = countSnap.numChildren();
            post.sharesCount = sharesSnap.numChildren();

            const latestComments: any[] = [];
            latestSnap.forEach((cSnap) => {
              latestComments.push({ ...cSnap.val(), id: cSnap.key });
              return undefined;
            });
            post.latestCommentsRaw = latestComments.reverse();
          } catch (e) {
            console.error(`Error fetching meta for post ${post.id}`, e);
          }
        }));

        const formattedPosts: FeedPost[] = await Promise.all(postList.map(async (post) => {
          const userProfile = profiles[post.userId] || { displayName: 'User', photoURL: '' };
          
          const reactionsObj = post.reactions || {};
          const reactionCounts: Record<ReactionType, number> = {} as any;
          Object.values(reactionsObj).forEach((type) => {
            const rType = type as ReactionType;
            reactionCounts[rType] = (reactionCounts[rType] || 0) + 1;
          });

          const currentUserReaction = user ? (reactionsObj[user.uid] as ReactionType | undefined) : null;
          const formattedReactions = Object.entries(reactionCounts).map(([type, count]) => ({
            type: type as ReactionType,
            count
          }));

          const totalReactions = Object.keys(reactionsObj).length;
          let reactionSummary = totalReactions > 0 ? (totalReactions === 1 ? userProfile.displayName : `${totalReactions} reactions`) : '';

          const latestComments: Comment[] = await Promise.all((post.latestCommentsRaw || []).map(async (c: any) => {
            const cProfileSnap = await database().ref(`/public_profiles/${c.userId}`).once('value');
            const cProfile = cProfileSnap.val() || { displayName: 'User', photoURL: '' };
            return {
              ...c,
              userName: cProfile.displayName,
              userAvatar: cProfile.photoURL || null,
              timestamp: c.timestamp ? new Date(c.timestamp).toISOString() : new Date().toISOString(),
              likes: 0,
            };
          }));

          return {
            ...post,
            userName: userProfile.displayName,
            userAvatar: userProfile.photoURL || null,
            timestamp: post.timestamp ? new Date(post.timestamp).toISOString() : new Date().toISOString(),
            reactions: formattedReactions,
            reactionSummary,
            currentUserReaction,
            commentsCount: post.commentsCount,
            latestComments,
          };
        }));

        callback(formattedPosts);
      } catch (error) {
        console.error('User posts subscription error:', error);
        callback([]);
      }
    });

    return () => postsRef.off('value', onValueChange);
  }
}

export const feedService = new FeedService();
