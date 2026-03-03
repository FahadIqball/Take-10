import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { PostReaction, ReactionType } from '../models/FeedModels';

interface PostStatsProps {
  reactionSummary: string;
  commentsCount: number;
  reactions: PostReaction[];
}

const reactionConfig: Record<ReactionType, { color: string; icon: string; lib: 'ionic' | 'material' }> = {
  like: { color: Colors.facebook, icon: 'thumbs-up', lib: 'ionic' },
  love: { color: '#F3425E', icon: 'heart', lib: 'ionic' },
  care: { color: '#FAD64D', icon: 'heart', lib: 'ionic' },
  haha: { color: '#FAD64D', icon: 'emoticon-happy', lib: 'material' },
  wow: { color: '#FAD64D', icon: 'emoticon-neutral', lib: 'material' },
  sad: { color: '#FAD64D', icon: 'emoticon-sad', lib: 'material' },
  angry: { color: '#E9710F', icon: 'emoticon-angry', lib: 'material' },
};

export const PostStats: React.FC<PostStatsProps> = ({ reactionSummary, commentsCount, reactions }) => {
  const hasReactions = reactions.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {hasReactions ? (
          <>
            <View style={styles.reactionIcons}>
              {reactions.slice(0, 3).map((reaction, index) => {
                const config = reactionConfig[reaction.type];
                return (
                  <View 
                    key={reaction.type} 
                    style={[
                      styles.reactionCircle, 
                      { backgroundColor: config.color, zIndex: 10 - index, marginLeft: index > 0 ? scale(-4) : 0 }
                    ]}
                  >
                    {config.lib === 'ionic' ? (
                      <Icon name={config.icon} size={scale(10)} color={Colors.white} />
                    ) : (
                      <MaterialIcon name={config.icon} size={scale(10)} color={Colors.white} />
                    )}
                  </View>
                );
              })}
            </View>
            <Text style={styles.summaryText}>{reactionSummary}</Text>
          </>
        ) : (
          <Text style={styles.noReactionText}>Be the first to react</Text>
        )}
      </View>
      {commentsCount > 0 && (
        <Text style={styles.summaryText}>{commentsCount} {commentsCount === 1 ? 'Comment' : 'Comments'}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionIcons: {
    flexDirection: 'row',
    marginRight: scale(6),
  },
  reactionCircle: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  summaryText: {
    fontSize: scale(13),
    color: Colors.textSecondary,
  },
  noReactionText: {
    fontSize: scale(13),
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
