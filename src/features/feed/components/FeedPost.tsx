import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { FeedPost as FeedPostModel, User } from '../models/FeedModels';
import { PostHeader } from './PostHeader';
import { PostStats } from './PostStats';
import { PostActions } from './PostActions';
import { CommentModal } from './CommentModal';
import { SharedPostEmbed } from './SharedPostEmbed';
import { authService } from '../../../shared/services/AuthService';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface FeedPostProps {
  post: FeedPostModel;
}

const FeedPostComponent: React.FC<FeedPostProps> = ({ post }) => {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const [isCommentModalVisible, setCommentModalVisible] = React.useState(false);
  const firebaseUser = authService.getCurrentUser();
  
  const currentUser: User | undefined = firebaseUser ? {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || 'User',
    avatar: firebaseUser.photoURL
  } : undefined;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.contentContainer}>
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={() => navigation.navigate('PostDetail', { post })}
        >
          <PostHeader 
            userName={post.userName}
            userAvatar={post.userAvatar}
            timestamp={post.timestamp}
            location={post.location}
            taggedUsers={post.taggedUsers}
          />
          
          <View style={styles.contentSection}>
            <Text style={[styles.contentText, { color: colors.textTitle }]}>{post.content}</Text>
            {post.sharedPost && (
              <SharedPostEmbed 
                post={post.sharedPost} 
                onPress={() => navigation.navigate('PostDetail', { post: post.sharedPost })}
              />
            )}
          </View>
        </TouchableOpacity>
        
        {post.media && (
          <Pressable 
            onPress={() => {
              navigation.navigate('MediaViewer', { post });
            }}
            style={({ pressed }) => [
              styles.mediaPressable,
              { opacity: pressed ? 0.9 : 1, backgroundColor: colors.divider }
            ]}
          >
            <View pointerEvents="none">
              {post.media.type === 'video' ? (
                <Video
                  source={{ uri: post.media.url }}
                  style={styles.mediaImage}
                  resizeMode="cover"
                  repeat={true}
                  muted={true}
                  paused={false}
                  ignoreSilentSwitch="obey"
                />
              ) : (
                <FastImage 
                  source={{ 
                    uri: post.media.url,
                    priority: FastImage.priority.normal,
                  }} 
                  style={styles.mediaImage}
                  resizeMode={FastImage.resizeMode.cover}
                />
              )}
            </View>
          </Pressable>
        )}
      </View>
      
      <PostStats 
        reactionSummary={post.reactionSummary}
        commentsCount={post.commentsCount}
        sharesCount={post.sharesCount}
        reactions={post.reactions}
      />
      
      <PostActions 
        postId={post.id}
        initialReaction={post.currentUserReaction}
        onCommentPress={() => setCommentModalVisible(true)} 
        post={post}
      />

      <CommentModal 
        isVisible={isCommentModalVisible}
        onClose={() => setCommentModalVisible(false)}
        postReactions={post.reactionSummary}
        comments={post.latestComments}
        currentUser={currentUser}
        postId={post.id}
      />
    </View>
  );
};

export const FeedPost = React.memo(FeedPostComponent);

const styles = StyleSheet.create({
  container: {
    marginBottom: verticalScale(8),
    overflow: 'visible',
    zIndex: 1,
  },
  contentSection: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(12),
  },
  contentText: {
    fontSize: scale(15),
    lineHeight: scale(20),
  },
  mediaImage: {
    width: '100%',
    height: scale(300),
  },
  contentContainer: {
  },
  mediaPressable: {
    width: '100%',
    height: scale(300),
    overflow: 'hidden',
    zIndex: 999,
  },
});
