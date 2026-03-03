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
} from 'react-native';
import Video from 'react-native-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { FeedPost as FeedPostModel, Comment, User } from '../models/FeedModels';
import { PostHeader } from '../components/PostHeader';
import { PostStats } from '../components/PostStats';
import { PostActions } from '../components/PostActions';
import { CommentInput } from '../components/CommentInput';
import { feedService } from '../../../shared/services/FeedService';
import { authService } from '../../../shared/services/AuthService';

interface PostDetailScreenProps {
  route: {
    params: {
      post: FeedPostModel;
    };
  };
  navigation: any;
}

const CommentItem: React.FC<{ comment: Comment; isReply?: boolean }> = ({ comment, isReply }) => (
  <View style={[styles.commentContainer, isReply && styles.replyContainer]}>
    <View style={styles.commentHeader}>
      <Image source={{ uri: comment.userAvatar }} style={isReply ? styles.replyAvatar : styles.commentAvatar} />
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
              <View style={[styles.miniReaction, { backgroundColor: Colors.facebook }]}>
                <Icon name="thumbs-up" size={scale(8)} color={Colors.white} />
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
  const { post } = route.params;
  const [liveComments, setLiveComments] = useState<Comment[]>([]);
  const firebaseUser = authService.getCurrentUser();
  
  const currentUser: User | undefined = firebaseUser ? {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || 'User',
    avatar: firebaseUser.photoURL || 'https://via.placeholder.com/150'
  } : undefined;

  useEffect(() => {
    const unsubscribe = feedService.subscribeToComments(post.id, (cms) => {
      setLiveComments(cms);
    });
    return () => unsubscribe();
  }, [post.id]);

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
          reactions={post.reactions}
        />
      </View>
      <PostActions postId={post.id} initialReaction={post.currentUserReaction} />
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
          <Image source={{ uri: currentUser?.avatar }} style={styles.headerAvatar} />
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
    borderRadius: scale(7),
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
