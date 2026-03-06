import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Images } from '../../../assets/images';
import { PostReaction, ReactionType } from '../models/FeedModels';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface PostStatsProps {
  reactionSummary: string;
  commentsCount: number;
  sharesCount?: number;
  reactions: PostReaction[];
}

const reactionConfig: Record<ReactionType, { icon: any }> = {
  like: { icon: Images.reacts.like },
  love: { icon: Images.reacts.love },
  care: { icon: Images.reacts.care },
  haha: { icon: Images.reacts.haha },
  wow: { icon: Images.reacts.wow },
  sad: { icon: Images.reacts.sad },
  angry: { icon: Images.reacts.angry },
};

export const PostStats: React.FC<PostStatsProps> = ({ 
  reactionSummary = '', 
  commentsCount = 0, 
  sharesCount = 0,
  reactions = [] 
}) => {
  const { colors } = useTheme();
  const hasReactions = reactions && reactions.length > 0;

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
                      { 
                        zIndex: 10 - index, 
                        marginLeft: index > 0 ? scale(-4) : 0,
                        borderColor: colors.surface
                      }
                    ]}
                  >
                    <Image source={config.icon} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                  </View>
                );
              })}
            </View>

            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>{reactionSummary}</Text>
          </>
        ) : (
          <Text style={[styles.noReactionText, { color: colors.textSecondary }]}>Be the first to react</Text>
        )}
      </View>
      <View style={styles.rightSection}>
        {commentsCount > 0 && (
          <Text style={[styles.summaryText, { color: colors.textSecondary }]}>{commentsCount} {commentsCount === 1 ? 'Comment' : 'Comments'}</Text>
        )}
        {sharesCount > 0 && (
          <Text style={[styles.summaryText, { color: colors.textSecondary, marginLeft: scale(8) }]}>
            {sharesCount} {sharesCount === 1 ? 'Share' : 'Shares'}
          </Text>
        )}
      </View>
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
  rightSection: {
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
  },
  summaryText: {
    fontSize: scale(13),
  },
  noReactionText: {
    fontSize: scale(13),
    fontStyle: 'italic',
  },
});
