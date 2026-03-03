import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';

interface PostStatsProps {
  reactionSummary: string;
  commentsCount: number;
}

export const PostStats: React.FC<PostStatsProps> = ({ reactionSummary, commentsCount }) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <View style={styles.reactionIcons}>
          <View style={[styles.reactionCircle, { backgroundColor: Colors.facebook, zIndex: 3 }]}>
            <Icon name="thumbs-up" size={scale(10)} color={Colors.white} />
          </View>
          <View style={[styles.reactionCircle, { backgroundColor: '#F3425E', zIndex: 2, marginLeft: scale(-4) }]}>
            <Icon name="heart" size={scale(10)} color={Colors.white} />
          </View>
        </View>
        <Text style={styles.summaryText}>{reactionSummary}</Text>
      </View>
      <Text style={styles.summaryText}>{commentsCount} Comments</Text>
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
});
