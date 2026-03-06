import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Video from 'react-native-video';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { FeedPost } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface SharedPostEmbedProps {
  post: FeedPost;
  onPress?: () => void;
}

export const SharedPostEmbed: React.FC<SharedPostEmbedProps> = ({ post, onPress }) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={onPress}
        style={[styles.container, { borderColor: colors.divider, backgroundColor: colors.surface }]}
    >
      <View style={styles.header}>
        <Avatar uri={post.userAvatar} size={30} />
        <View style={styles.headerInfo}>
          <Text style={[styles.userName, { color: colors.textTitle }]}>{post.userName}</Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
            {typeof post.timestamp === 'string' ? new Date(post.timestamp).toDateString() : 'Just now'}
          </Text>
        </View>
      </View>
      
      <Text style={[styles.content, { color: colors.textTitle }]} numberOfLines={3}>{post.content}</Text>
      
      {post.media && (
        <View style={[styles.mediaContainer, { backgroundColor: colors.divider }]}>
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
    borderRadius: scale(8),
    marginTop: verticalScale(10),
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(10),
  },
  headerInfo: {
    marginLeft: scale(8),
  },
  userName: {
    fontSize: scale(13),
    fontWeight: '700',
  },
  timestamp: {
    fontSize: scale(11),
  },
  content: {
    paddingHorizontal: scale(10),
    paddingBottom: scale(10),
    fontSize: scale(14),
    lineHeight: scale(18),
  },
  mediaContainer: {
    width: '100%',
    height: scale(180),
  },
  media: {
    width: '100%',
    height: '100%',
  },
});
