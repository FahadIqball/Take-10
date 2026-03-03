import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { FeedPost as FeedPostModel } from '../models/FeedModels';
import { PostHeader } from './PostHeader';
import { PostStats } from './PostStats';
import { PostActions } from './PostActions';
import { CommentModal } from './CommentModal';
import { currentUser } from '../data/dummyFeedData';
import { useNavigation } from '@react-navigation/native';

interface FeedPostProps {
  post: FeedPostModel;
}

export const FeedPost: React.FC<FeedPostProps> = ({ post }) => {
  const navigation = useNavigation<any>();
  const [isCommentModalVisible, setCommentModalVisible] = React.useState(false);

  return (
    <View style={styles.container}>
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
          <Text style={styles.contentText}>{post.content}</Text>
        </View>
        
        {post.media && (
          <Image 
            source={{ uri: post.media.url }} 
            style={styles.mediaImage}
            resizeMode="cover"
          />
        )}
      </TouchableOpacity>
      
      <PostStats 
        reactionSummary={post.reactionSummary}
        commentsCount={post.commentsCount}
      />
      
      <PostActions onCommentPress={() => setCommentModalVisible(true)} />

      <CommentModal 
        isVisible={isCommentModalVisible}
        onClose={() => setCommentModalVisible(false)}
        postReactions={post.reactionSummary}
        comments={post.latestComments}
        currentUser={currentUser}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    marginBottom: verticalScale(8),
  },
  contentSection: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(12),
  },
  contentText: {
    fontSize: scale(15),
    color: Colors.black,
    lineHeight: scale(20),
  },
  mediaImage: {
    width: '100%',
    height: scale(300),
  },
});
