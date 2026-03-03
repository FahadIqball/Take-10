import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Comment, User } from '../models/FeedModels';
import { CommentInput } from './CommentInput';

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, isReply }) => {
  return (
    <View style={[styles.commentContainer, isReply && styles.replyContainer]}>
      <View style={styles.commentHeader}>
        <Image source={{ uri: comment.userAvatar }} style={isReply ? styles.replyAvatar : styles.commentAvatar} />
        <View style={styles.commentContent}>
          <View style={styles.bubble}>
            {comment.hasBadge && (
              <View style={styles.badgeRow}>
                <MaterialIcon name="diamond-stone" size={scale(12)} color={Colors.textSecondary} />
                <Text style={styles.badgeText}>{comment.hasBadge}</Text>
              </View>
            )}
            <Text style={styles.userName}>{comment.userName}</Text>
            <Text style={styles.commentText}>{comment.text}</Text>
          </View>
          
          <View style={styles.commentActions}>
            <Text style={styles.actionText}>{comment.timestamp}</Text>
            <TouchableOpacity><Text style={styles.actionButton}>Like</Text></TouchableOpacity>
            <TouchableOpacity><Text style={styles.actionButton}>Reply</Text></TouchableOpacity>
            {comment.likes > 0 && (
              <View style={styles.likesCount}>
                <Text style={styles.likesText}>{comment.likes}</Text>
                <View style={[styles.miniReaction, { backgroundColor: Colors.facebook }]}>
                  <Icon name="thumbs-up" size={scale(8)} color={Colors.white} />
                </View>
                <View style={[styles.miniReaction, { backgroundColor: '#F3425E', marginLeft: scale(-2) }]}>
                  <Icon name="heart" size={scale(8)} color={Colors.white} />
                </View>
              </View>
            )}
          </View>
        </View>
      </View>
      
      {comment.replies && comment.replies.map(reply => (
        <View key={reply.id} style={styles.threadedReply}>
          <View style={styles.threadLine} />
          <CommentItem comment={reply} isReply={true} />
        </View>
      ))}
    </View>
  );
};

interface CommentModalProps {
  isVisible: boolean;
  onClose: () => void;
  postReactions: string;
  comments: Comment[];
  currentUser: User;
}

export const CommentModal: React.FC<CommentModalProps> = ({
  isVisible,
  onClose,
  postReactions,
  comments,
  currentUser,
}) => {
  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>
        
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalContent}
        >
          <View style={styles.dragHandleContainer}>
            <View style={styles.dragHandle} />
          </View>

          <View style={styles.modalHeader}>
            <View style={styles.headerReactions}>
              <View style={styles.reactionRow}>
                <View style={[styles.reactionIcon, { backgroundColor: Colors.facebook }]}>
                  <Icon name="thumbs-up" size={scale(10)} color={Colors.white} />
                </View>
                <View style={[styles.reactionIcon, { backgroundColor: '#FFA12E' }]}>
                  <Icon name="happy" size={scale(10)} color={Colors.white} />
                </View>
                <View style={[styles.reactionIcon, { backgroundColor: '#F3425E' }]}>
                  <Icon name="heart" size={scale(10)} color={Colors.white} />
                </View>
                <Text style={styles.reactionTotal}>{postReactions.split(' ')[postReactions.split(' ').length - 2]}K</Text>
              </View>
            </View>
            <Text style={styles.shareCount}>97 shares</Text>
          </View>

          <TouchableOpacity style={styles.relevantSelector}>
            <Text style={styles.relevantText}>Most relevant</Text>
            <Icon name="chevron-down" size={scale(16)} color={Colors.black} />
          </TouchableOpacity>

          <FlatList
            data={comments}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <CommentItem comment={item} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          <CommentInput currentUser={currentUser} />
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: scale(15),
    borderTopRightRadius: scale(15),
    height: '90%',
  },
  dragHandleContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  dragHandle: {
    width: scale(40),
    height: scale(4),
    backgroundColor: '#E4E6EB',
    borderRadius: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  headerReactions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionIcon: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.white,
    marginLeft: scale(-4),
  },
  reactionTotal: {
    fontSize: scale(14),
    fontWeight: '600',
    color: Colors.textSecondary,
    marginLeft: scale(8),
  },
  shareCount: {
    fontSize: scale(14),
    color: Colors.textSecondary,
  },
  relevantSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(15),
  },
  relevantText: {
    fontSize: scale(14),
    fontWeight: '700',
    marginRight: scale(4),
  },
  listContent: {
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(20),
  },
  commentContainer: {
    marginBottom: verticalScale(15),
  },
  commentHeader: {
    flexDirection: 'row',
  },
  commentAvatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
  },
  replyAvatar: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
  },
  commentContent: {
    marginLeft: scale(8),
    flex: 1,
  },
  bubble: {
    backgroundColor: '#F0F2F5',
    borderRadius: scale(18),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(2),
  },
  badgeText: {
    fontSize: scale(11),
    color: Colors.textSecondary,
    marginLeft: scale(4),
  },
  userName: {
    fontSize: scale(14),
    fontWeight: '700',
    color: Colors.black,
  },
  commentText: {
    fontSize: scale(14),
    color: Colors.black,
    marginTop: verticalScale(2),
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
    paddingLeft: scale(4),
  },
  actionText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginRight: scale(15),
  },
  actionButton: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: scale(15),
  },
  likesCount: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 0,
    bottom: verticalScale(-2),
    backgroundColor: Colors.white,
    paddingHorizontal: scale(4),
    borderRadius: scale(10),
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  likesText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginRight: scale(4),
  },
  miniReaction: {
    width: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.white,
  },
  replyContainer: {
    marginLeft: 0,
  },
  threadedReply: {
    marginLeft: scale(40),
    marginTop: verticalScale(10),
  },
  threadLine: {
    position: 'absolute',
    left: scale(-20),
    top: scale(-30),
    bottom: scale(16),
    width: 2,
    backgroundColor: '#E4E6EB',
    borderBottomLeftRadius: 10,
    borderLeftWidth: 2,
    borderColor: '#E4E6EB',
  },
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E4E6EB',
    backgroundColor: Colors.white,
    padding: scale(10),
  },
  inputFocused: {
    paddingBottom: Platform.OS === 'ios' ? verticalScale(20) : verticalScale(10),
  },
  inputInner: {
    backgroundColor: '#F0F2F5',
    borderRadius: scale(20),
    paddingHorizontal: scale(15),
    maxHeight: verticalScale(100),
  },
  input: {
    fontSize: scale(15),
    color: Colors.black,
    paddingVertical: verticalScale(8),
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(10),
    paddingHorizontal: scale(5),
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolbarButton: {
    marginRight: scale(20),
  },
  sendButton: {
    padding: scale(5),
  },
});
