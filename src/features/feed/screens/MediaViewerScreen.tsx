import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import Video from 'react-native-video';
import database from '@react-native-firebase/database';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Colors } from '../../../shared/theme/colors';
import { FeedPost, ReactionType, User } from '../models/FeedModels';
import { CommentModal } from '../components/CommentModal';
import { ReactionPicker } from '../components/ReactionPicker';
import { authService } from '../../../shared/services/AuthService';
import { feedService } from '../../../shared/services/FeedService';

const reactionData: Record<ReactionType, { icon: string; lib: 'ionic' | 'material'; color: string; label: string }> = {
  like: { icon: 'thumbs-up', lib: 'ionic', color: '#1877F2', label: 'Like' },
  love: { icon: 'heart', lib: 'ionic', color: '#F3425E', label: 'Love' },
  care: { icon: 'heart', lib: 'ionic', color: '#FAD64D', label: 'Care' },
  haha: { icon: 'emoticon-happy', lib: 'material', color: '#FAD64D', label: 'Haha' },
  wow: { icon: 'emoticon-neutral', lib: 'material', color: '#FAD64D', label: 'Wow' },
  sad: { icon: 'emoticon-sad', lib: 'material', color: '#FAD64D', label: 'Sad' },
  angry: { icon: 'emoticon-angry', lib: 'material', color: '#E9710F', label: 'Angry' },
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MediaViewerScreenProps {
  route: {
    params: {
      post: FeedPost;
    };
  };
  navigation: any;
}

export const MediaViewerScreen: React.FC<MediaViewerScreenProps> = ({ route, navigation }) => {
  const initialPost = route.params.post;
  const [post, setPost] = useState<FeedPost>(initialPost);
  const [isCommentModalVisible, setCommentModalVisible] = useState(false);
  const [commentText, setCommentText] = useState('');
  
  // Video specific states
  const [showControls, setShowControls] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<any>(null);
  const controlsTimer = useRef<any>(null);

  // Reaction Picker states
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [anchorY, setAnchorY] = useState(0);
  const likeButtonRef = useRef<View>(null);

  const firebaseUser = authService.getCurrentUser();
  
  const currentUser: User | undefined = firebaseUser ? {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || 'User',
    avatar: firebaseUser.photoURL || 'https://via.placeholder.com/150'
  } : undefined;

  // Real-time synchronization (Common for both)
  useEffect(() => {
    const postRef = database().ref(`/posts/${initialPost.id}`);
    
    const onPostValue = postRef.on('value', async (snapshot) => {
      const postData = snapshot.val();
      if (!postData) return;

      const reactionsObj = postData.reactions || {};
      const reactionCounts: Record<string, number> = {};
      Object.values(reactionsObj).forEach((type) => {
        const rType = type as string;
        reactionCounts[rType] = (reactionCounts[rType] || 0) + 1;
      });

      const currentUserReaction = firebaseUser ? (reactionsObj[firebaseUser.uid] as ReactionType | undefined) : null;
      const formattedReactions = Object.entries(reactionCounts).map(([type, count]) => ({
        type: type as ReactionType,
        count
      }));

      const totalReactions = Object.keys(reactionsObj).length;
      let reactionSummary = '';
      if (totalReactions > 0) {
        reactionSummary = totalReactions === 1 ? '1 reaction' : `${totalReactions} reactions`;
      }

      const commentsSnap = await database().ref(`/post_comments/${initialPost.id}`).once('value');
      const commentsCount = commentsSnap.numChildren();

      setPost(prev => ({
        ...prev,
        ...postData,
        reactions: formattedReactions,
        currentUserReaction,
        reactionSummary,
        commentsCount,
      }));
    });

    return () => postRef.off('value', onPostValue);
  }, [initialPost.id, firebaseUser?.uid]);

  // Common Actions
  const handleLike = async () => {
    const newReaction = post.currentUserReaction ? null : 'like';
    await feedService.reactToPost(post.id, newReaction as any || 'like');
  };

  const handleLongPressLike = () => {
    likeButtonRef.current?.measureInWindow((x, y, width, height) => {
      setAnchorY(y);
      setShowReactionPicker(true);
    });
  };

  const handleSelectReaction = async (type: ReactionType) => {
    await feedService.reactToPost(post.id, type);
    setShowReactionPicker(false);
  };

  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    try {
      await feedService.addComment(post.id, commentText);
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  // Video specific handlers
  const toggleControls = () => {
    setShowControls(true);
    if (controlsTimer.current) clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  const handleSeek = (offset: number) => {
    if (videoRef.current) {
        videoRef.current.seek(progress + offset);
        toggleControls();
    }
  };

  const togglePlayPause = () => {
    setPaused(!paused);
    toggleControls();
  };

  const onProgress = (data: { currentTime: number; playableDuration: number }) => {
    setProgress(data.currentTime);
  };

  const onLoad = (data: { duration: number }) => {
    setDuration(data.duration);
  };

  const isVideo = post.media?.type === 'video';

  const renderVideoLayout = () => (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      {/* Main Video Content */}
      <View style={styles.mediaContainer}>
        <TouchableWithoutFeedback onPress={toggleControls}>
          <View style={styles.videoWrapper}>
            <Video
              ref={videoRef}
              source={{ uri: post.media?.url || '' }}
              style={styles.fullMedia}
              resizeMode="contain"
              repeat={true}
              paused={paused}
              onProgress={onProgress}
              onLoad={onLoad}
            />
          </View>
        </TouchableWithoutFeedback>

        {/* Video Controls Overlay */}
        {showControls && (
          <View style={styles.controlsOverlay}>
            <TouchableOpacity onPress={() => handleSeek(-10)} style={styles.controlIcon}>
              <MaterialIcon name="rewind-10" size={scale(45)} color={Colors.white} />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={togglePlayPause} style={[styles.playButton, styles.controlIcon]}>
              <Icon name={paused ? "play" : "pause"} size={scale(55)} color={Colors.white} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => handleSeek(10)} style={styles.controlIcon}>
              <MaterialIcon name="fast-forward-10" size={scale(45)} color={Colors.white} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Top Navigation */}
      <SafeAreaView style={styles.reelsHeader} edges={['top']}>
        <TouchableOpacity style={styles.topIconButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={scale(28)} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.topIconButton}>
            <Icon name="search-outline" size={scale(24)} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topIconButton}>
            <Icon name="person-circle-outline" size={scale(28)} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Side Actions */}
      <View style={styles.sideActions}>
        <TouchableOpacity 
          ref={likeButtonRef}
          style={styles.actionButton} 
          onPress={handleLike}
          onLongPress={handleLongPressLike}
          delayLongPress={300}
        >
          <View style={styles.actionIconContainer}>
            {post.currentUserReaction && reactionData[post.currentUserReaction] ? (
              reactionData[post.currentUserReaction].lib === 'ionic' ? (
                <Icon 
                  name={reactionData[post.currentUserReaction].icon} 
                  size={scale(28)} 
                  color={reactionData[post.currentUserReaction].color} 
                />
              ) : (
                <MaterialIcon 
                  name={reactionData[post.currentUserReaction].icon} 
                  size={scale(28)} 
                  color={reactionData[post.currentUserReaction].color} 
                />
              )
            ) : (
              <Icon 
                name="thumbs-up-outline" 
                size={scale(28)} 
                color={Colors.white} 
              />
            )}
          </View>
          <Text style={styles.sideActionText}>{post.reactions.reduce((acc, r) => acc + r.count, 0)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => setCommentModalVisible(true)}>
          <View style={styles.actionIconContainer}>
            <Icon name="chatbubble-outline" size={scale(26)} color={Colors.white} />
          </View>
          <Text style={styles.sideActionText}>{post.commentsCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <View style={styles.actionIconContainer}>
            <Icon name="share-social-outline" size={scale(28)} color={Colors.white} />
          </View>
          <Text style={styles.sideActionText}>3</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <View style={styles.actionIconContainer}>
            <Icon name="bookmark-outline" size={scale(26)} color={Colors.white} />
          </View>
          <Text style={styles.sideActionText}>6</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Icon name="ellipsis-horizontal" size={scale(24)} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Bottom Info Section */}
      <View style={styles.reelsBottomInfo}>
        <View style={styles.userInfoRow}>
          <Image source={{ uri: post.userAvatar }} style={styles.userAvatar} />
          <Text style={styles.reelsUserName}>{post.userName}</Text>
          <MaterialIcon name="check-circle" size={scale(14)} color="#3897f0" style={styles.verifiedIcon} />
          <TouchableOpacity style={styles.followButton}>
            <Text style={styles.followButtonText}>Follow</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.captionContainer}>
          <Text style={styles.reelsCaption} numberOfLines={2}>
            {post.content} <Text style={styles.moreText}>more</Text>
          </Text>
        </View>
      </View>

      {/* Video Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }]} />
      </View>

      {/* Bottom Comment Input */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.commentInputWrapper}
      >
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment..."
            placeholderTextColor="rgba(255,255,255,0.7)"
            value={commentText}
            onChangeText={setCommentText}
          />
          <View style={styles.inputIcons}>
            <TouchableOpacity style={styles.inputIcon}>
              <Icon name="at" size={scale(20)} color={Colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.inputIcon}>
              <Icon name="happy-outline" size={scale(20)} color={Colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.inputIcon}>
              <MaterialIcon name="gif" size={scale(24)} color={Colors.white} />
            </TouchableOpacity>
            {commentText.trim() ? (
              <TouchableOpacity onPress={handleSendComment} style={styles.sendButton}>
                <Icon name="send" size={scale(20)} color="#3897f0" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );

  const renderImageLayout = () => (
    <View style={styles.imageContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Standard Header */}
      <View style={styles.standardHeader}>
        <TouchableOpacity style={styles.standardIconButton} onPress={() => navigation.goBack()}>
          <Icon name="close" size={scale(28)} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{post.userName}</Text>
          <Text style={styles.headerSubtitle}>{new Date(post.timestamp).toLocaleDateString()}</Text>
        </View>
        <TouchableOpacity style={styles.standardIconButton}>
          <Icon name="ellipsis-vertical" size={scale(24)} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Main Image Content */}
      <View style={styles.imageMediaContainer}>
        <Image
          source={{ uri: post.media?.url || '' }}
          style={styles.fullMedia}
          resizeMode="contain"
        />
      </View>

      {/* Standard Bottom Overlay */}
      <View style={styles.imageBottomOverlay}>
        <ScrollView style={styles.standardInfoScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.standardContentText}>{post.content}</Text>
        </ScrollView>

        <View style={styles.standardActionRow}>
          <View style={styles.standardStatsLeft}>
            <TouchableOpacity 
              ref={likeButtonRef}
              style={styles.standardActionItem} 
              onPress={handleLike}
              onLongPress={handleLongPressLike}
              delayLongPress={300}
            >
              {post.currentUserReaction && reactionData[post.currentUserReaction] ? (
                reactionData[post.currentUserReaction].lib === 'ionic' ? (
                  <Icon 
                    name={reactionData[post.currentUserReaction].icon} 
                    size={scale(22)} 
                    color={reactionData[post.currentUserReaction].color} 
                  />
                ) : (
                  <MaterialIcon 
                    name={reactionData[post.currentUserReaction].icon} 
                    size={scale(22)} 
                    color={reactionData[post.currentUserReaction].color} 
                  />
                )
              ) : (
                <Icon 
                  name="thumbs-up-outline" 
                  size={scale(22)} 
                  color={Colors.white} 
                />
              )}
              <Text style={styles.standardActionValue}>{post.reactions.reduce((acc, r) => acc + r.count, 0)}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.standardActionItem} onPress={() => setCommentModalVisible(true)}>
              <Icon name="chatbubble-outline" size={scale(22)} color={Colors.white} />
              <Text style={styles.standardActionValue}>{post.commentsCount}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.standardActionItem}>
              <Icon name="share-social-outline" size={scale(22)} color={Colors.white} />
              <Text style={styles.standardActionValue}>0</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.standardReactionsRight}>
             {post.reactions.slice(0, 3).map((reaction, index) => (
                <View 
                  key={reaction.type} 
                  style={[
                    styles.standardMiniReaction, 
                    { 
                      backgroundColor: reaction.type === 'like' ? '#1877F2' : (reaction.type === 'love' ? '#F3425E' : '#FAD64D'),
                      marginLeft: index > 0 ? scale(-4) : 0,
                      zIndex: 10 - index
                    }
                  ]}
                >
                  <Icon 
                    name={reaction.type === 'like' ? 'thumbs-up' : (reaction.type === 'love' ? 'heart' : 'happy')} 
                    size={scale(10)} 
                    color={Colors.white} 
                  />
                </View>
             ))}
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      {isVideo ? renderVideoLayout() : renderImageLayout()}
      
      <CommentModal 
        isVisible={isCommentModalVisible}
        onClose={() => setCommentModalVisible(false)}
        postReactions={post.reactionSummary}
        comments={post.latestComments}
        currentUser={currentUser}
        postId={post.id}
      />

      <ReactionPicker 
        isVisible={showReactionPicker}
        anchorY={anchorY}
        onSelect={handleSelectReaction}
        onClose={() => setShowReactionPicker(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
  },
  imageContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  mediaContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageMediaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullMedia: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  playButton: {
    marginHorizontal: scale(40),
  },
  videoWrapper: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  controlIcon: {
    padding: scale(10),
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: scale(30),
  },
  // Reels specific styles
  reelsHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingTop: verticalScale(10),
    zIndex: 10,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topIconButton: {
    padding: scale(8),
  },
  sideActions: {
    position: 'absolute',
    right: scale(10),
    bottom: verticalScale(140),
    alignItems: 'center',
    zIndex: 20,
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: verticalScale(18),
  },
  actionIconContainer: {
    width: scale(45),
    height: scale(45),
    justifyContent: 'center',
    alignItems: 'center',
  },
  sideActionText: {
    color: Colors.white,
    fontSize: scale(13),
    fontWeight: '600',
    marginTop: verticalScale(-2),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10
  },
  reelsBottomInfo: {
    position: 'absolute',
    bottom: verticalScale(100),
    left: scale(15),
    right: scale(70),
    zIndex: 20,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  userAvatar: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(19),
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  reelsUserName: {
    color: Colors.white,
    fontSize: scale(15),
    fontWeight: '700',
    marginLeft: scale(10),
  },
  verifiedIcon: {
    marginLeft: scale(4),
  },
  followButton: {
    borderWidth: 1,
    borderColor: Colors.white,
    borderRadius: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    marginLeft: scale(12),
  },
  followButtonText: {
    color: Colors.white,
    fontSize: scale(12),
    fontWeight: '700',
  },
  captionContainer: {
    maxHeight: verticalScale(60),
  },
  reelsCaption: {
    color: Colors.white,
    fontSize: scale(14),
    lineHeight: scale(18),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 5
  },
  moreText: {
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '700',
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: verticalScale(85),
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    zIndex: 20,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.white,
  },
  commentInputWrapper: {
    position: 'absolute',
    bottom: verticalScale(20),
    left: 0,
    right: 0,
    paddingHorizontal: scale(15),
    zIndex: 30,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: scale(25),
    paddingHorizontal: scale(15),
    height: verticalScale(45),
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  commentInput: {
    flex: 1,
    color: Colors.white,
    fontSize: scale(14),
  },
  inputIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIcon: {
    marginLeft: scale(12),
  },
  sendButton: {
    marginLeft: scale(12),
  },

  // Image Layout specific styles
  standardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(15),
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 10,
  },
  standardIconButton: {
    padding: scale(8),
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    color: Colors.white,
    fontSize: scale(16),
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: scale(12),
  },
  imageBottomOverlay: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(30),
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  standardInfoScroll: {
    maxHeight: verticalScale(100),
    marginBottom: verticalScale(15),
    marginTop: verticalScale(5),
  },
  standardContentText: {
    color: Colors.white,
    fontSize: scale(15),
    lineHeight: scale(20),
  },
  standardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: verticalScale(15),
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  standardStatsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  standardActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(25),
  },
  standardActionValue: {
    color: Colors.white,
    fontSize: scale(14),
    marginLeft: scale(8),
    fontWeight: '600',
  },
  standardReactionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  standardMiniReaction: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000',
  },
});
