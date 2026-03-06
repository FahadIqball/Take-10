import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Comment, User } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface PostCommentPreviewProps {
  comments: Comment[];
  currentUser: User;
}

export const PostCommentPreview: React.FC<PostCommentPreviewProps> = ({ comments, currentUser }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {comments.map((comment) => (
        <View key={comment.id} style={styles.commentItem}>
          <Avatar uri={comment.userAvatar} size={32} />
          <View style={styles.commentBubbleContainer}>
            <View style={[styles.commentBubble, { backgroundColor: colors.divider }]}>
              <Text style={[styles.commentUserName, { color: colors.textTitle }]}>{comment.userName}</Text>
              <Text style={[styles.commentText, { color: colors.textTitle }]}>{comment.text}</Text>
            </View>
            <View style={styles.commentFooter}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>{comment.timestamp}</Text>
              <TouchableOpacity><Text style={[styles.footerAction, { color: colors.textSecondary }]}>Like</Text></TouchableOpacity>
              <TouchableOpacity><Text style={[styles.footerAction, { color: colors.textSecondary }]}>Reply</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      ))}

      <View style={styles.inputContainer}>
        <Avatar uri={currentUser.avatar} size={32} />
        <View style={[styles.inputBox, { backgroundColor: colors.divider }]}>
          <Text style={[styles.inputText, { color: colors.textSecondary }]}>Write a comment...</Text>
          <View style={styles.inputIcons}>
            <Icon name="happy-outline" size={scale(20)} color={colors.textSecondary} style={{ marginRight: scale(10) }} />
            <Icon name="camera-outline" size={scale(20)} color={colors.textSecondary} />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(12),
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: verticalScale(12),
  },
  commentBubbleContainer: {
    marginLeft: scale(8),
    flex: 1,
  },
  commentBubble: {
    borderRadius: scale(16),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  commentUserName: {
    fontSize: scale(13),
    fontWeight: '700',
    marginBottom: verticalScale(2),
  },
  commentText: {
    fontSize: scale(14),
  },
  commentFooter: {
    flexDirection: 'row',
    marginTop: verticalScale(4),
    marginLeft: scale(8),
  },
  footerText: {
    fontSize: scale(12),
    marginRight: scale(15),
  },
  footerAction: {
    fontSize: scale(12),
    fontWeight: '700',
    marginRight: scale(15),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(8),
  },
  inputBox: {
    flex: 1,
    height: scale(36),
    borderRadius: scale(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(12),
    marginLeft: scale(8),
  },
  inputText: {
    fontSize: scale(14),
  },
  inputIcons: {
    flexDirection: 'row',
  },
});
