import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';
import database from '@react-native-firebase/database';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { FeedPost as FeedPostModel, Comment, User } from '../models/FeedModels';
import { PostHeader } from '../components/PostHeader';
import { PostStats } from '../components/PostStats';
import { PostActions } from '../components/PostActions';
import { CommentInput } from '../components/CommentInput';
import { SharedPostEmbed } from '../components/SharedPostEmbed';
import { feedService } from '../../../shared/services/FeedService';
import { authService } from '../../../shared/services/AuthService';
import { Avatar } from '../../../shared/components/Avatar';
import { Images } from '../../../assets/images';

interface PostDetailScreenProps {
  route: {
    params: {
      post?: FeedPostModel;
      postId?: string;
    };
  };
  navigation: any;
}

const CommentItem: React.FC<{ comment: Comment; isReply?: boolean }> = ({ comment, isReply }) => (
  <View style={[styles.commentContainer, isReply && styles.replyContainer]}>
    <View style={styles.commentHeader}>
      <Avatar uri={comment.userAvatar} size={isReply ? 32 : 40} />
      <View style={styles.commentContent}>
        <View style={styles.bubble}>
          <Text style={styles.commentUserName}>{comment.userName}</Text>
          <Text style={styles.commentText}>{comment.text}</Text>
        </View>
        <View style={styles.commentActions}>
          <Text style={styles.actionText}>{comment.timestamp}</Text>
          <TouchableOpacity><Text style={styles.actionButton}>Like</Text></TouchableOpacity>
          <TouchableOpacity><Text style={styles.actionButton}>Reply</Text></TouchableOpacity>
          {comment.likes > 0 && (
            <View style={styles.likesCount}>
              <Text style={styles.likesText}>{comment.likes}</Text>
              <View style={styles.miniReaction}>
                <Image source={Images.reacts.like} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
    {comment.replies && comment.replies.map(reply => (
      <View key={reply.id} style={styles.threadedReply}>
        <View style={styles.threadLine} />
        <CommentItem comment={reply} isReply />
      </View>
    ))}
  </View>
);

export const PostDetailScreen: React.FC<PostDetailScreenProps> = ({ route, navigation }) => {
  const { post: initialPost, postId } = route.params;
  const [post, setPost] = useState<FeedPostModel | undefined>(initialPost);
  const [loading, setLoading] = useState(!initialPost && !!postId);
  const [liveComments, setLiveComments] = useState<Comment[]>([]);
  const firebaseUser = authService.getCurrentUser();
  
  const currentUser: User | undefined = firebaseUser ? {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || 'User',
    avatar: firebaseUser.photoURL
  } : undefined;

  useEffect(() => {
    const fetchPost = async () => {
      // Fetch if we don't have the post, or if it's a partial post (missing reactions)
      if (postId && (!post || !post.reactions)) {
        if (!post) setLoading(true);
        const fetchedPost = await feedService.getPostById(postId);
        if (fetchedPost) {
          setPost(fetchedPost);
        } else {
          Alert.alert('Error', 'Post not found');
          navigation.goBack();
        }
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  useEffect(() => {
    if (!post?.id) return;

    const postRef = database().ref(`/posts/${post.id}`);
    const onPostValue = postRef.on('value', async (snapshot) => {
      const postData = snapshot.val();
      if (!postData) return;

      // Format reactions and summary
      const reactionsObj = postData.reactions || {};
      const reactionCounts: Record<string, number> = {};
      Object.values(reactionsObj).forEach((type) => {
        const rType = type as string;
        reactionCounts[rType] = (reactionCounts[rType] || 0) + 1;
      });

      const currentUserReaction = firebaseUser ? (reactionsObj[firebaseUser.uid] as any) : null;
      const formattedReactions = Object.entries(reactionCounts).map(([type, count]) => ({
        type: type as any,
        count
      }));

      const totalReactions = Object.keys(reactionsObj).length;
      let reactionSummary = '';
      if (totalReactions > 0) {
        reactionSummary = totalReactions === 1 ? '1 reaction' : `${totalReactions} reactions`;
      }

      // Fetch comment count and shares count
      const commentsSnap = await database().ref(`/post_comments/${post.id}`).once('value');
      const commentsCount = commentsSnap.numChildren();
      const sharesQuery = database().ref('/posts').orderByChild('sharedPostId').equalTo(post.id);
      const sharesSnap = await sharesQuery.once('value');
      const sharesCount = sharesSnap.numChildren();

      // Fetch profile data if it's missing (only happens in very first render from partial)
      let userName = post.userName;
      let userAvatar = post.userAvatar;
      if (!userName || userName === 'User') {
          const profileSnap = await database().ref(`/public_profiles/${postData.userId}`).once('value');
          const profile = profileSnap.val() || { displayName: 'User', photoURL: '' };
          userName = profile.displayName;
          userAvatar = profile.photoURL || null;
      }

      setPost(prev => prev ? ({
        ...prev,
        ...postData,
        userName,
        userAvatar,
        reactions: formattedReactions,
        currentUserReaction,
        reactionSummary,
        commentsCount,
        sharesCount,
      }) : undefined);
    });

    return () => postRef.off('value', onPostValue);
  }, [post?.id, firebaseUser?.uid]);

  useEffect(() => {
    if (post?.id) {
      const unsubscribe = feedService.subscribeToComments(post.id, (cms) => {
        setLiveComments(cms);
      });
      return () => unsubscribe();
    }
  }, [post?.id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.facebook} />
        </View>
      </SafeAreaView>
    );
  }

  if (!post) return null;

  const renderHeader = () => (
    <View style={styles.postBody}>
      <PostHeader 
        userName={post.userName}
        userAvatar={post.userAvatar}
        timestamp={post.timestamp}
        location={post.location}
        taggedUsers={post.taggedUsers}
      />
      <View style={styles.textSection}>
        <Text style={styles.postText}>{post.content}</Text>
        {post.sharedPost && (
            <SharedPostEmbed 
                post={post.sharedPost} 
                onPress={() => navigation.push('PostDetail', { post: post.sharedPost })}
            />
        )}
      </View>
      {post.media && (
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => navigation.navigate('MediaViewer', { post })}
        >
          {post.media.type === 'video' ? (
            <Video
              source={{ uri: post.media.url }}
              style={styles.postMedia}
              resizeMode="cover"
              repeat={true}
              muted={true}
              paused={false}
              pointerEvents="none"
            />
          ) : (
            <Image source={{ uri: post.media.url }} style={styles.postMedia} resizeMode="cover" />
          )
        }
        </TouchableOpacity>
      )}
      <View style={styles.statsDivider}>
        <PostStats 
          reactionSummary={post.reactionSummary} 
          commentsCount={post.commentsCount} 
          sharesCount={post.sharesCount}
          reactions={post.reactions}
        />
      </View>
      <PostActions postId={post.id} initialReaction={post.currentUserReaction} post={post} />
      <View style={styles.relevantBar}>
        <Text style={styles.relevantText}>Most relevant</Text>
        <Icon name="chevron-down" size={scale(16)} color={Colors.black} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="close" size={scale(28)} color={Colors.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{post.userName}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Icon name="search" size={scale(22)} color={Colors.black} />
          </TouchableOpacity>
          <Avatar uri={currentUser?.avatar} size={32} />
        </View>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <FlatList
          data={liveComments.length > 0 ? liveComments : post.latestComments}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          renderItem={({ item }) => <CommentItem comment={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
        <CommentInput 
          currentUser={currentUser || {} as User} 
          postId={post.id}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: scale(17),
    fontWeight: '700',
    color: Colors.black,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: scale(15),
  },
  headerAvatar: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
  },
  postBody: {
    backgroundColor: Colors.white,
  },
  textSection: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(12),
  },
  postText: {
    fontSize: scale(16),
    lineHeight: scale(22),
    color: Colors.black,
  },
  postMedia: {
    width: '100%',
    height: scale(350),
  },
  statsDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  relevantBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(15),
    backgroundColor: '#F7F8FA',
  },
  relevantText: {
    fontSize: scale(14),
    fontWeight: '700',
    marginRight: scale(4),
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  commentContainer: {
    paddingHorizontal: scale(15),
    marginTop: verticalScale(12),
  },
  commentHeader: {
    flexDirection: 'row',
  },
  commentAvatar: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
  },
  commentContent: {
    marginLeft: scale(8),
    flex: 1,
  },
  bubble: {
    backgroundColor: '#F0F2F5',
    borderRadius: scale(18),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    alignSelf: 'flex-start',
  },
  commentUserName: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.black,
  },
  commentText: {
    fontSize: scale(14),
    color: Colors.black,
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
  },
  actionText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginRight: scale(15),
  },
  actionButton: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: scale(15),
  },
  likesCount: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 0,
    backgroundColor: Colors.white,
    paddingHorizontal: scale(4),
    borderRadius: scale(10),
  },
  likesText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginRight: scale(4),
  },
  miniReaction: {
    width: scale(14),
    height: scale(14),
    justifyContent: 'center',
    alignItems: 'center',
  },
  replyContainer: {
    marginLeft: 0,
  },
  threadedReply: {
    marginLeft: scale(36),
    marginTop: verticalScale(10),
  },
  threadLine: {
    position: 'absolute',
    left: scale(-18),
    top: scale(-30),
    bottom: scale(18),
    width: 2,
    backgroundColor: '#E4E6EB',
  },
  replyAvatar: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
  },
});
