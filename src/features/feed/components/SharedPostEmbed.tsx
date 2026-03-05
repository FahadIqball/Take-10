import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Video from 'react-native-video';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Colors } from '../../../shared/theme/colors';
import { FeedPost } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';

interface SharedPostEmbedProps {
  post: FeedPost;
  onPress?: () => void;
}

export const SharedPostEmbed: React.FC<SharedPostEmbedProps> = ({ post, onPress }) => {
  return (
    <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={onPress}
        style={styles.container}
    >
      <View style={styles.header}>
        <Avatar uri={post.userAvatar} size={30} />
        <View style={styles.headerInfo}>
          <Text style={styles.userName}>{post.userName}</Text>
          <Text style={styles.timestamp}>
            {typeof post.timestamp === 'string' ? new Date(post.timestamp).toDateString() : 'Just now'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.content} numberOfLines={3}>{post.content}</Text>
      
      {post.media && (
        <View style={styles.mediaContainer}>
          {post.media.type === 'video' ? (
            <Video
              source={{ uri: post.media.url }}
              style={styles.media}
              resizeMode="cover"
              paused={true}
              muted={true}
            />
          ) : (
            <Image source={{ uri: post.media.url }} style={styles.media} resizeMode="cover" />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: scale(8),
    marginTop: verticalScale(10),
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(10),
  },
  miniAvatar: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
  },
  headerInfo: {
    marginLeft: scale(8),
  },
  userName: {
    fontSize: scale(13),
    fontWeight: '700',
    color: '#000',
  },
  timestamp: {
    fontSize: scale(11),
    color: '#666',
  },
  content: {
    paddingHorizontal: scale(10),
    paddingBottom: scale(10),
    fontSize: scale(14),
    color: '#333',
    lineHeight: scale(18),
  },
  mediaContainer: {
    width: '100%',
    height: scale(180),
    backgroundColor: '#f0f2f5',
  },
  media: {
    width: '100%',
    height: '100%',
  },
});
