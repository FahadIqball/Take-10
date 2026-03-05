import React from 'react';
import { View, Text, StyleSheet, Image, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Comment, User } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';

interface PostCommentPreviewProps {
  comments: Comment[];
  currentUser: User;
}

export const PostCommentPreview: React.FC<PostCommentPreviewProps> = ({ comments, currentUser }) => {
  return (
    <View style={styles.container}>
      {comments.map((comment) => (
        <View key={comment.id} style={styles.commentItem}>
          <Avatar uri={comment.userAvatar} size={32} />
          <View style={styles.commentBubbleContainer}>
            <View style={styles.commentBubble}>
              <Text style={styles.commentUserName}>{comment.userName}</Text>
              <Text style={styles.commentText}>{comment.text}</Text>
            </View>
            <View style={styles.commentFooter}>
              <Text style={styles.footerText}>{comment.timestamp}</Text>
              <TouchableOpacity><Text style={styles.footerAction}>Like</Text></TouchableOpacity>
              <TouchableOpacity><Text style={styles.footerAction}>Reply</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      ))}

      <View style={styles.inputContainer}>
        <Avatar uri={currentUser.avatar} size={32} />
        <View style={styles.inputBox}>
          <Text style={styles.inputText}>Write a comment...</Text>
          <View style={styles.inputIcons}>
            <Icon name="happy-outline" size={scale(20)} color={Colors.textSecondary} style={{ marginRight: scale(10) }} />
            <Icon name="camera-outline" size={scale(20)} color={Colors.textSecondary} />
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
  commentAvatar: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
  },
  commentBubbleContainer: {
    marginLeft: scale(8),
    flex: 1,
  },
  commentBubble: {
    backgroundColor: '#F0F2F5',
    borderRadius: scale(16),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  commentUserName: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.black,
    marginBottom: verticalScale(2),
  },
  commentText: {
    fontSize: scale(14),
    color: Colors.black,
  },
  commentFooter: {
    flexDirection: 'row',
    marginTop: verticalScale(4),
    marginLeft: scale(8),
  },
  footerText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginRight: scale(15),
  },
  footerAction: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: scale(15),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(8),
  },
  inputAvatar: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
  },
  inputBox: {
    flex: 1,
    height: scale(36),
    backgroundColor: '#F0F2F5',
    borderRadius: scale(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(12),
    marginLeft: scale(8),
  },
  inputText: {
    fontSize: scale(14),
    color: Colors.textSecondary,
  },
  inputIcons: {
    flexDirection: 'row',
  },
});
