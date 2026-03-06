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
  Alert,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';
import database from '@react-native-firebase/database';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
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
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Typography } from '../../../shared/components/Typography';

interface PostDetailScreenProps {
  route: {
    params: {
      post?: FeedPostModel;
      postId?: string;
    };
  };
  navigation: any;
}

const CommentItem: React.FC<{ comment: Comment; isReply?: boolean; colors: any }> = ({ comment, isReply, colors }) => (
  <View style={[styles.commentContainer, isReply && styles.replyContainer]}>
    <View style={styles.commentHeader}>
      <Avatar uri={comment.userAvatar} size={isReply ? 32 : 40} />
      <View style={styles.commentContent}>
        <View style={[styles.bubble, { backgroundColor: colors.divider }]}>
          <Text style={[styles.commentUserName, { color: colors.textTitle }]}>{comment.userName}</Text>
          <Text style={[styles.commentText, { color: colors.textTitle }]}>{comment.text}</Text>
        </View>
        <View style={styles.commentActions}>
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>{comment.timestamp}</Text>
          <TouchableOpacity><Text style={[styles.actionButton, { color: colors.textSecondary }]}>Like</Text></TouchableOpacity>
          <TouchableOpacity><Text style={[styles.actionButton, { color: colors.textSecondary }]}>Reply</Text></TouchableOpacity>
          {comment.likes > 0 && (
            <View style={[styles.likesCount, { backgroundColor: colors.surface }]}>
              <Text style={[styles.likesText, { color: colors.textSecondary }]}>{comment.likes}</Text>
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
        <View style={[styles.threadLine, { backgroundColor: colors.divider }]} />
        <CommentItem comment={reply} isReply colors={colors} />
      </View>
    ))}
  </View>
);

export const PostDetailScreen: React.FC<PostDetailScreenProps> = ({ route, navigation }) => {
  const { colors, isDark } = useTheme();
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

      const commentsSnap = await database().ref(`/post_comments/${post.id}`).once('value');
      const commentsCount = commentsSnap.numChildren();
      const sharesQuery = database().ref('/posts').orderByChild('sharedPostId').equalTo(post.id);
      const sharesSnap = await sharesQuery.once('value');
      const sharesCount = sharesSnap.numChildren();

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
      <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!post) return null;

  const renderHeader = () => (
    <View style={[styles.postBody, { backgroundColor: colors.surface }]}>
      <PostHeader 
        userName={post.userName}
        userAvatar={post.userAvatar}
        timestamp={post.timestamp}
        location={post.location}
        taggedUsers={post.taggedUsers}
      />
      <View style={styles.textSection}>
        <Typography variant="body1" color={colors.textTitle}>{post.content}</Typography>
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
      <View style={[styles.statsDivider, { borderBottomColor: colors.divider }]}>
        <PostStats 
          reactionSummary={post.reactionSummary} 
          commentsCount={post.commentsCount} 
          sharesCount={post.sharesCount}
          reactions={post.reactions}
        />
      </View>
      <PostActions postId={post.id} initialReaction={post.currentUserReaction} post={post} />
      <View style={[styles.relevantBar, { backgroundColor: isDark ? colors.background : '#F7F8FA' }]}>
        <Text style={[styles.relevantText, { color: colors.textTitle }]}>Most relevant</Text>
        <Icon name="chevron-down" size={scale(16)} color={colors.textTitle} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
      
      <View style={[styles.topHeader, { borderBottomColor: colors.divider, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="close" size={scale(28)} color={colors.textTitle} />
        </TouchableOpacity>
        <Typography variant="h4" color={colors.textTitle} style={styles.headerTitle}>{post.userName}</Typography>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Icon name="search" size={scale(22)} color={colors.textTitle} />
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
          renderItem={({ item }) => <CommentItem comment={item} colors={colors} />}
          contentContainerStyle={[styles.listContent, { backgroundColor: colors.surface }]}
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
  },
  headerTitle: {
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: scale(15),
  },
  postBody: {
  },
  textSection: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(12),
  },
  postMedia: {
    width: '100%',
    height: scale(350),
  },
  statsDivider: {
    borderBottomWidth: 1,
  },
  relevantBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(15),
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
  commentContent: {
    marginLeft: scale(8),
    flex: 1,
  },
  bubble: {
    borderRadius: scale(18),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    alignSelf: 'flex-start',
  },
  commentUserName: {
    fontSize: scale(13),
    fontWeight: '700',
  },
  commentText: {
    fontSize: scale(14),
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
  },
  actionText: {
    fontSize: scale(12),
    marginRight: scale(15),
  },
  actionButton: {
    fontSize: scale(13),
    fontWeight: '700',
    marginRight: scale(15),
  },
  likesCount: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 0,
    paddingHorizontal: scale(4),
    borderRadius: scale(10),
  },
  likesText: {
    fontSize: scale(12),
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
  },
});
