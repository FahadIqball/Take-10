import database from '@react-native-firebase/database';
import auth from '@react-native-firebase/auth';
import { FeedPost, Comment, ReactionType } from '../../features/feed/models/FeedModels';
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
              profiles[uid] = profileSnap.val() || { displayName: 'User', photoURL: '' };
            } catch (e) {
              profiles[uid] = { displayName: 'User', photoURL: '' };
            }
          }),
          ...postList.map(async (post) => {
            try {
              // Fetch comment count and top 2 comments
              const commentsRef = database().ref(`/post_comments/${post.id}`);
              const [countSnap, latestSnap] = await Promise.all([
                commentsRef.once('value'),
                commentsRef.limitToLast(2).once('value')
              ]);
              
              post.commentsCount = countSnap.numChildren();
              
              const latestComments: any[] = [];
              latestSnap.forEach((cSnap) => {
                latestComments.push({ ...cSnap.val(), id: cSnap.key });
                return undefined;
              });
              post.latestCommentsRaw = latestComments.reverse();
            } catch (e) {
              post.commentsCount = 0;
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
              userAvatar: cProfile.photoURL || 'https://via.placeholder.com/150',
              timestamp: c.timestamp ? new Date(c.timestamp).toISOString() : new Date().toISOString(),
              likes: 0,
            };
          }));

          return {
            ...post,
            userName: userProfile.displayName,
            userAvatar: userProfile.photoURL || 'https://via.placeholder.com/150',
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

  /**
   * React (or toggle reaction) to a post
   */
  async reactToPost(postId: string, reactionType: ReactionType) {
    const user = auth().currentUser;
    if (!user) return;

    const reactionRef = database().ref(`/posts/${postId}/reactions/${user.uid}`);
    const snapshot = await reactionRef.once('value');
    
    if (snapshot.exists() && snapshot.val() === reactionType) {
      // Toggle off if same reaction
      await reactionRef.remove();
    } else {
      await reactionRef.set(reactionType);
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
            userAvatar: userProfile.photoURL || 'https://via.placeholder.com/150',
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
}

export const feedService = new FeedService();
